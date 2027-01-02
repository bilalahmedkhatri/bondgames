# Automatic inquiry notification retries — 2026-12-31 UTC

## Live configuration

- Application: https://www.bondsgame.click
- Project: `bilal-azeem-lab/bondgames`, `prj_eISsXNaDDIMNjgTxdQP9KDDcyUrg`.
- Deployment: `dpl_AcL482SPjybkrgUzsZirhgzvhP8N`.
- Scheduled endpoint: `/api/cron/inquiry-notifications`.
- Schedule: `0 6 * * *`, daily at 06:00 UTC / 11:00 Pakistan time. Vercel Hobby timing can fall within the scheduled hour.
- `CRON_SECRET` is stored locally and as a sensitive Production variable on this app only. Unauthorized/missing-secret requests fail closed with 401.
- Vercel `crons list` confirmed the schedule enabled, with no undeployed or modified jobs.

## Delivery behavior

New submissions still attempt notification immediately. Failed notifications remain in the existing sales register. The daily job processes at most 20 eligible inbound leads within a 25-second start budget; deferred work stays pending for the next run. Each SMTP send has a 12-second total deadline and the route has a 60-second platform limit.

Immediate delivery, the scheduled job and `sales notify [ID]` share the same atomic five-minute database lease. Only one active worker can claim a lead. Failed attempts release the lease; interrupted workers become retryable after expiry. `notification_attempts` and `notification_last_attempt_at` record attempts without changing sales stages, payments or editorial status. Oldest/unattempted work goes first; a failing email does not block the remaining batch. Already-notified leads and outbound prospects are excluded.

SMTP cannot guarantee exactly-once delivery if a provider accepts mail but its acknowledgement or the database write is lost. Such a message can be repeated after recovery. Normal concurrent runs skip active/already-notified work.

## Historical backlog acceptance

The pending queue contained exactly four leads: 1, 22, 23, 24. An authorized call to the staged worker returned `sent=4, failed=0, skipped=0, deferred=0`, HTTP 200. Supabase then showed all four `notified_at` values populated, one attempt each, no remaining leases and **zero pending inbound notifications**.

Matching messages were verified in `bilal.azeemlab@gmail.com` with Gmail's INBOX label:

| Lead | Gmail message | Sent UTC |
| --- | --- | --- |
| 1 | `1a2cdc3f9394aac2` | 20:21:41 |
| 22 | `1a2cdc402f13af4c` | 20:21:43 |
| 23 | `1a2cdc4068154f16` | 20:21:45 |
| 24 | `1a2cdc40ce0a9e38` | 20:21:46 |

After promotion, Vercel's own cron trigger returned HTTP 200. Request logs identified `vercel-cron/1.0`, request `lg5c4-1798748557513-defde414fd24`, at 20:22:37 UTC. A separate authorized live recheck returned all zero counts; an unauthorized live recheck returned 401. The next natural daily invocation has not yet occurred; platform-triggered execution and schedule registration are verified.

## Checks

- Ten sales/notification tests and three web-input tests passed.
- TypeScript, production build and whitespace checks passed.
- Real Supabase rollback verification passed for concurrency, failed-attempt recovery, active/expired leases, inquiry linkage, sales updates and spreadsheet conflict protection. No emails were sent by rollback tests.
- Added retry columns/index through the existing idempotent setup, preserving all records.
- Final private sales export refreshed at `output/sales.csv`; machine-readable acceptance details at `output/notification-retry-acceptance.json`.
- Application deployed from the authorized local working tree. No Git commit or push performed.

References: [Vercel cron security](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs), [schedule limits](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing).
