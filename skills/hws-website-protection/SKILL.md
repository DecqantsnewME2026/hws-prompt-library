---
name: hws-website-protection
description: HWS Soluciones standard for protecting a website against unauthorized cloning and reuse (digital fingerprints, canary identifiers, decoy endpoints, AI-crawler policy, IP notice, source hygiene). Use before deploying any HWS Soluciones website, or when the user asks to protect a site from copying, AI cloning or scraping, or suspects that a site was copied or plagiarized.
---

# HWS website protection

Security controls, ISO-ordered HWS controls, authorized external tests and the security report live in `hws-security-standard`. This skill covers IP protection and abuse and cost limits. Record each measure with its states (PASS, FAIL, PARTIAL, NOT TESTED, N/A, HUMAN REVIEW); related controls: HWS-27034-04 (abuse limits) and HWS-27017-04 (public configuration).

Every site HWS Soluciones builds is an HWS project. Who owns the IP depends on the client agreement.

**Nothing here stops copying.** A public page can be viewed, saved, imitated and fed to an AI. These measures leave evidence, state the terms, ask well-behaved crawlers to stay out and detect some misuse.

## Before every deploy
1. Read `references/deployment-checklist.md` and report each line as done, not applicable or pending owner decision.
2. Build only what the owner approved for this project. Record the choice in `docs/SECURITY.md`.
3. Load another reference only for a measure being built.

| measure | reference | default |
|---|---|---|
| fingerprints and private release record | `references/digital-fingerprints.md` | offer on every project |
| source hygiene (secrets, maps, minify) | `references/deployment-checklist.md` | always |
| source exposure check, copy and plagiarism comparison | `references/copy-detection.md` | exposure check always; comparison when a copy is suspected |
| who can read and edit the code (accounts, staging, AI agents) | `references/access-control.md` | review on every project; changes need the owner |
| IP notice and ownership | `references/intellectual-property.md` | offer on every project |
| AI usage policy | `references/anti-ai-cloning.md` | offer on every project |
| crawler restrictions | `references/crawler-policies.md` | owner decides |
| canary identifier | `references/canary-tokens.md` | opt in, needs a server |
| decoy endpoint | `references/decoy-functions.md` | opt in, needs a server |

## Never
- Disable right-click, developer tools, text selection or keyboard shortcuts.
- Put a real credential in a decoy, or let a decoy grant anything.
- Publish a project's real canary value or prefix, decoy path, identifying phrases or release records. This skill and its examples are public: each project picks its own.
- Run destructive or retaliatory code, or act against someone else's site.
- Add hidden text or prompt injections aimed at other AI systems.
- Treat a match or an alert as proof. It starts a manual investigation, not an accusation.
- Trade away search indexing, performance or accessibility unless the owner asks.
- Add paid services or dependencies without authorization.

Existing security work stays with `security-tester`, `security-advanced-test` and `launch-gate`. This skill adds only anti-cloning measures.
