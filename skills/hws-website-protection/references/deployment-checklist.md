# Pre-deploy checklist

Report each line: done, not applicable, or pending the owner's decision. Show the evidence.

## Source hygiene (always)
- [ ] No real key, token or `.env` in the published folder. Search it; use `gitleaks` only if already installed or the owner approves installing it (MIT).
- [ ] No source maps in production unless the owner wants them: no `*.map` files, no `sourceMappingURL`.
- [ ] `examples/source-exposure.mjs <build-folder>` reports PASS (`copy-detection.md`).
- [ ] HTML, CSS, JS minified; editable source stays in the private repository.
- [ ] Proprietary logic and secrets run server-side where practical.
- [ ] Source repository private where appropriate; history preserved.
- [ ] Right-click, developer tools, selection and shortcuts work normally.

- [ ] Automatic gates run (`hws-security-standard/references/iso-controls.md`): no blocking result.
- [ ] Public URLs opened without a session: storage, panels and previews expose nothing extra.
- [ ] Privacy text matches what the code stores, including logs and backups.

## Protections (as approved for this project)
- [ ] Fingerprint run on the final build; record stored outside the deploy.
- [ ] Copyright notice names the agreed owner.
- [ ] AI usage policy on the legal page.
- [ ] `robots.txt` matches the owner's crawler choice; previews stay not indexable.
- [ ] Canary or decoy: tests pass, alert destination configured, privacy policy covers the logging.

## Nothing broke
- [ ] Public pages return 200, search bots are not blocked, sitemap intact.
- [ ] No new layout shift, request or accessibility problem from the protections.

Reference reading for general hardening: OWASP Cheat Sheet Series (CC BY-SA 4.0), through `security-tester`.
