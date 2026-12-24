---
name: hws-security-standard
description: HWS Soluciones mandatory security protocol for every website, web app and API, from architecture to maintenance. Sets controls by risk tier (HTTPS/TLS, headers and CSP, XSS, CSRF, injection, secrets, auth, forms, APIs, dependencies, databases, DDoS and firewall), authorized pre-delivery testing (SSL Labs, MDN Observatory, Security Headers, Internet.nl), seal rules (TrustedSite, Internet.nl badges), HWS controls ordered by ISO standards (27001, 27002, 27034, 27701, 27017, 22301), OWASP Top 10:2025, automatic quality gates and an evidence-based security report. Use at architecture, before any deploy or delivery, after auth, forms, payments, API or infrastructure changes, and for "seguridad", "pentest", "SSL", "headers", "sellos", "informe de seguridad", "ISO", "OWASP", "cumplimiento", "auditoría".
---

# HWS Security Standard

Security is part of the build, not a final coat. It complements `hws-website-protection` (IP, anti-cloning, cost abuse) and never trades away function, speed, bookings, integrations, SEO or UX: a control that breaks the product gets a tested alternative, and the limit goes in the report. Project docs (`docs/SECURITY.md`) and the user's rules win.

## Rules that never bend
- Test only domains the client owns and has authorized; record who authorized it. Never scan third-party sites.
- Never invent a grade, score, certification, seal, test run or vulnerability. Every number in a report comes from a tool run with a date and saved evidence; what was not run is listed as not run.
- No paid service, account, API registration or seal without the user's explicit yes. Account creation, personal data, tokens and verification clicks are the owner's.
- Never publish a seal before its requirements are met and verified.
- Secrets never in chat, code, client bundles or git. Tokens go through env or the owner's own shell.
- Unverified is NOT TESTED, never PASS. Only a person approves an exception.
- HWS is not ISO certified: never claim certification, compliance, an ISO seal or a percentage (`references/iso-controls.md`).
- Findings and evidence stay in the project's private repository, never in the public library.

## Steps
1. Classify the risk tier (`references/protocol.md`), set the ASVS target and the compliance profile (`references/iso-controls.md`), write them in `docs/SECURITY.md`.
2. Architecture: threat-model first (`security-threat-model`), choose controls (`references/controls.md`, `references/operational-controls.md`).
3. Development: apply the controls; review changes with `differential-review`, `sharp-edges`, `security-best-practices`; forms with `turnstile-spin` when Cloudflare is used.
4. Deployment: headers and TLS (`references/headers-and-tls.md`), Cloudflare setup (`cloudflare`, `wrangler`), then `hws-website-protection`.
5. Before delivery: automatic gates (`run-gates.mjs`, see `references/iso-controls.md`), then authorized external tests and evidence (`references/external-testing.md`, `scripts/collect-evidence.mjs`).
6. Report (`references/report-template.md`); seals only per `references/seals.md`.
7. Maintenance: recheck cadence in `references/protocol.md`.

## Pick the right skill
| need | skill |
|---|---|
| whole-codebase audit (explicit request only) | `security-audit` |
| one diff, PR or change | `differential-review`, `security-audit` diff mode |
| dangerous defaults, footguns | `sharp-edges` |
| language and framework best practices | `security-best-practices` |
| threat model | `security-threat-model` |
| dependency and supply chain | `supply-chain-risk-auditor` |
| CI and GitHub Actions workflows | `agentic-actions-auditor` |
| severity scoring | `cvss-scoring` |
| false positives | `fp-check` |
| form bot protection (Cloudflare) | `turnstile-spin` |
| deep offensive catalog | `cybersecurity-skills` plugin, only for an advanced audit, then disable again |
| agents: `security-tester` (own sites), `reviewer` | |

References: OWASP ASVS 5.0 (CC BY-SA, cited by chapter, not copied) and OWASP Top 10:2025 to order risks. Pre-launch hardening detail: `advanced-security-v3` in the library's `skills/`.
