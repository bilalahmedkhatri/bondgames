import { runRequiredQuery } from '@/lib/db/neon';
import { createInquiryDelivery, inquiryCronAuthorized } from '@/lib/inquiry-delivery';
import { notificationConfigured, sendInquiryNotice } from '@/lib/inquiry-notifications';

export const maxDuration = 60;

export async function GET(request: Request) {
  const headers = { 'Cache-Control': 'private, no-store' };
  if (!inquiryCronAuthorized(request.headers.get('authorization'), process.env.CRON_SECRET)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401, headers });
  }
  if (!notificationConfigured()) {
    return Response.json({ error: 'Inquiry email is not configured.' }, { status: 503, headers });
  }
  try {
    const result = await createInquiryDelivery(runRequiredQuery, sendInquiryNotice).batch();
    return Response.json(result, { status: result.failed ? 503 : 200, headers });
  } catch {
    console.error('[Inquiries] Scheduled notification retry unavailable.');
    return Response.json({ error: 'Notification retry unavailable.' }, { status: 503, headers });
  }
}
