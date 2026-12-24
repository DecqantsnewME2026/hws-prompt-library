# Cost and abuse protection (any site with a server, API, AI, email/SMS or uploads)

Proportionate: a static site needs few of these. For each, record limit, where enforced, what happens at the limit.

| Risk | Control |
|---|---|
| API abuse | rate limit per IP and per user; request quotas; bot check (Turnstile) on public forms |
| Runaway cost | provider spending cap and billing alerts in the client's account; kill switch |
| Long or looping work | execution time, retry and concurrency limits; idempotency |
| AI features | max tokens and context per request, daily budget per user and total, server-side calls only |
| Email / SMS | per-recipient and daily quotas |
| Uploads | type, size, count limits; content check; store outside the web root |
| Access | authentication, authorization on every endpoint and row, secrets only server-side |
| Data | least privilege, backups with a tested restore |
| Visibility | bandwidth and error monitoring, alerts to a person; log route and error type, no personal data |
| Quota exhaustion | daily caps can be used up from many networks: bot check, and another contact channel stays open |
| Price tampering | recompute price, discount and eligibility on the server |

A hard cap is not available on every provider: say which ones only alert. Verify with `security-advanced-test`.

## IP and confidentiality
Keep proprietary logic, keys and business data on the server. Set crawler policy per `crawler-policies.md` without blocking search or accessibility. Public HTML, CSS and JS can always be inspected and copied: never promise otherwise.
