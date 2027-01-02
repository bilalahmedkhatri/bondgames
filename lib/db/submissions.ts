import type { GuestPostSubmission, AdInquiry, ContactMessage } from '../types';
import { runRequiredQuery } from './neon';
import { createSubmissionStore } from './submission-store';

// Reuse existing tables; no seed records or volatile fallback for business inquiries.
const store = createSubmissionStore(runRequiredQuery);
export const submitGuestPost = store.submitGuestPost;
export const submitAdInquiry = store.submitAdInquiry;
export const submitContactMessage = store.submitContactMessage;

export async function getGuestPosts(): Promise<GuestPostSubmission[]> {
  return runRequiredQuery<GuestPostSubmission>(`SELECT id, title, draft_url AS "draftUrl",
    author_name AS "authorName", author_email AS "authorEmail", author_bio AS "authorBio",
    package_type AS "packageType", payment_method AS "paymentMethod", status,
    created_at::text AS "createdAt" FROM guest_posts ORDER BY created_at DESC`);
}
export async function getAdInquiries(): Promise<AdInquiry[]> {
  return runRequiredQuery<AdInquiry>(`SELECT id, company_name AS "companyName", contact_name AS "contactName",
    email, budget_range AS "budgetRange", campaign_objective AS "campaignObjective", message,
    created_at::text AS "createdAt" FROM ad_inquiries ORDER BY created_at DESC`);
}
export async function getContactMessages(): Promise<ContactMessage[]> {
  return runRequiredQuery<ContactMessage>(`SELECT id, name, email, subject, department, message,
    created_at::text AS "createdAt" FROM contact_messages ORDER BY created_at DESC`);
}
