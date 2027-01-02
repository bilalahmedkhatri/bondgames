# BondsGame inquiries and sales operations

Updated 2026-12-28. Existing packages, pricing and advertising copy remain unchanged.

## Implemented

- Existing `guest_posts`, `ad_inquiries`, `contact_messages` are the authoritative inquiry records.
- Each public submission inserts its original record and one `sales_leads` row in ONE atomic SQL statement. If either insert fails, neither persists. Missing database/configuration returns HTTP 503 rather than false success. Input errors remain 400/413/415.
- Integer SERIAL IDs and integer FKs; existing inquiry records retained. `setup` backfills existing records without overwriting sales work. Re-run setup immediately before deploying if the old application received new submissions during implementation.
- No seeded customers and no in-memory business fallback. Other site data fallback is unchanged.
- All contacts enter the register; General/Tech Bug inquiries can be assigned and moved to `closed` instead of treated as sales.
- Spreadsheet export/import, manual prospect addition, assignment, notes, stages, dates, quotes, recorded receipts and publication URL. Private CLI; no public administrative endpoints.
- Owner-only email notification integration using Gmail SMTP or Resend. `sales_leads.notified_at IS NULL` is the durable pending queue. Submission remains successful if mail fails after saving. Immediate, scheduled and CLI delivery share an atomic five-minute database lease; concurrent workers skip claimed leads. Gmail retries use a stable Message-ID but SMTP does not guarantee deduplication after an ambiguous provider acknowledgement or a worker crash. Resend retries use its idempotency key/window. No automated customer mail or outreach.

## Operator workflow

Use Node 24 and the existing project's `.env.local` / process `DATABASE_URL`. Do not give database credentials to outreach freelancers. An authorized operator exports/imports; the salesperson edits the private spreadsheet with only relevant contacts. `show` includes private submissions; keep its output private.

```powershell
npm run sales -- check
npm run sales -- setup
npm run sales -- list
npm run sales -- list due
npm run sales -- show 12
npm run sales -- export output/sales.csv
npm run sales -- import output/sales.csv
npm run sales -- summary
```

`output/` is gitignored. Open the CSV in Excel or import to a private Google Sheet. Import date and timestamp columns as TEXT, preserving their full precision. Keep `id` and `updated_at` unchanged. CSV imports update only sales fields; company/contact/source/original inquiry text is read-only in this first version. All rows validate before changes; the import is one transaction. A stale/missing lead aborts the entire import, avoiding silent overwrites. Export afresh after every import. Do not share the whole pipeline publicly. A failed or ambiguous network response should be checked by listing/showing before retrying a write.

Editable fields:

| Field | Meaning |
|---|---|
| stage | new, contacted, replied, quoted, won, lost, closed |
| owner | Assigned salesperson/editor |
| notes | Pitch angle, response, next action, lost reason, agreed deliverables |
| last_contact_at / next_follow_up | YYYY-MM-DD, or blank to clear |
| quoted_amount | Quote in currency units, blank if not quoted |
| received_amount | Actual net receipts, default 0; manually reconciled, never inferred from a quote |
| currency | Three uppercase letters; report currencies separately |
| payment_status | unpaid, partial, paid, refunded |
| published_url | Final HTTPS article URL, blank before publication |

`won` means agreement reached, not necessarily paid. Mark payment status only after checking the actual payment record. For a full refund, set received_amount to 0 and payment_status to refunded. For a partial refund, record the remaining net receipt and explain the refund in notes. Do not treat summary quote totals as expected or earned revenue.

For a researched prospect:

```powershell
npm run sales -- add operations/prospect.example.json
npm run sales -- update 12 operations/update.example.json
```

The example prospect is fictional: copy/edit the JSON with a real researched contact before running add. Log the public contact source and pitch angle in notes. No message is sent by `add` or `update`. The example update is illustrative; adapt it to actual activity. Sales status is separate from the guest-post editorial status.

## Email activation

Gmail sending and receiving was selected on 2026-12-31, with `bilal.azeemlab@gmail.com` as both the authenticated sender and fixed owner inbox. Configure these server-only variables locally AND on the deployment:

```dotenv
INQUIRY_EMAIL_PROVIDER=gmail
GMAIL_SMTP_USER=bilal.azeemlab@gmail.com
GMAIL_APP_PASSWORD=<Google App Password>
INQUIRY_NOTIFY_TO=bilal.azeemlab@gmail.com
```

The owner creates an App Password under https://myaccount.google.com/apppasswords with 2-Step Verification enabled, then saves it directly in `.env.local` and the hosting secrets. Never use the normal Google password or paste the App Password into chat. Instructions: https://support.google.com/mail/answer/185833 . Gmail sending uses authenticated `smtp.gmail.com:465` with certificate validation and TLS enabled. The sender is always the authenticated Gmail account; submitted contact addresses cannot select the recipient or sender. Gmail configuration does not require a Resend key or `INQUIRY_NOTIFY_FROM`.

For the retained Resend alternative, set `INQUIRY_EMAIL_PROVIDER=resend` and:

```dotenv
RESEND_API_KEY=<provider API key>
INQUIRY_NOTIFY_FROM=<verified sender address>
INQUIRY_NOTIFY_TO=<owner inbox>
```

Do not use NEXT_PUBLIC variables. The verified sender must be authorized in Resend. Confirm the destination inbox before enabling; existing pending inquiries will be included in `notify` (maximum 50 per run). The public handler notifies only the configured owner inbox, never a submitted email address. Full message/draft URL stays in the database; the email contains lead ID and contact summary. Provider docs: https://resend.com/docs/api-reference/emails/send-email

```powershell
npm run sales -- notify
# Retry a single pending lead without emailing the rest of the backlog:
npm run sales -- notify 12
```

Resend requests have an eight-second timeout. Gmail has eight-second connection, greeting and socket timeouts, plus a twelve-second overall send deadline. SMTP acceptance does not prove inbox delivery; check the actual owner inbox in acceptance tests.

Automatic retries use `/api/cron/inquiry-notifications`, registered in `vercel.json` at `0 6 * * *` (daily at 06:00 UTC; on Hobby, within the scheduled hour). `CRON_SECRET` is a random server-only bearer secret stored locally and in this app's Production environment. Requests without the correct secret return 401 and cannot read/send the queue. The job selects at most twenty pending inbound leads, processes for a bounded time, and leaves remaining work for the next run. Never-attempted and oldest-attempted leads run first, so one failing message does not block fresh work. Outbound prospects and already-notified leads are excluded; failed attempts release their lease and interrupted workers recover after five minutes. Responses contain counts only; failures return 503 for visibility in Vercel logs. Manual `sales notify [ID]` remains available when an earlier retry is needed.

## Verification and release

```powershell
npm run test:sales
npm run test:web
npx tsc --noEmit
npm run build
npm run sales -- verify
```

`verify` inserts all three inquiry types, verifies linked sales rows, quote update, CSV serialization and stale-edit rejection, then rolls back every test row. SERIAL sequences can have harmless gaps. It never sends email. Setup is applied to the configured database separately from application deployment. Release the app after setup, then test one genuine approved inquiry end to end and confirm it in `sales show`. Database migration alone does not deploy the new handler.

Checkout, invoices, payment webhooks and automatic publishing are outside this change. The supported operational flow is: inquiry -> register -> assigned follow-up -> manually agreed quote/invoice -> verified receipt -> editorial publication with existing sponsorship labelling -> publication URL recorded. Revenue cannot be collected automatically by this tooling.
