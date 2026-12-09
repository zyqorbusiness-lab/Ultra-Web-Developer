# Court: skill web-security

Status: proposed-keep (critic round pending)

## DEFENCE
One command (check.mjs) scans a folder or a live URL for secrets, missing headers, unsafe links and deploy leftovers, exits 1 on HIGH. Copy-paste header files for three hosts, a CSP tested for three.js/GSAP/WebGL sites, a honeypot form.

## PROSECUTION
Credits cited "the Zyqor portfolio" (deleted); "three@0.170.0" is a dated version example; "owner" used where the site owner is meant.

## JUDGE
Keep. Wording fixed (credits, version placeholder, "site owner"). Live tests: a folder with a fake Stripe-style key and a generic key assignment gives HIGH 2 and exit 1; after removing the key and adding the vercel.json example, HIGH 0 and exit 0; `--url https://example.com` runs and reports header findings (MEDIUM 3, LOW 4, PASS).

## CHALLENGES
(none yet)

## FINAL RULING
Pending critic round

Critic round closed 9 Dec 2026 (accepted via main, batches A/B/C and C101): FINAL RULING: keep.
