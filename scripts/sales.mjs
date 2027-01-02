import nextEnv from '@next/env';
import postgres from 'postgres';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { validateSalesPatch, salesCsv, parseSalesCsv, salesCsvText } from '../lib/sales-pipeline.ts';
import assert from 'node:assert/strict';
import { createSubmissionStore } from '../lib/db/submission-store.ts';
import { notificationConfigured, sendInquiryNotice } from '../lib/inquiry-notifications.ts';
import { createInquiryDelivery } from '../lib/inquiry-delivery.ts';

nextEnv.loadEnvConfig(process.cwd());
const [command = 'help', ...args] = process.argv.slice(2);
const help = `BondsGame sales register (Node 24; uses existing DATABASE_URL)
  check                         Verify inquiry tables and pipeline (no private records printed)
  verify                        Exercise all three inquiry saves, then roll back test data
  setup                         Create missing inquiry/pipeline tables; backfill existing inquiries
  list [stage|due]               List recent leads; due includes today and overdue
  show ID                       Show one lead and original inquiry
  add prospect.json             Add a researched outbound prospect; does not send outreach
  update ID patch.json          Update stage/owner/notes/dates/amounts/publication URL
  export [output/sales.csv]      Private spreadsheet export with conflict timestamps
  import output/sales.csv       Apply editable spreadsheet fields atomically; rejects stale rows
  summary                       Counts and money totals grouped by currency
  notify [ID]                   Retry one lead or up to 50 pending owner notifications
  help                          Usage
Fields: stage, owner, notes, last_contact_at, next_follow_up, quoted_amount,
received_amount, currency, payment_status, published_url.
Stages: new, contacted, replied, quoted, won, lost, closed.
Payments: unpaid, partial, paid, refunded. Dates: YYYY-MM-DD. Amounts: actual currency units.
`;
if (command === 'help') { console.log(help); process.exit(0); }
if (!process.env.DATABASE_URL) { console.error('DATABASE_URL is missing. Configure .env.local or the process environment.'); process.exit(1); }
const sql = postgres(process.env.DATABASE_URL, { prepare: false, max: 1, ssl: 'require', connect_timeout: 8, idle_timeout: 5, onnotice: () => {} });
const editable = ['stage','owner','notes','last_contact_at','next_follow_up','quoted_amount','received_amount','currency','payment_status','published_url'];
const columns = ['id','source','company','contact_name','email','subject',...editable,'guest_post_id','ad_inquiry_id','contact_message_id','created_at','updated_at'];
// Keep PostgreSQL microseconds; JS Date would truncate conflict timestamps.
const selectColumns = columns.map(key => ['updated_at','last_contact_at','next_follow_up'].includes(key) ? `${key}::text AS ${key}` : key).join(',');
const idOf = raw => { if (!/^[1-9]\d*$/.test(raw || '') || Number(raw) > 2147483647) throw new Error('Use a positive integer ID.'); return Number(raw); };
const json = async file => JSON.parse(await readFile(file, 'utf8'));
async function update(db, id, patch, expected) {
  const values = Object.values(patch);
  const setters = Object.keys(patch).map((key, i) => `${key}=$${i+1}`).join(',');
  values.push(id);
  let condition = `id=$${values.length}`;
  if (expected !== undefined) { values.push(expected); condition += ` AND updated_at=$${values.length}::text::timestamptz`; }
  const rows = await db.unsafe(`UPDATE sales_leads SET ${setters},updated_at=clock_timestamp() WHERE ${condition} RETURNING id`, values);
  if (!rows.length) throw new Error(`Lead ${id} missing or changed since export. Export again before importing.`);
}
try {
  if (command === 'check') {
    const rows = await sql`SELECT current_user AS db_role, to_regclass('public.guest_posts') IS NOT NULL AS guest_posts,
      to_regclass('public.ad_inquiries') IS NOT NULL AS ad_inquiries,
      to_regclass('public.contact_messages') IS NOT NULL AS contact_messages,
      to_regclass('public.sales_leads') IS NOT NULL AS sales_leads`;
    console.table(rows);
    console.log(`Owner email configuration: ${notificationConfigured() ? 'present (delivery not tested)' : 'not configured'}`);
   } else if (command === 'verify') {
    const ids = []; const rollback = new Error('verification rollback');
    try {
      await sql.begin(async tx => {
        const store = createSubmissionStore((query, params) => tx.unsafe(query, params));
        const guest = await store.submitGuestPost({ title: 'ROLLBACK QA', draftUrl: 'https://example.invalid/draft', authorName: 'ROLLBACK QA', authorEmail: 'qa@example.invalid', authorBio: '', packageType: 'Standard ($30)', paymentMethod: '' });
        const ad = await store.submitAdInquiry({ companyName: 'ROLLBACK QA', contactName: 'QA', email: 'qa@example.invalid', budgetRange: '', campaignObjective: 'ROLLBACK QA', message: 'ROLLBACK QA' });
        const contact = await store.submitContactMessage({ name: 'ROLLBACK QA', email: 'qa@example.invalid', subject: 'ROLLBACK QA', department: 'General', message: 'ROLLBACK QA' });
        ids.push(guest.id,ad.id,contact.id);
        const leads = await tx`SELECT id,source FROM sales_leads WHERE guest_post_id=${guest.id} OR ad_inquiry_id=${ad.id} OR contact_message_id=${contact.id}`;
        assert.equal(leads.length, 3);
        assert.deepEqual(leads.map(row => row.source).sort(), ['ad_inquiry','contact','guest_post']);
        let notifications = 0;
        const delivery = createInquiryDelivery((query, params = []) => tx.unsafe(query, params), async () => { notifications++; });
        const parallel = (await Promise.all([delivery.deliver(leads[0].id), delivery.deliver(leads[0].id)])).sort();
        assert.deepEqual(parallel, ['sent', 'skipped'], `Lease concurrency results: ${parallel.join(',')}; mock sends=${notifications}`);
        assert.equal(notifications, 1);
        const failing = createInquiryDelivery((query, params = []) => tx.unsafe(query, params), async () => { throw new Error('Simulated mail outage'); });
        assert.equal(await failing.deliver(leads[1].id), 'failed');
        const [pending] = await tx`SELECT notified_at,notification_lease_until,notification_attempts FROM sales_leads WHERE id=${leads[1].id}`;
        assert.equal(pending.notified_at, null); assert.equal(pending.notification_lease_until, null); assert.equal(pending.notification_attempts, 1);
        assert.equal(await delivery.deliver(leads[1].id), 'sent');
        await tx`UPDATE sales_leads SET notification_lease_until=NOW()+INTERVAL '5 minutes' WHERE id=${leads[2].id}`;
        assert.equal(await delivery.deliver(leads[2].id), 'skipped');
        await tx`UPDATE sales_leads SET notification_lease_until=NOW()-INTERVAL '1 second' WHERE id=${leads[2].id}`;
        assert.equal(await delivery.deliver(leads[2].id), 'sent');
        const leadId = leads[0].id;
        const initial = await tx`SELECT updated_at::text AS updated_at FROM sales_leads WHERE id=${leadId}`;
        await update(tx,leadId,validateSalesPatch({ stage: 'quoted', quoted_amount: '30.00', next_follow_up: '2027-01-01', owner: 'QA' }),initial[0].updated_at);
        const updated = await tx`SELECT stage,quoted_amount,updated_at FROM sales_leads WHERE id=${leadId}`;
        assert.equal(updated[0].stage, 'quoted'); assert.equal(Number(updated[0].quoted_amount),30);
        await assert.rejects(update(tx,leadId,{ stage: 'won' },initial[0].updated_at), /changed since export/);
        const csv = salesCsv(await tx.unsafe(`SELECT ${selectColumns} FROM sales_leads WHERE id=$1`,[leadId]),columns);
        const [roundTrip] = parseSalesCsv(csv);
        assert.equal(roundTrip.id,String(leadId));
        const imported = validateSalesPatch(Object.fromEntries(editable.map(key => [key,salesCsvText(roundTrip[key])])));
        await update(tx,leadId,imported,roundTrip.updated_at);
        throw rollback;
      });
    } catch (error) { if (error !== rollback) throw error; }
    const remaining = await sql`SELECT
      (SELECT COUNT(*) FROM guest_posts WHERE id=${ids[0]}) +
      (SELECT COUNT(*) FROM ad_inquiries WHERE id=${ids[1]}) +
      (SELECT COUNT(*) FROM contact_messages WHERE id=${ids[2]}) AS count`;
    assert.equal(Number(remaining[0].count),0);
    console.log('Verified: inquiry linkage, notification leases/recovery/concurrency, quote update, CSV and stale-edit protection. Test records rolled back; no email sent.');
  } else if (command === 'setup') {
    await sql.begin(async tx => { await tx.unsafe(await readFile(new URL('../lib/db/inquiries.sql', import.meta.url), 'utf8')); });
    console.log('Inquiry tables and sales register ready; historical inquiries linked.');
  } else if (command === 'list') {
    let where = ''; const params = [];
    if (args[0] === 'due') where = "WHERE next_follow_up <= CURRENT_DATE AND stage NOT IN ('lost','closed')";
    else if (args[0]) { const patch = validateSalesPatch({ stage: args[0] }); where = 'WHERE stage=$1'; params.push(patch.stage); }
    console.table(await sql.unsafe(`SELECT id,source,company,contact_name,email,stage,owner,next_follow_up,payment_status FROM sales_leads ${where} ORDER BY next_follow_up NULLS LAST,id DESC LIMIT 200`, params));
  } else if (command === 'show') {
    const rows = await sql`SELECT to_jsonb(l) AS lead,to_jsonb(g) AS guest_post,to_jsonb(a) AS ad_inquiry,to_jsonb(c) AS contact
      FROM sales_leads l LEFT JOIN guest_posts g ON g.id=l.guest_post_id
      LEFT JOIN ad_inquiries a ON a.id=l.ad_inquiry_id LEFT JOIN contact_messages c ON c.id=l.contact_message_id WHERE l.id=${idOf(args[0])}`;
    if (!rows.length) throw new Error('Lead not found.');
    console.log(JSON.stringify(rows[0], null, 2));
  } else if (command === 'add') {
    const data = await json(args[0]);
    for (const key of ['contact_name','email']) if (typeof data[key] !== 'string' || !data[key].trim() || data[key].length > 128 || data[key].includes('\0')) throw new Error(`Invalid ${key}.`);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) throw new Error('Invalid email.');
    for (const [key,max] of [['company',128],['subject',255]]) if (data[key] != null && (typeof data[key] !== 'string' || data[key].length > max || data[key].includes('\0'))) throw new Error(`Invalid ${key}.`);
    const rows = await sql`INSERT INTO sales_leads (source,company,contact_name,email,subject,notified_at)
      VALUES ('outbound',${data.company || ''},${data.contact_name.trim()},${data.email.trim()},${data.subject || ''},NOW()) RETURNING id`;
    console.log(`Prospect created: ${rows[0].id}. No outreach sent.`);
  } else if (command === 'update') {
    await update(sql, idOf(args[0]), validateSalesPatch(await json(args[1])));
    console.log('Lead updated.');
  } else if (command === 'export') {
    const destination = path.resolve(args[0] || 'output/sales.csv');
    const rows = await sql.unsafe(`SELECT ${selectColumns} FROM sales_leads ORDER BY id`);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, salesCsv(rows, columns), 'utf8');
    console.log(`Exported ${rows.length} leads to ${destination}. Contains private contact information.`);
  } else if (command === 'import') {
    const records = parseSalesCsv(await readFile(args[0], 'utf8')); const ids = new Set();
    const updates = records.map(record => {
      const id = idOf(record.id);
      if (ids.has(id)) throw new Error('Duplicate lead ID in CSV.'); ids.add(id);
      if (!record.updated_at || !Number.isFinite(Date.parse(record.updated_at))) throw new Error('Keep the exported updated_at timestamp.');
      const values = Object.fromEntries(editable.filter(key => key in record).map(key => {
        return [key,salesCsvText(record[key])];
      }));
      return { id, patch: validateSalesPatch(values), expected: record.updated_at };
    });
    await sql.begin(async tx => { for (const row of updates) await update(tx,row.id,row.patch,row.expected); });
    console.log(`Imported ${updates.length} leads. Export a fresh CSV before the next edit.`);
  } else if (command === 'summary') {
    console.table(await sql`SELECT stage,COUNT(*)::int AS leads FROM sales_leads GROUP BY stage ORDER BY stage`);
    console.table(await sql`SELECT currency,SUM(quoted_amount) AS all_quotes,SUM(received_amount) AS recorded_receipts FROM sales_leads GROUP BY currency`);
    console.log('Quotes are not revenue. Receipts are manually recorded; no payment processor reconciliation.');
  } else if (command === 'notify') {
    if (!notificationConfigured()) throw new Error('Configure inquiry email first: Gmail requires INQUIRY_EMAIL_PROVIDER=gmail, GMAIL_SMTP_USER, GMAIL_APP_PASSWORD and INQUIRY_NOTIFY_TO; see operations/README.md.');
    if (args.length > 1) throw new Error('Use notify with no ID or a single lead ID.');
    const delivery = createInquiryDelivery((query, params = []) => sql.unsafe(query, params), sendInquiryNotice);
    const result = args.length ? { result: await delivery.deliver(idOf(args[0])) } : await delivery.batch(50, 300000);
    console.log(JSON.stringify(result));
    if (result.result === 'failed' || result.failed) process.exitCode = 1;
  } else throw new Error('Unknown command. Run npm run sales -- help.');
} catch (error) {
  // Database/provider errors may include connection details or submitted PII.
  if (command === 'verify' && error?.code === 'ERR_ASSERTION') {
    console.error('Verification assertion failed: ' + (error.stack?.split('\n').find(line => line.includes('sales.mjs:'))?.trim() || 'verification test'));
    if (error.message?.startsWith('Lease concurrency results:')) console.error(error.message.split('\n')[0]);
  } else if (error && !error.code && !(error instanceof TypeError)) console.error(error.message);
  else console.error(`Sales operation failed${error?.code ? ` (${error.code})` : ''}. No credentials printed; check configuration and database access.`);
  process.exitCode = 1;
} finally { await sql.end({ timeout: 5 }); }
