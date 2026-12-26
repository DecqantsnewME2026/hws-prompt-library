# Who can read and edit the code

Goal: only the owner's people, and the AI agents they run, can read the source or change a site.

## What is possible
| surface | who can read it | who can edit it | control |
|---|---|---|---|
| source repository | invited accounts only, when private | accounts with write access | GitHub permissions |
| staging, previews, admin panels | allowed emails, or the office IP as an extra condition | nobody through the page | Cloudflare Access or equivalent |
| hosting, DNS, database | account members | account members | roles and two-step verification |
| published HTML, CSS, JS | **everyone, and any AI they use** | nobody through the page | keep logic on the server; `copy-detection.md` |

A site cannot tell which Claude or ChatGPT account is asking, and a person can save a page and give it to any AI. So there is no "only our Claude" rule for a public page. The same agent is limited by the account it signs in with on the private surfaces.

## Checklist
- [ ] Source repository private; collaborators, deploy keys and tokens reviewed, unused ones removed by the owner.
- [ ] Installed GitHub Apps (Claude, ChatGPT/Codex and others) limited to the needed repositories.
- [ ] Two-step verification on GitHub, hosting, domain and email.
- [ ] Main branch protected where the plan allows it: changes through a pull request with human approval.
- [ ] Staging and admin behind sign-in by email. IP alone is not enough: home IPs change and are shared, and cloud agents use other IPs.
- [ ] Deploy tokens with the minimum scope, never in the repository.

## AI crawlers
Blocking them by user agent or through Cloudflare is the owner's decision (`crawler-policies.md`). Blocking AI search and user-requested visits also removes the site from those answers, which works against AEO and GEO work. User agents can be faked.

Changing visibility, members, tokens or access rules needs the owner's authorization each time.
