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
- One reading of a declaration in every rule. `slop-rules.mjs` gained the last-declaration reading for `font-size` in A218 (the last block that declares it wins, a block that declares nothing does not reset it, a later declaration inside an at-rule is judged on its own); the other declaration rules - `text-transform`, `text-align`, `max-width`, `line-height`, `background-clip`, `backdrop-filter`, the equal-tracks rule, `clip-path`, the button/avatar radius rule, the gradient rules, `box-shadow`, the card/alert rule, `transition`, the animation rules, `cursor` - still judge every block, so a page that overrides one of those values still reports a fault it does not have. One commit that extracts the reading into a shared helper, moves every one of those rules onto it, and adds a fixture pair per rule (control fires, override is clean, media-query direction keeps the conservative answer). Land it at the start of a run with the whole gate window, not at the end.
- Keep the at-rule in the selector, instead of inferring it from an `@` in the text between two blocks. The current reading is conservative and documented, but a conditional declaration belongs to its condition: the block reader would carry the at-rule chain on each block, and every rule that reads `sel` would be checked against it. Bigger blast radius than the helper above, so it is its own refactor with its own fixtures, taken after this batch of commits has been through CI and the court, when there is a real baseline to measure it against.
- Split `CHANGELOG.md` per release. It is 278KB today and still growing, which already puts it past the 262145-byte whole-file limit of the GitHub web editor's fill path, so a one-line entry cannot be landed through the browser route at all; one file per release (with an index) keeps every release editable and keeps a diff readable.
- Skills packaging is published on npm as `ultra-web-developer` (owner approved 9 Dec 2026, v2.0.1 live 10 Dec 2026); `tools/skills-add.mjs` is the repo-internal alternative.
- Monthly Sites of the Month report: report only, nothing added automatically.

## Waiting for the owner
- Promotion, any further publish, and PR campaigns: not now; a separate yes for each. (The npm package itself is already published with approval, above.)
- Licence of the Z favicon and the podium image (all rights reserved until decided).

## Not planned
- More than 10 Awwwards studies (house rule: quality only, no 50, 100 or all).
- Offensive security tools or attack plans.
