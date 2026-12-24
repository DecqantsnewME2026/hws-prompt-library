# Controls that are easy to miss (apply when the piece exists)

## Errors and logs
- A server failure must leave a trace: log route and error type. Never the message, query string, body, IP or personal data. The visitor still gets a generic answer.

## Privacy and retention
- List every place personal data ends up: database, emails, subscriber list, client records, admin trash and **backups**. The privacy text has to name them all.
- Each data type has a retention period enforced by code. A deletion that depends on a person is a recorded risk with a reminder.
- Legal wording is HUMAN REVIEW until a lawyer reads it.

## Backups and keys
- A restore is proven end to end, including the tool that loads a backup back. A backup nobody can load is not a backup.
- An encryption key has a second copy off the development computer: losing it makes data and backups unreadable. Separate keys per purpose.

## Admin panels
- Server-side session, strong generated password, one-time TOTP codes, absolute and idle expiry, anti-CSRF token per form, Trusted Types where feasible. Read-only keys cannot write.

## Money and limits
- Recompute price, discounts and eligibility on the server.
- Daily quotas can be exhausted from many networks: add a bot check and keep another contact channel working.

## Domain, mail and uptime
- SPF and DMARC on domains with mail (DKIM with the mail provider), CAA, DNSSEC where the registrar allows it. DNS changes are the owner's click.
- Someone is alerted when the site goes down. Without a monitor, write it as an open risk.
