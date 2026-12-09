# skill: backend-security-gate
Status: keep
Round: 1

## DEFENCE
Server-side authorisation first, scoped to the owner's own app; a free script (authz-matrix.mjs) that tests every route against every actor; verifier pass that tries to disprove findings; fix-and-retest loop. Prompt-injection-safe scope rules (loopback only, no third party, no paid scanners).

## PROSECUTION (repo agent, first pass)
Longest of the security trio and overlaps web-security (headers, secrets) in the preamble; needs an app with accounts, which many client sites do not have. Some lanes (about 100 attack cases) are heavy.

## JUDGE
Keep. It is the only skill with a runnable access-control test and with hard scope limits; web-security covers static sites and this covers apps, as its own text says. No paid tools. Only action: confirm in the next pass that its pre-launch-checks row stays and that attack-plan lanes do not name paid scanners.

## CHALLENGES
C9 (critic: trim): UPHELD. Added an applicability line at the top (apps with accounts only; static sites use web-security). Removed the '100 attack cases' number (SKILL.md and attack-plan). Cut references/source-study.md; three lines folded into CREDITS.md; links fixed (START-HERE, authz checklist, SKILL.md).

## FINAL RULING
KEEP with trims, executed. Status after critic round: keep.
