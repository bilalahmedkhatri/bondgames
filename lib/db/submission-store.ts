import type { GuestPostSubmission, AdInquiry, ContactMessage } from '../types';

type Query = <T>(sql: string, params: unknown[]) => Promise<T[]>;
type Receipt = { id: number; createdAt: string };

/** One SQL statement atomically saves the original inquiry and its sales record. */
export function createSubmissionStore(query: Query) {
  async function save(sql: string, params: unknown[]): Promise<Receipt> {
    const rows = await query<Receipt>(sql, params);
    if (!rows[0] || !Number.isSafeInteger(rows[0].id)) throw new Error('Inquiry was not saved.');
    return rows[0];
  }
  return {
    async submitGuestPost(data: Omit<GuestPostSubmission, 'id' | 'status' | 'createdAt'>): Promise<GuestPostSubmission> {
      const receipt = await save(`WITH saved AS (
        INSERT INTO guest_posts (title, draft_url, author_name, author_email, author_bio, package_type, payment_method, status)
        VALUES ($1,$2,$3,$4,$5,$6,$7,'Pending') RETURNING *
      ), lead AS (
        INSERT INTO sales_leads (guest_post_id, source, company, contact_name, email, subject)
        SELECT id, 'guest_post', '', author_name, author_email, title FROM saved RETURNING id
      ) SELECT saved.id, saved.created_at::text AS "createdAt" FROM saved CROSS JOIN lead`,
      [data.title, data.draftUrl, data.authorName, data.authorEmail, data.authorBio, data.packageType, data.paymentMethod]);
      return { ...data, ...receipt, status: 'Pending' };
    },
    async submitAdInquiry(data: Omit<AdInquiry, 'id' | 'createdAt'>): Promise<AdInquiry> {
      const receipt = await save(`WITH saved AS (
        INSERT INTO ad_inquiries (company_name, contact_name, email, budget_range, campaign_objective, message)
        VALUES ($1,$2,$3,$4,$5,$6) RETURNING *
      ), lead AS (
        INSERT INTO sales_leads (ad_inquiry_id, source, company, contact_name, email, subject)
        SELECT id, 'ad_inquiry', company_name, contact_name, email, campaign_objective FROM saved RETURNING id
      ) SELECT saved.id, saved.created_at::text AS "createdAt" FROM saved CROSS JOIN lead`,
      [data.companyName, data.contactName, data.email, data.budgetRange, data.campaignObjective, data.message]);
      return { ...data, ...receipt };
    },
    async submitContactMessage(data: Omit<ContactMessage, 'id' | 'createdAt'>): Promise<ContactMessage> {
      const receipt = await save(`WITH saved AS (
        INSERT INTO contact_messages (name, email, subject, department, message)
        VALUES ($1,$2,$3,$4,$5) RETURNING *
      ), lead AS (
        INSERT INTO sales_leads (contact_message_id, source, company, contact_name, email, subject)
        SELECT id, 'contact', '', name, email, subject FROM saved RETURNING id
      ) SELECT saved.id, saved.created_at::text AS "createdAt" FROM saved CROSS JOIN lead`,
      [data.name, data.email, data.subject, data.department, data.message]);
      return { ...data, ...receipt };
    },
  };
}
