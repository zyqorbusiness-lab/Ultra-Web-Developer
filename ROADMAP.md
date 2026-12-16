# ROADMAP

What is done, what is next, and what is waiting on the owner. No dates are promised; the order below is the current house priority order. Status words: done, next, waiting (needs the owner's yes), not planned.

## Done (`npm test` locally; GitHub CI read on 9 Dec 2026: every run from 6fcb40e to 3abe178 completed success, last run https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/actions/runs/48216495464. Audit range 3abe178..03c8f27 read on 10 Dec 2026: every commit has a completed run except the history-compaction snapshot 0b585a2, which has none; four runs went red - 24ab319, 41e2978, c5729cd, d9c2456 - and the tree was green again by the next push or the one after (5f7efe5, ffb2822, 59743e0); HEAD 03c8f27 success)
- Court purge: weak, dated and portfolio-derived items deleted; verdicts in `docs/court/`.
- Enforcement: read receipts and ship gate (`docs/ENFORCEMENT.md`); NORMAL route reads only the gate-checked skills.
- `llms.txt` and `llms-full.txt` with a freshness test; palette dataset and `scripts/palette-search.mjs`.
- `destroy()` rule and test for components; defensive-only security rule and test.
- `tools/skills-add.mjs` local skill copier.
- BUILD-RULES.md; 10 Site of the Day studies, all listed in START-HERE.
- Audit pass over every file, test and rule: root docs, tools/ and all 43 skills reviewed; weak, vague, duplicated, contradicting and unenforced points fixed, each with a test where a rule can be tested. Work record in CHANGELOG.md (A1-A81).
- Impeccable comparison (Apache-2.0): critique rubric, harden check, 11 slop-detector rules adopted with fixtures (rules 27-37) and the finish-checklist items (truth on the page, evidence discipline, reference fidelity classification), all in our own wording with credit entries. Three candidate rules skipped with evidence recorded (italic-serif, shape-assembled-illustration, hero-eyebrow).

## Next
- Split `CHANGELOG.md` per release. It is 278KB today and still growing, which already puts it past the 262145-byte whole-file limit of the GitHub web editor's fill path, so a one-line entry cannot be landed through the browser route at all; one file per release (with an index) keeps every release editable and keeps a diff readable.
- Local skills packaging is done as `tools/skills-add.mjs` (nothing published); a real `npx` install would need an npm publish, which waits for the owner.
- Monthly Sites of the Month report: report only, nothing added automatically.

## Waiting for the owner
- npm publish, real pull requests, promotion: not now; only after CI is on and the audit passes, with a separate yes for each.
- Licence of the Z favicon and the podium image (all rights reserved until decided).

## Not planned
- More than 10 Awwwards studies (house rule: quality only, no 50, 100 or all).
- Offensive security tools or attack plans.
