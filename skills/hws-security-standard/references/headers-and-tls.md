# Headers and TLS baseline

Apply at the CDN or server level (Cloudflare Transform Rules, `_headers`, framework config). Test every integration before enforcing.

| header or setting | value | notes |
|---|---|---|
| HTTPS | redirect all HTTP, TLS 1.2 minimum, TLS 1.3 on | automatic renewal |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | add `preload` only after every subdomain serves HTTPS and the owner agrees: it is slow to undo. SSL Labs A+ needs a long max-age |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'nonce-...'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'; form-action 'self'` plus listed third parties | start as `Content-Security-Policy-Report-Only`, fix violations, then enforce. Avoid `unsafe-inline` and `unsafe-eval` for scripts: they cost points in Observatory and weaken protection |
| `X-Content-Type-Options` | `nosniff` | |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | stricter if no integration needs referrers |
| `Permissions-Policy` | deny camera, microphone, geolocation and others not used | allow what the site needs (e.g. maps) |
| `X-Frame-Options` | `DENY` or `SAMEORIGIN` | legacy; `frame-ancestors` is the main control |
| `Cross-Origin-Opener-Policy` | `same-origin` | test popups (payments, OAuth) |
| `Cross-Origin-Resource-Policy` | `same-origin` or `same-site` | COEP only if needed: it breaks many embeds |
| Cookies | `Secure; HttpOnly; SameSite=Lax` (or Strict), `__Host-` prefix for sessions | |
| `Cache-Control` | `no-store` for account and form-result pages | |
| Remove | `Server`, `X-Powered-By` detail | |
| `/.well-known/security.txt` | `Contact:`, `Expires:` (RFC 9116) | contact is the client's real address: ask, never invent |
| DNS | DNSSEC on, CAA record, IPv6 where the host supports it, SPF, DKIM, DMARC for domains that send email | if the domain sends email, Internet.nl also tests the mail setup |

Where the platform cannot do something (shared hosting without header control, DANE or RPKI owned by the host), record it as a limitation in the report. Do not weaken the site to chase a grade.
