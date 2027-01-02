import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSubmissionStore } from '../lib/db/submission-store.ts';
import { validateSalesPatch, salesCsv, parseSalesCsv, salesCsvText } from '../lib/sales-pipeline.ts';
import { notificationConfigured, sendInquiryNotice } from '../lib/inquiry-notifications.ts';
import nodemailer from 'nodemailer';
import { createInquiryDelivery, inquiryCronAuthorized } from '../lib/inquiry-delivery.ts';

test('database failures and missing receipts never become successful inquiries', async () => {
  const data = { companyName: 'Test', contactName: 'QA', email: 'qa@example.invalid', budgetRange: '', campaignObjective: '', message: '' };
  await assert.rejects(createSubmissionStore(async () => { throw new Error('offline'); }).submitAdInquiry(data), /offline/);
  await assert.rejects(createSubmissionStore(async () => []).submitAdInquiry(data), /not saved/);
});

test('each inquiry uses a single parameterized statement for original and sales row', async () => {
  const calls = [];
  const store = createSubmissionStore(async (query, params) => { calls.push({ query,params }); return [{ id: 7, createdAt: '2026-12-28T00:00:00Z' }]; });
  const title = "O'Brien; DROP TABLE sales_leads;";
  await store.submitGuestPost({ title, draftUrl: 'https://example.invalid', authorName: 'QA', authorEmail: 'qa@example.invalid', authorBio: '', packageType: 'Standard ($30)', paymentMethod: '' });
  await store.submitAdInquiry({ companyName: title, contactName: 'QA', email: 'qa@example.invalid', budgetRange: '', campaignObjective: '', message: '' });
  await store.submitContactMessage({ name: title, email: 'qa@example.invalid', subject: '', department: 'General', message: 'Test' });
  assert.equal(calls.length, 3);
  for (const call of calls) {
    assert.match(call.query, /WITH saved AS/); assert.match(call.query, /INSERT INTO sales_leads/);
    assert.ok(!call.query.includes(title)); assert.ok(call.params.includes(title));
  }
});

test('sales patches reject invalid currency, money, dates, unknown columns and unsafe links', () => {
  assert.deepEqual(validateSalesPatch({ stage: 'quoted', quoted_amount: '120.50', next_follow_up: '' }), { stage: 'quoted', quoted_amount: 120.5, next_follow_up: null });
  for (const patch of [{ id: 5 },{ stage: 'published' },{ received_amount: -1 },{ received_amount: '' },{ quoted_amount: 'NaN' },{ quoted_amount: '1.123' },{ currency: 'usd' },{ next_follow_up: '2026-02-30' },{ published_url: 'javascript:alert(1)' },{ published_url: 'https://user:password@example.invalid' },{}]) assert.throws(() => validateSalesPatch(patch));
});

test('CSV supports multiline notes, prevents formulas, and preserves conflict timestamp', () => {
  const csv = salesCsv([{ id: 1, updated_at: '2026-12-28T00:00:00.000Z', contact_name: '=HYPERLINK("bad")', notes: 'a,b\n"quoted"' }], ['id','updated_at','contact_name','notes']);
  const [row] = parseSalesCsv(csv);
  assert.equal(row.contact_name, '\'=HYPERLINK("bad")');
  assert.equal(row.notes, 'a,b\n"quoted"'); assert.equal(row.updated_at, '2026-12-28T00:00:00.000Z');
  assert.throws(() => parseSalesCsv('id,id,updated_at\n1,1,x'));
  assert.throws(() => parseSalesCsv('id,updated_at\n"unclosed'));
  assert.throws(() => parseSalesCsv('id,updated_at\n1,2,3'));
});

test('notifications target configured owner inbox, use stable key and reject provider errors', async () => {
  const old = { key: process.env.RESEND_API_KEY, from: process.env.INQUIRY_NOTIFY_FROM, to: process.env.INQUIRY_NOTIFY_TO, fetch: globalThis.fetch };
  process.env.RESEND_API_KEY = 'test-only'; process.env.INQUIRY_NOTIFY_FROM = 'owner@example.invalid'; process.env.INQUIRY_NOTIFY_TO = 'inbox@example.invalid';
  try {
    globalThis.fetch = async (url, options) => {
      assert.equal(url, 'https://api.resend.com/emails');
      assert.deepEqual(JSON.parse(options.body).to, ['inbox@example.invalid']);
      assert.equal(options.headers['Idempotency-Key'], 'bondsgame-inquiry-7');
      return new Response('{}', { status: 503 });
    };
    await assert.rejects(sendInquiryNotice({ id: 7, source: 'contact', company: '', contact_name: 'QA', email: 'visitor@example.invalid', subject: 'Test' }), /not accepted/);
  } finally {
    globalThis.fetch = old.fetch;
    for (const [key, value] of [['RESEND_API_KEY',old.key],['INQUIRY_NOTIFY_FROM',old.from],['INQUIRY_NOTIFY_TO',old.to]]) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});

test('spreadsheet formula guards are reversible for ordinary and apostrophe-prefixed notes', () => {
  for (const notes of ['=formula', "'=literal", "''literal", '-plain', 'ordinary', '  @value', '\tformula']) {
    const [row] = parseSalesCsv(salesCsv([{ id: 1, updated_at: '2026-12-28T00:00:00Z', notes }], ['id','updated_at','notes']));
    assert.equal(salesCsvText(row.notes), notes);
  }
});

test('Gmail uses authenticated TLS, sends only to owner, and leaves failures retryable', async t => {
  const keys = ['INQUIRY_EMAIL_PROVIDER', 'GMAIL_SMTP_USER', 'GMAIL_APP_PASSWORD', 'INQUIRY_NOTIFY_TO'];
  const previous = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  t.after(() => {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key]; else process.env[key] = previous[key];
    }
  });
  process.env.INQUIRY_EMAIL_PROVIDER = 'gmail';
  process.env.GMAIL_SMTP_USER = 'owner@gmail.com';
  process.env.INQUIRY_NOTIFY_TO = 'owner@gmail.com';
  delete process.env.GMAIL_APP_PASSWORD;
  assert.equal(notificationConfigured(), false);
  await assert.rejects(sendInquiryNotice({ id: 8 }), /not configured/);
  process.env.GMAIL_APP_PASSWORD = 'abcd efgh ijkl mnop';
  assert.equal(notificationConfigured(), true);
  let outcome = 'accepted', closed = 0;
  t.mock.method(nodemailer, 'createTransport', options => {
    assert.equal(options.host, 'smtp.gmail.com');
    assert.equal(options.port, 465);
    assert.equal(options.secure, true);
    assert.equal(options.tls.rejectUnauthorized, true);
    assert.deepEqual(options.auth, { user: 'owner@gmail.com', pass: 'abcdefghijklmnop' });
    return {
      async sendMail(message) {
        assert.equal(message.from.address, 'owner@gmail.com');
        assert.equal(message.to, 'owner@gmail.com');
        assert.equal(message.messageId, '<bondsgame-inquiry-8@gmail.com>');
        assert.equal(message.disableFileAccess, true);
        assert.equal(message.disableUrlAccess, true);
        assert.equal(message.attachments, undefined);
        if (outcome === 'error') throw new Error('sensitive SMTP account details');
        return { accepted: outcome === 'accepted' ? ['owner@gmail.com'] : [], rejected: [] };
      },
      close() { closed++; },
    };
  });
  const lead = { id: 8, source: 'contact', company: '', contact_name: 'QA', email: 'visitor@example.invalid', subject: 'Test' };
  await sendInquiryNotice(lead);
  outcome = 'rejected';
  await assert.rejects(sendInquiryNotice(lead), /Gmail inquiry notification was not accepted/);
  outcome = 'error';
  await assert.rejects(sendInquiryNotice(lead), error => error.message === 'Gmail inquiry notification was not accepted.');
  assert.equal(closed, 3);
  process.env.INQUIRY_NOTIFY_TO = 'owner@gmail.com,visitor@example.invalid';
  assert.equal(notificationConfigured(), false);
  process.env.INQUIRY_NOTIFY_TO = 'owner@gmail.com';
  process.env.INQUIRY_EMAIL_PROVIDER = 'unsupported';
  assert.equal(notificationConfigured(), false);
});

test('retry endpoint fails closed for absent, short or incorrect secrets', () => {
  const secret = 'a'.repeat(48);
  assert.equal(inquiryCronAuthorized(`Bearer ${secret}`, secret), true);
  for (const [header, value] of [[null, secret], ['Bearer short', 'short'], [`Bearer ${secret}`, undefined], [`Bearer ${'b'.repeat(48)}`, secret], [secret, secret]]) {
    assert.equal(inquiryCronAuthorized(header, value), false);
  }
});

test('delivery skips claimed work and releases failures without acknowledging them', async () => {
  let sends = 0;
  const skipped = createInquiryDelivery(async () => [], async () => { sends++; });
  assert.equal(await skipped.deliver(7), 'skipped');
  assert.equal(sends, 0);
  await assert.rejects(skipped.deliver(-1), /Invalid lead/);
  const calls = [];
  const failing = createInquiryDelivery(async (query, params) => {
    calls.push({ query, params });
    return query.includes('RETURNING id,source') ? [{ id: 7, lease_token: 'exact database timestamp' }] : [];
  }, async () => { throw new Error('SMTP down'); });
  assert.equal(await failing.deliver(7), 'failed');
  assert.equal(calls.length, 2);
  assert.ok(!calls.some(call => call.query.includes('notified_at=NOW()')));
  assert.deepEqual(calls[1].params, [7, 'exact database timestamp']);
});

test('retry batch continues after one mail failure and respects its execution budget', async () => {
  let elapsed = 0;
  const acknowledged = [];
  const queue = createInquiryDelivery(async (query, params) => {
    if (query.startsWith('SELECT')) return [{ id: 1 }, { id: 2 }, { id: 3 }];
    if (query.includes('RETURNING id,source')) return [{ id: params[0], lease_token: 'lease' }];
    if (query.includes('notified_at=NOW()')) { acknowledged.push(params[0]); return [{ id: params[0] }]; }
    return [];
  }, async lead => { elapsed += 10; if (lead.id === 1) throw new Error('One bad message'); }, () => elapsed);
  assert.deepEqual(await queue.batch(20, 15), { sent: 1, failed: 1, skipped: 0, deferred: 1 });
  assert.deepEqual(acknowledged, [2]);
});
