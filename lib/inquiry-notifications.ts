import nodemailer from 'nodemailer';

export type LeadNotice = { id: number; source: string; company: string; contact_name: string; email: string; subject: string };
const address = (value: string | undefined): boolean => Boolean(value && /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(value));

export function notificationConfigured(): boolean {
  if (!address(process.env.INQUIRY_NOTIFY_TO)) return false;
  if (process.env.INQUIRY_EMAIL_PROVIDER === 'gmail') {
    return Boolean(address(process.env.GMAIL_SMTP_USER) && process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, ''));
  }
  if (process.env.INQUIRY_EMAIL_PROVIDER && process.env.INQUIRY_EMAIL_PROVIDER !== 'resend') return false;
  return Boolean(process.env.RESEND_API_KEY && process.env.INQUIRY_NOTIFY_FROM && !/[\r\n]/.test(process.env.INQUIRY_NOTIFY_FROM));
}
/** Fixed owner inbox only; never sends to an address from a public submission. */
export async function sendInquiryNotice(lead: LeadNotice): Promise<void> {
  if (!notificationConfigured()) throw new Error('Inquiry notifications are not configured.');
  const subject = `BondsGame: new inquiry #${lead.id}`;
  const text = [`Lead #${lead.id}`, `Source: ${lead.source}`, `Company: ${lead.company}`, `Contact: ${lead.contact_name}`, `Email: ${lead.email}`, `Subject: ${lead.subject}`, 'Review the sales register for the full inquiry.'].join('\n');
  if (process.env.INQUIRY_EMAIL_PROVIDER === 'gmail') {
    const transport = nodemailer.createTransport({
      host: 'smtp.gmail.com', port: 465, secure: true,
      auth: { user: process.env.GMAIL_SMTP_USER!, pass: process.env.GMAIL_APP_PASSWORD!.replace(/\s/g, '') },
      connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 8000,
      tls: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
    });
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const result = await Promise.race([transport.sendMail({
        from: { name: 'BondsGame', address: process.env.GMAIL_SMTP_USER! },
        to: process.env.INQUIRY_NOTIFY_TO!, subject, text,
        // SMTP has no provider idempotency guarantee; retries can duplicate an accepted message.
        messageId: `<bondsgame-inquiry-${lead.id}@${process.env.GMAIL_SMTP_USER!.split('@')[1]}>`,
        disableFileAccess: true, disableUrlAccess: true,
      }), new Promise<never>((_, reject) => {
        timer = setTimeout(() => { transport.close(); reject(new Error('Notification timeout.')); }, 12000);
      })]);
      if (!result.accepted?.some(recipient => String(recipient).toLowerCase() === process.env.INQUIRY_NOTIFY_TO!.toLowerCase())) {
        throw new Error('Inquiry notification was not accepted.');
      }
    } catch {
      // SMTP errors can contain account details; expose only a fixed operational message.
      throw new Error('Gmail inquiry notification was not accepted.');
    } finally {
      if (timer) clearTimeout(timer);
      transport.close();
    }
    return;
  }
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST', signal: AbortSignal.timeout(8000),
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `bondsgame-inquiry-${lead.id}` },
    body: JSON.stringify({ from: process.env.INQUIRY_NOTIFY_FROM, to: [process.env.INQUIRY_NOTIFY_TO],
      subject, text }),
  });
  if (!response.ok) throw new Error('Inquiry notification was not accepted.');
}
