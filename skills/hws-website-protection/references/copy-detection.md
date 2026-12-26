# Copy and plagiarism detection

Goal: make the original source harder to take, notice copies of a delivered site, and keep evidence. Nothing here changes the published page: no effect on search, speed or accessibility.

## 1. Before every deploy
```
node ~/.claude/skills/hws-website-protection/examples/source-exposure.mjs <build-folder>
```
Any FAIL is fixed before publishing, or the owner accepts it in `docs/SECURITY.md`. It knows a few secret patterns only; it does not replace a secret scanner.

Then run `fingerprint.mjs` (`digital-fingerprints.md`) and fill `phrases` in the private `<slug>.project.json` with 2 or 3 original sentences from the visible copy. Without them the comparison has weaker markers.

## 2. Looking for copies
By hand, at delivery and when the owner asks (recurring monitoring is quoted apart):
- Search each identifying phrase in quotes, in Google and Bing.
- Reverse image search of the site's own photos, never of private or client-confidential images.
- Watch for lookalike domains of the brand.

## 3. Comparing a suspect
1. Save the public page from a normal browser ("Webpage, complete") into its own empty private folder. For apps rendered with JavaScript this is required. Never log in, bypass a block or test the other site.
2. Compare:
```
node ~/.claude/skills/hws-website-protection/examples/copy-check.mjs <our-build> <saved-folder> --record <private>/<slug>.project.json --out <private>/<slug>-copy-report.json
```

| level | meaning | next step |
|---|---|---|
| HIGH | a private marker, or half or more of one page's text matches | save evidence, review by hand, tell the owner |
| MEDIUM | 15 % or more of the text, or an identical image | check whether it is stock, legal or supplier text |
| LOW | little shared text | look at the design by eye; similar layout is not measured |
| NOT TESTED | the saved page has almost no text | save it again from the browser |

3. Continue with "If a copy appears" in `intellectual-property.md`.

## Limits
- A public page can always be copied. Never tell a client otherwise.
- The tool does not see translated or rewritten text, re-encoded images or an imitated design.
- Templates, stock photos, legal texts and supplier descriptions match without plagiarism. The other site may also be the client's own, or the original.
- Saved pages and reports stay in a private folder, never in this public library.

## Obfuscation (opt in)
Off by default. Only for one file with proprietary logic that cannot run on the server, with the owner's approval, measured before and after. Never on HTML, content, structured data or the whole bundle: it adds weight and slows the page.

`qybaihe/bla` (MIT, reviewed in part 2026-12-26 at `ed13a43`, v3.13.1) was considered and not installed. Its documentation states 50 to 210 KB of decoys per hardened JS or HTML file, its installer registers itself in several agents, and it includes optional text aimed at other AI systems, which this standard forbids. The scripts here are HWS code and copy none of it.
