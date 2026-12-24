# Controls checklist (adapt to the tier; ASVS 5.0 chapter in brackets)

| area | requirement | ASVS |
|---|---|---|
| HTTPS / TLS | HTTPS only, HTTP redirects to HTTPS, TLS 1.2 minimum with 1.3 on, valid certificate with auto-renewal, no mixed content | V12 |
| Headers, CSP | `headers-and-tls.md`; CSP starts in Report-Only, then enforced | V3, V13 |
| XSS | contextual output encoding, framework auto-escaping, no `innerHTML` with user data, sanitize rich text with a maintained sanitizer, Trusted Types where feasible | V1, V3 |
| Injection (SQL, command, template) | parameterized queries or ORM, no string-built queries, no shell calls with user input, allow-list inputs | V1, V2 |
| CSRF | cookies `SameSite` Lax or Strict plus anti-CSRF token or Origin check on state-changing requests; no state change on GET | V3, V7 |
| Secrets | env vars or platform secrets, never in repo or client; publishable keys only where designed (Supabase anon with RLS, Stripe publishable); rotation plan; secret scanning | V13, V11 |
| Authentication | managed provider when possible; hashed passwords (Argon2id or bcrypt) if custom; MFA for admins; rate limit and lockout; generic error messages; secure reset flow | V6 |
| Sessions | `Secure`, `HttpOnly`, `SameSite`, `__Host-` prefix, rotation on login, logout invalidates | V7 |
| Authorization | server-side on every request, object-level checks (no IDOR), deny by default, admin separated | V8 |
| Forms | server validation, bot protection (Turnstile or equivalent, honeypot), rate limit, size limits, no sensitive data in URLs, header-injection safe email, consent where required, generic errors | V2, V4 |
| APIs | authN and authZ per endpoint, schema validation, CORS allow-list (no `*` with credentials), rate limits, no verbose errors, idempotency for orders and payments | V4 |
| File upload | type and size allow-list, store outside web root, rename, scan if feasible | V5 |
| Dependencies | lockfile, audit and advisory check, pin versions, remove unused, review new ones (`supply-chain-risk-auditor`), CI workflows (`agentic-actions-auditor`) | V15 |
| Database | least-privilege roles, RLS on (Supabase), no public DB port, encrypted connections, backups tested | V14, V13 |
| Firewall, DDoS | Cloudflare proxy, managed WAF rules, rate-limit rules on login and forms, bot protection, origin locked to the CDN; any paid plan needs the user's yes | V13 |
| Logging, errors | no stack traces to users, security events logged without personal data, alerts | V16 |
| Data protection | collect the minimum, encrypt sensitive data, retention rule, privacy policy that matches reality | V14 |
| Crypto | platform crypto only, no custom algorithms, no weak hashes for secrets | V11 |

## Security without hurting the experience
- Bot checks: prefer invisible or managed Turnstile modes; never block a keyboard or screen-reader user.
- CSP: use nonces or hashes for the site's own scripts and styles; list each third party (maps, booking widgets, analytics after consent, WhatsApp) explicitly; test every integration in a browser before enforcing.
- Rate limits must not lock out legitimate users on shared IPs; return clear messages.
- Never disable right-click, dev tools or text selection (agency rule); those are not security controls.
- Errors say what the user can do next without revealing internals.
