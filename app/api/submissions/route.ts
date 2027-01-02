import { NextRequest, NextResponse } from 'next/server';
import { submitGuestPost, submitAdInquiry, submitContactMessage } from '@/lib/db/submissions';
import { choiceInput, emailInput, InputError, inputErrorResponse, objectInput, readJsonInput, textInput } from '@/lib/api-input';
import { contributorPackages } from '@/lib/contributor-guidelines';
import { runRequiredQuery } from '@/lib/db/neon';
import { notificationConfigured, sendInquiryNotice } from '@/lib/inquiry-notifications';
import { createInquiryDelivery } from '@/lib/inquiry-delivery';
import type { GuestPostSubmission } from '@/lib/types';

const packages: GuestPostSubmission['packageType'][] = [
  ...contributorPackages.map(pkg => pkg.packageType),
  'Enterprise Partner (Custom)',
];

async function notify(source: 'guest_post_id' | 'ad_inquiry_id' | 'contact_message_id', id: number) {
  // The durable sales row is also the retry queue. A mail outage never invalidates a saved inquiry.
  if (!notificationConfigured()) return;
  try {
    const rows = await runRequiredQuery<{ id: number }>(
      `SELECT id, source, company, contact_name, email, subject FROM sales_leads WHERE ${source}=$1 AND notified_at IS NULL`, [id]);
    if (rows[0]) {
      const result = await createInquiryDelivery(runRequiredQuery, sendInquiryNotice).deliver(rows[0].id);
      if (result === 'failed') console.error('[Inquiries] Owner notification pending scheduled retry.');
    }
  } catch { console.error('[Inquiries] Owner notification pending; retry with sales notify.'); }
}

export async function POST(req: NextRequest) {
  try {
    const { type, data: input } = await readJsonInput(req);
    const data = objectInput(input);

    if (type === 'guest_post') {
      let draftUrl: URL;
      try {
        draftUrl = new URL(textInput(data.draftUrl, 'Draft URL', 2048));
      } catch {
        throw new InputError('Enter a valid HTTPS draft URL.');
      }
      if (draftUrl.protocol !== 'https:' || draftUrl.username || draftUrl.password) {
        throw new InputError('Enter a valid HTTPS draft URL.');
      }
      const res = await submitGuestPost({
        title: textInput(data.title, 'Title', 255),
        draftUrl: draftUrl.href,
        authorName: textInput(data.authorName, 'Name', 128),
        authorEmail: emailInput(data.authorEmail),
        authorBio: textInput(data.authorBio, 'Author bio', 3000, false),
        packageType: choiceInput(data.packageType, 'package', packages),
        paymentMethod: textInput(data.paymentMethod, 'Payment method', 64, false),
      });
      await notify('guest_post_id', res.id);
      return NextResponse.json({ success: true, submission: { id: res.id } });
    }

    if (type === 'ad_inquiry') {
      const res = await submitAdInquiry({
        companyName: textInput(data.companyName, 'Company name', 128),
        contactName: textInput(data.contactName, 'Contact name', 128),
        email: emailInput(data.email),
        budgetRange: textInput(data.budgetRange, 'Budget range', 64, false),
        campaignObjective: textInput(data.campaignObjective, 'Campaign objective', 128, false),
        message: textInput(data.message, 'Message', 5000, false),
      });
      await notify('ad_inquiry_id', res.id);
      return NextResponse.json({ success: true, inquiry: { id: res.id } });
    }

    if (type === 'contact') {
      const res = await submitContactMessage({
        name: textInput(data.name, 'Name', 128),
        email: emailInput(data.email),
        subject: textInput(data.subject, 'Subject', 255, false),
        department: choiceInput(data.department, 'department', ['General', 'Press', 'Tech Bug', 'Advertising']),
        message: textInput(data.message, 'Message', 5000),
      });
      await notify('contact_message_id', res.id);
      return NextResponse.json({ success: true, message: { id: res.id } });
    }

    return NextResponse.json({ error: 'Invalid submission type' }, { status: 400 });
  } catch (error) {
    if (error instanceof InputError) return inputErrorResponse(error, 'Invalid submission.');
    console.error('[Inquiries] Durable save unavailable.');
    return NextResponse.json({ error: 'Could not save your inquiry. Please try again shortly or use the contact email.' }, { status: 503 });
  }
}
