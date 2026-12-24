# HWS controls ordered by ISO standards (engineering-compliance 1.0.0, read 2026-12-24)

These are HWS's own controls, grouped by ISO standard. HWS read the public ISO pages, not the full texts, and is **not certified**.

- Say: "We work with our own controls that take ISO standards as a reference."
- Never say: "ISO certified", "compliant with ISO 27001", an ISO seal or a compliance percentage. Do not use the ISO logo.

Source of truth: `standards/engineering-compliance/` in the HWS prompt library (local clone `~/Documents/GitHub/hws-prompt-library`, or https://github.com/DecqantsnewME2026/hws-prompt-library). `controls.json` wins over this index; open only the checklists the change needs. If neither is reachable, say so and continue with this skill.

## Profile (risk wins over price)
`APPLICABILITY.md`: Essential, Professional, Signature, Custom Software, plus the AI module (ISO/IEC 42001). Accounts, stored data or payments mean the critical controls apply whatever the plan.

## Security, privacy and continuity controls
| id | what it asks |
|---|---|
| HWS-27001-01..04 | data and owners inventory, least access, recorded risk decisions, periodic review |
| HWS-27002-01..04 | no secrets in code or history, TLS and headers, privileged accounts, logs without secrets or personal data |
| HWS-27034-01..05 | server validation, authorization per request, maintained dependencies, abuse limits, threat model |
| HWS-27701-01..05 | minimum data, consent before measuring, privacy text matches the code, access and deletion requests, retention deletes |
| HWS-27017-01..04 | shared responsibility written, test apart from production, scoped tokens, public configuration reviewed |
| HWS-22301-01..04 | tested restore, recovery objectives, provider failure, domain and account ownership |

Also open 5055 and 25010 (code and product quality), 29119 (testing), 20000-1 (support and outages), 31000 (risk register), 42001 (AI features).

## Depth by change
| change | review |
|---|---|
| text, photo or data | secrets, build, affected page |
| component or style | the above, accessibility, screen sizes |
| form, API, account, payment or personal data | 27001, 27002, 27034, 27701 and integration tests |
| AI feature | the above that apply, plus 42001 |
| first publication or architecture change | the full profile |

## States, severity, exceptions
| state | use |
|---|---|
| PASS | verified, with dated evidence of the reviewed version |
| FAIL | tested and does not meet it |
| PARTIAL | meets part; the evidence says which part is missing |
| NOT TESTED | not verified; never counts as approved |
| N/A | does not apply, with the reason |
| HUMAN REVIEW | needs a person: legal, accounting, commercial or owner |

Critical blocks publication until PASS or a justified N/A. High is fixed before publishing or accepted through an exception. Medium gets a date and an owner. Low goes to continuous improvement. An exception needs reason, mitigation, a person who approves it and an expiry date: an agent may draft it, never approve it.

## Automatic gates
From the project folder:
```
node ~/Documents/GitHub/hws-prompt-library/standards/engineering-compliance/automation/run-gates.mjs
```
Secrets, critical dependency advisories, build, types and tests block; lint, accessibility and performance warn. It installs nothing; `npm audit` sends the package list to the npm registry. A missing script shows NOT TESTED. A clean run still needs the human review of permissions, privacy, texts and design. Evidence and report: `templates/evidence-register.md`, `automation/report.mjs`.

## Where results live
Evidence, findings and risks go in the project's **private** repository (`docs/`). The library is public: never put a project's findings, data or evidence there.
