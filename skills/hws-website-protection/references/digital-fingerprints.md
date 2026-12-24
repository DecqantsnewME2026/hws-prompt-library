# Digital fingerprints

Goal: show later that a copy came from this project, and that HWS had it first.

| layer | what | where |
|---|---|---|
| project id | `HWS-<slug>-<8 random hex>`, created once | private record; optional `<meta name="hws:build">` |
| build signature | hash of every published file | private record |
| asset hashes | SHA-256 per file | private manifest |
| identifying phrases | 2 or 3 original, natural sentences or class names unique to the project | visible copy or CSS; listed in the private record |
| copyright metadata | author comment in HTML, CSS, JS; author/copyright in image EXIF where the owner agrees | published files |
| release record | date, git commit or source archive, manifest | private repo, never deployed |

## Run
```
node ~/.claude/skills/hws-website-protection/examples/fingerprint.mjs <build-folder> --project <slug> --records <private-folder> [--stamp]
```
Run it after the final build and before deploying. `--stamp` adds the build meta tag to each HTML file. The script refuses a records folder inside the build folder.

## Rules
- Unique per project; never reuse a phrase or id between clients.
- No hidden text, no keyword tricks, nothing a screen reader would announce as noise.
- No personal data in a fingerprint.
- Keep the source repository private and keep its history: it is stronger evidence than any marker.

## Limits
A copier can strip comments, rename classes and re-encode images (the hash changes). A hash proves a byte-identical file only. A local date is weak evidence: for a dated proof, push the commit to a hosted private repository or register the work (see `intellectual-property.md`).

Legacy: identifiers and meta tags starting with `HH-` / `hh:` in already delivered sites stay valid; keep their records.
