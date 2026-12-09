# ROADMAP

What is done, what is next, and what is waiting on the owner. No dates are promised; the order below is the current house priority order. Status words: done, next, waiting (needs the owner's yes), not planned.

## Done (`npm test` locally; GitHub CI read on 9 Dec 2026: every run from 6fcb40e to 3abe178 completed success, last run https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/actions/runs/48216495464)
- Court purge: weak, dated and portfolio-derived items deleted; verdicts in `docs/court/`.
- Enforcement: read receipts and ship gate (`docs/ENFORCEMENT.md`); NORMAL route reads only the gate-checked skills.
- `llms.txt` and `llms-full.txt` with a freshness test; palette dataset and `scripts/palette-search.mjs`.
- `destroy()` rule and test for components; defensive-only security rule and test.
- `tools/skills-add.mjs` local skill copier.
- BUILD-RULES.md; 10 Site of the Day studies, all listed in START-HERE.

## Next
- Audit pass over every file, test and rule: weak, vague, duplicated, contradicting or unenforced points fixed, with a test where a rule can be tested.
- Local skills packaging is done as `tools/skills-add.mjs` (nothing published); a real `npx` install would need an npm publish, which waits for the owner.
- Compare with the public Impeccable project (Apache 2.0): critique rubric (done), harden check (done), finish checklists, more slop-detector rules and fixtures, with our own wording and a credit entry.
- Monthly Sites of the Month report: report only, nothing added automatically.

## Waiting for the owner
- npm publish, real pull requests, promotion: not now; only after CI is on and the audit passes, with a separate yes for each.
- Licence of the Z favicon and the podium image (all rights reserved until decided).

## Not planned
- More than 10 Awwwards studies (house rule: quality only, no 50, 100 or all).
- Offensive security tools or attack plans.
