# skill: build-spec-and-storyboard

Status: rewrite (executed after C24: merged into one template)

## DEFENCE
The only skill that stops "decide while coding". The ten-section spec, numbers-not-adjectives rule, one-by-one choice table, storyboard-from-real-assets rule and review gate are the working core. Scripts are real and tested 8 Dec 2026: `spec-lint.mjs` prints READY on example/SPEC-halyard-arc.md, on PRE-BUILD-MAP.md and on the filled map; `contact-sheet.py --help` runs. Many docs link PRE-BUILD-MAP (WORKFLOW, quality-gate, three legal templates, research-playbook).

## PROSECUTION
- Section 0 "how the best sequence it" cites Abeto, Bruno Simon, Lusion, Active Theory, basement.studio and an Awwwards juror quote. Its evidence doc was deleted on 6 Dec and the Sources block says so: these are second-hand claims no reader can check. Also names Lusion and Igloo, studios whose teardown cards were cut as not 2026-level. Cut; keep the six write-ins (one-sentence concept, signature moment, cut list, palette sentence, performance budget, one-clock motion) as a single list.
- Sections 9 (Halyard comparison for a fictional lamp, "illustrative verdicts") and the 10 table are examples of the SPEC example, 80 lines of padding; the SPEC example already shows the result. Cut 9, shrink 10 to 5 lines.
- Section 11 blank spec duplicates the PRE-BUILD-MAP template and the headings the lint wants. Keep one: point to the map template.
- example/PRE-BUILD-MAP-example.md (333 lines) fills the same fictional product as SPEC-halyard-arc.md (253 lines); two examples of one lamp. Keep the SPEC example (it is the one the lint and the skill cite), delete the map example.
- Owner quote with timestamp and Hinglish review line, P041 commit hashes: history, not instruction. Keep one line on why (P041 built three times) with the case-study link.
- Tier mentions in the map carry NORMAL/ADVANCED/PREMIUM gates; not touched here (pricing is the user's).
- Time-budget table is guesses, not measured. Mark as rough or cut.
- Unverified: PRE-BUILD-MAP.md 265 lines not fully re-read for duplicates against the spec format; contact-sheet.py not run on frames today; Halyard Arc asset URLs not re-checked.

## JUDGE
Keep and trim. SKILL.md to ~220 lines (cut sections 0, 9, 11, most of 10, time table marked rough or removed, quote and commit hashes, Drive/Sources history). Delete example/PRE-BUILD-MAP-example.md and fix inbound links (grep first). Keep PRE-BUILD-MAP.md template and both scripts untouched; PRE-BUILD-MAP template internals go to the doc-set pass if the critic wants it trimmed.

## CHALLENGES
C24 (critic): merge SKILL section 2 and PRE-BUILD-MAP into one template, keep Button map, cut legal/tier blocks to pointers, check the example, test contact-sheet. UPHELD in full. Executed: PRE-BUILD-MAP.md is now the one spec template, filled in two passes (structure, then tokens), 265 to 226 lines (not ~150: it is mostly tables and the button map); legal checklist and tier gates replaced by pointers; part table added to the hero section. SKILL 407 to 109 lines. Example SPEC: 5 asset URLs HTTP 200; lint READY; palette.mjs on oat/pine/brass: text passes, brass as button fill FAILS 3.42:1 (spec uses brass for graphics only). contact-sheet.py run on 5 Humdinger stills: 1912x1396, 205 KB, viewed. Mistakes table cut to those not in other skills. Map example deleted.

## FINAL RULING
rewrite
