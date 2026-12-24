# Security report: [project and domain]

Prepared by HWS Soluciones for [client]. Report date: [YYYY-MM-DD]. Evidence folder: `docs/security/evidence/[date]/`.
Every value comes from a run recorded in the evidence folder. Anything not run is marked NOT RUN. Mark unknown data [PENDIENTE]; never fill it with an estimate.

## 1. Scope and authorization
Domain(s), environments, risk tier and ASVS target, who authorized the testing and when, what was out of scope.

## 2. Method
Skills and tools used, with versions or dates. Code review scope. External tests run and not run (with reasons).

## 3. Results
| tool | grade or score | date and time (UTC) | link or screenshot | before the fixes |
|---|---|---|---|---|
| SSL Labs | | | | |
| MDN HTTP Observatory | | | | |
| Security Headers | | | | |
| Internet.nl (site) | | | | |
| Internet.nl (mail), if it applies | | | | |
| collect-evidence.mjs | pass/fail per check | | | |

## 4. Findings
| id | title | severity (CVSS v4 vector if scored) | evidence | status: fixed / open / accepted | fix or reason |
|---|---|---|---|---|---|

### Vulnerabilities fixed during the project
What it was, how it was found, the fix, the proof it is closed.

## 5. Controls in place
Short table by area from `controls.md`, with the HWS control ids that apply (`iso-controls.md`). States: PASS, FAIL, PARTIAL, NOT TESTED, N/A or HUMAN REVIEW, each with its evidence or reason.

### OWASP Top 10:2025
| risk | result | evidence |
|---|---|---|

One row each, A01 to A10. A code review is not an independent penetration test: say which one was done.

### Risks and exceptions
| id | risk | impact | likelihood | treatment | owner | date or expiry |
|---|---|---|---|---|---|---|

## 6. Limitations
Targets not reached and why (host, integration, client decision), tests not run, what this report does not prove (including that it is not an ISO certification or audit). A report is a snapshot on its date, not a guarantee.

## 7. Recommendations
Ordered by priority, with benefit and cost; anything with a cost is marked "needs approval".

## 8. Seals
Status per seal: eligible, published, or not requested, with the requirement checked and the date.

## 9. Maintenance plan
What is rechecked and when (`protocol.md`), and who does it.

## Sign-off
HWS Soluciones, [name, role], [date]. Client acknowledgement: [PENDIENTE].
