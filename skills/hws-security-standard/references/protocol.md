# Protocol by phase and risk tier

## Risk tier (decide first, record in docs/SECURITY.md)
| tier | examples | ASVS 5.0 target | extra |
|---|---|---|---|
| 1 low | brochure or landing, contact form, no accounts | L1, chapters V1, V3, V4, V12, V13, V16 where they apply | headers, TLS, form protection, dependency check |
| 2 medium | bookings, store with a payment provider, accounts, admin panel, personal data | L2, plus V2, V5 to V9, V14 | threat model, authz tests, rate limits, backups, logging |
| 3 high | health, finance, minors, large personal data, direct card data, public API for third parties | L2 fully and selected L3 | independent review or pentest (cost: ask), incident plan |
Raise the tier when in doubt. Adapt depth to risk; do not add controls just to fill a checklist.
The tier sets test depth; the compliance profile (`iso-controls.md`) sets which internal controls are recorded.

## Architecture
Threat model (assets, entry points, who attacks what). Prefer managed services (payment provider hosted checkout, managed auth, Cloudflare in front). Decide where secrets live, where data lives, what is public. Data minimization: do not collect what is not needed. Privacy and minors: `privacy-minors-compliance`.

## Development
Apply `controls.md`. Validate on the server, deny by default, parameterized queries, output encoding, least privilege. Review every change that touches auth, forms, payments, APIs or database rules (`differential-review`). No secrets or keys in the client. Add no dependency without checking it.

## Deployment
HTTPS everywhere, headers and CSP (`headers-and-tls.md`), Cloudflare proxy with WAF and rate limits where used, firewall closed by default, env vars set, source maps and `.env` not published, previews not indexable, backup and rollback tested. Then `launch-gate` and `checklist-publicacion`.

## Delivery
External tests and evidence (`external-testing.md`), security report (`report-template.md`), open issues stated. A project with an open critical issue is not delivered as production-ready.

## Maintenance (offer it to the client; it is a recurring service)
- Monthly: dependency updates and advisories, certificate and domain expiry, uptime and error alerts, retention jobs and manual deletions.
- Quarterly and after any hosting, DNS, CDN, auth, form or payment change: rerun the external tests and update the report.
- Always: rotate a secret that may have leaked, review access of people who left, test a restore.
