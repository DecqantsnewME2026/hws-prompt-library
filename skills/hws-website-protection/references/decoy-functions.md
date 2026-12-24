# Decoy functions and endpoints

Optional. A route that no page, link, sitemap or real feature ever calls, referenced once as an unused function in the client code. A request to it means someone went through the code.

## Requirements
- Returns the normal 404. No data, no writes to real tables, no outbound calls to the requester.
- Never destructive, never retaliatory, never affects a legitimate visitor: no blocking, no delays, no CAPTCHA.
- Records the minimum (see `canary-tokens.md`) and alerts for **manual** review.
- Lives only on our own authorized infrastructure.

## False positives
Expect scanners, security researchers, browser extensions and link previewers.
- Pick your own specific path (`api/internal/export` here is a public sample), not `/admin` or `/wp-login.php`, which bots try everywhere.
- Never link it, preload it or put it in `sitemap.xml`.
- The unused function must really be unused: never call it from code paths, tests or monitoring on production.
- One log per kind per hour (in `examples/canary.mjs`, per server instance, so a busy site can log more than one).
- Do not run your own scan against it without noting the time.

## Wire it
`functions/api/internal/[[path]].js`:
```js
import { decoy } from "../../_lib/canary.mjs";
export const onRequest = ({ request, env }) => decoy(request, env, "my-project");
```
Check first that no real route lives under that path, and that adding Functions does not change how static files are served.
