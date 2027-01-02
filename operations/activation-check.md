# Inquiry activation acceptance report — 2026-12-31 UTC

Production: https://www.bondsgame.click
Project: bilal-azeem-lab/bondgames (prj_eISsXNaDDIMNjgTxdQP9KDDcyUrg).
Deployment: dpl_FDgHxSUQrLeTtgD1QG6R9fa5VmAM.
Release URL: https://bondgames-ovnqr3r8v-bilal-azeem-lab.vercel.app

The release was built with Production configuration, tested while staged, then promoted. Gmail SMTP sender and fixed receiving inbox are bilal.azeemlab@gmail.com. The App Password was passed privately through stdin into this project's sensitive Production variable. Existing sensitive database settings were retained. Runtime QA records verified that the local operator connection and deployed application use the same inquiry storage.

| Test | Inquiry ID | Lead ID | Result |
| --- | --- | --- | --- |
| Staged contact API | 11 | 25 | Saved, linked, Gmail inbox receipt verified |
| Staged advertising API | 7 | 26 | Saved, linked, Gmail inbox receipt verified |
| Staged guest-post API | 7 | 27 | Saved, linked, Gmail inbox receipt verified |
| Public browser contact form | 12 | 28 | UI success, saved, linked, Gmail inbox receipt verified |

The public form displayed **Message Dispatched to the Team**. All four leads had notified_at populated. The Gmail connector account identity was verified before checking receipt in the owner's inbox.

Only QA lead 25 was put back into the pending state to exercise the initial retry test. `sales notify 25` accepted one notification; its second invocation accepted zero. In the later automatic-retry activation, the owner authorized sending the four historical notifications; all four were delivered and verified. See operations/notification-retries.md.

Private spreadsheet export/import updated only the four QA leads. They are retained as closed, assigned to Bilal, labelled as QA, with zero received money, no quote and no publication. No real customer or sales work was overwritten. Final export: output/sales.csv.

Public /contact, /advertise and /submit-post returned HTTP 200. Invalid public inquiry JSON returned 400. Database rollback verification and schema/backfill setup passed. Seven sales tests, three web-input tests, TypeScript, production build and diff whitespace checks passed.

## Operational limits

- New inquiries attempt notification immediately after durable storage. Failures stay pending. Retry one lead with `npm run sales -- notify ID`, or omit ID to retry up to 50 pending inbound notifications.
- Automatic retries are now live daily at 06:00 UTC, using a protected endpoint and shared database leases. SMTP retries can still duplicate a message after an ambiguous acknowledgement; stable Message-ID is not a deduplication guarantee.
- Quote/payment reconciliation, invoicing and publication remain manual and tracked in the register.
- Release used the authorized local working tree. No Git commit/push was performed. The targeted `notify ID` operator enhancement was added after the application release; it runs locally, outside the public runtime.
- See operations/vercel-setup.md for app-specific Vercel setup and MCP verification status.
