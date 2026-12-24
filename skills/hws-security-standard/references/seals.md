# Verifiable seals (researched 2026-12-18)

Rule: publish a seal only when its requirements are met and verified, for the exact domain, and the user approved it. Remove it if the requirement stops being true. Never copy another company's logo or imitate a seal.

## Internet.nl 100% badges
- Source: en.internet.nl/faqs/badges.
- A domain that scores 100% is listed in the Hall of Fame and may use the matching 100% badge while it keeps that score.
- The badge may only be used on the website whose domain is the one that scored; not on another domain.
- Save the badge file and serve it from our own server (no request to internet.nl on every visit) and link it to https://internet.nl/.
- A 100% score means standards compliance, not "unhackable": the wording on the site must not say more.
- Cost: free. Action: after the final run reaches 100%, ask the user before adding the badge; recheck it in every maintenance round.

## TrustedSite
- Source: support.trustedsite.com (plans pages).
- Free plan: the Certified Secure and Verified Business certifications and a floating trustmark that shows until the site reaches 500 visits in a month. Certifications and the trustmark appear only after the minimum requirements are met. Pro adds more certifications and trustmarks and is priced by monthly visits, with a fee per extra 1,000 visits. One marketplace listing showed $39 a month for Pro; that is not an official price, so confirm it on TrustedSite's own plans page before quoting.
- Needs an account created by the client or the user, TrustedSite's own checks, and any paid tier needs the user's written yes.
- It loads third-party script: before proposing it, check CSP, consent and cookies, performance (Core Web Vitals) and whether it fits a premium design. I did not verify what exactly its scan checks or how it displays: read the current requirements on the site before promising anything.
- Default advice: optional, useful for stores and forms that take personal data; not needed for a brochure site.

## Not seals
SSL Labs, Observatory and Security Headers grades are test results. Mention them only as dated text with the grade and the link, never as a badge that implies certification.
