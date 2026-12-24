# Authorized external testing before delivery

Facts below were read from each tool's official pages on 2026-12-18. Terms change: reread the tool's page when you run it.

## Preconditions
- The domain belongs to the client and the user confirmed in chat that testing it is authorized. Write it in `docs/SECURITY.md`.
- The fixes from the build are deployed; test the real production (or final staging) URL, not localhost.
- Create `docs/security/evidence/YYYY-MM-DD/` for screenshots and raw output.
- Running a test form on these sites is an action on the user's behalf: do it only after the user authorized that domain for testing in this conversation.

## Tools
| tool | how | target | notes |
|---|---|---|---|
| SSL Labs (ssllabs.com/ssltest) | web page, one host at a time; tick "do not show the results on the boards" | A+ | API v4 needs a one-time registration with an organization email (free-mail addresses refused) and its terms say commercial use needs Qualys's explicit permission. An agency testing client sites may count as commercial: use the web page, or ask the user to request permission. Do not register on their behalf |
| MDN HTTP Observatory (developer.mozilla.org/en-US/observatory) | web page, or v2 API `https://observatory-api.mdn.mozilla.net/api/v2/scan` (no key; v1 was shut down on 2024-10-31) | highest grade, record the numeric score | scans websites, not API endpoints. Check how long results stay public |
| Security Headers (securityheaders.com) | web page; use its hide-results option | A+ | the programmatic API is reported discontinued in 2026 (secondary sources, unconfirmed): use the web page |
| Internet.nl (internet.nl/site) | web test of the domain; run the mail test too if the domain sends email | 100% | a standards-compliance test, not a security test. Batch API and dashboard need registration: ask first. Result pages are linkable |
Also run `scripts/collect-evidence.mjs` for raw headers, redirects, cookies, certificate, security.txt and CAA, SPF and DMARC with timestamps.

## Procedure
1. Run all four plus the script. Save the first-run evidence (before).
2. Fix what is fixable (`headers-and-tls.md`, `controls.md`), redeploy, rerun. Keep before and after.
3. Record for each tool: domain, UTC date and time, grade or score exactly as shown, result link if any, screenshot path.
4. A tool that could not be run (blocked, rate-limited, registration or permission needed) is written as "not run" with the reason. Never estimate a grade.

## When a grade is below target
Aim for the highest grade that is technically viable without breaking the site. For each gap write cause, fix tried, and the decision.
| cause | allowed fix | do not |
|---|---|---|
| inline scripts or styles | nonces or hashes, move code to files | add `unsafe-inline` just to make a widget work without noting the cost |
| third-party widget needs a loose policy | allow its exact origins, isolate it in an iframe, or replace it | drop the booking or payment integration |
| HSTS preload | only with the owner's yes and all subdomains on HTTPS | preload by default |
| host controls TLS, DNSSEC, IPv6, DANE or RPKI | ask the host, move DNS to a capable provider (cost: ask) | claim the test passes |
| old clients need old TLS | decide with the owner | keep TLS 1.0 or 1.1 |
Accepted gaps go in the report's limitations.
