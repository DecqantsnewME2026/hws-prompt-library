# Canary identifiers

Optional, supplementary. A harmless string that looks like an internal identifier is left in the published code. If someone presents it to **our own** server, we learn that somebody read the code and tried to use it.

## Requirements
- Never a real credential; grants nothing; answers exactly like a wrong path.
- Its own format, with a prefix chosen per project (`<prefix>_<project>_<random>`). The `hhc_` values in `examples/` are public samples: do not reuse them. Do not imitate Stripe, AWS, Google or any vendor's key format: it triggers their secret scanners and misleads.
- One per project, listed in the private record.
- Checked only by infrastructure HWS owns or is authorized to run. A copy running elsewhere that never calls us produces no alert.
- Log the minimum: project, kind, path, method, time. No IP, user agent or body by default. If the owner wants more, update the privacy policy first (`docs/LEGAL.md`).

## Build
`examples/canary.mjs` (Cloudflare Pages / Workers style, tested with Node). Token value goes in the `CANARY_TOKEN` environment variable; the same value is planted in the client code. Without a `CANARY_LOG` KV binding the event only reaches the live logs, which are not kept. **Alert delivery (email, chat) is not included**: configure it per project.

## Alternative
[Canarytokens](https://github.com/thinkst/canarytokens) by Thinkst offers hosted and self-hosted tokens (license: check the repository; GitHub reports no standard SPDX). A hosted token sends the trigger data to a third party, so ask the owner first. Do not self-host it for one site.

For the underlying technique: skill `cybersecurity-skills:deploying-honeytokens-and-canarytokens`.
