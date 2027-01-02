import { timingSafeEqual } from 'node:crypto';
import type { LeadNotice } from './inquiry-notifications';

type Query = (query: string, params?: unknown[]) => Promise<Record<string, unknown>[]>;
type Sender = (lead: LeadNotice) => Promise<void>;

export function inquiryCronAuthorized(header: string | null, secret: string | undefined): boolean {
  if (!secret || secret.length < 32 || !header) return false;
  const actual = Buffer.from(header);
  const expected = Buffer.from(`Bearer ${secret}`);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Shared by immediate delivery, scheduled retries and the private operator CLI. */
export function createInquiryDelivery(query: Query, send: Sender, now: () => number = Date.now) {
  async function deliver(id: number): Promise<'sent' | 'skipped' | 'failed'> {
    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) throw new Error('Invalid lead ID.');
    // An atomic lease serializes concurrent workers without holding a transaction over SMTP.
    const [row] = await query(`UPDATE sales_leads SET
      notification_lease_until=clock_timestamp()+INTERVAL '5 minutes',
      notification_last_attempt_at=clock_timestamp(), notification_attempts=notification_attempts+1
      WHERE id=$1 AND notified_at IS NULL AND source <> 'outbound'
        AND (notification_lease_until IS NULL OR notification_lease_until < NOW())
      RETURNING id,source,company,contact_name,email,subject,notification_lease_until::text AS lease_token`, [id]);
    if (!row) return 'skipped';
    try {
      await send(row as unknown as LeadNotice);
      const saved = await query(`UPDATE sales_leads SET notified_at=NOW(),notification_lease_until=NULL
        WHERE id=$1 AND notification_lease_until=$2::text::timestamptz RETURNING id`, [id, row.lease_token]);
      if (!saved.length) throw new Error('Notification acknowledgement missing.');
      return 'sent';
    } catch {
      // A crashed worker becomes retryable after the lease expires. A failed attempt rotates
      // behind unattempted work. No inquiry payload or provider error is written to logs.
      await query(`UPDATE sales_leads SET notification_lease_until=NULL
        WHERE id=$1 AND notification_lease_until=$2::text::timestamptz`, [id, row.lease_token]);
      return 'failed';
    }
  }

  async function batch(limit = 20, budgetMs = 25000) {
    if (!Number.isInteger(limit) || limit < 1 || limit > 50 || budgetMs <= 0) throw new Error('Invalid retry batch.');
    const deadline = now() + budgetMs;
    const rows = await query(`SELECT id FROM sales_leads WHERE notified_at IS NULL AND source <> 'outbound'
      AND (notification_lease_until IS NULL OR notification_lease_until < NOW())
      ORDER BY notification_last_attempt_at ASC NULLS FIRST,id LIMIT $1`, [limit]);
    const result = { sent: 0, failed: 0, skipped: 0, deferred: 0 };
    for (let index = 0; index < rows.length; index++) {
      if (now() >= deadline) { result.deferred = rows.length - index; break; }
      result[await deliver(Number(rows[index].id))]++;
    }
    return result;
  }
  return { deliver, batch };
}
