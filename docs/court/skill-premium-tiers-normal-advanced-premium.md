# Court: skill premium-tiers-normal-advanced-premium

Status: proposed-keep-with-fixes (critic round pending)

## DEFENCE
The three-tier model (house tiers NORMAL, ADVANCED, PREMIUM) is the backbone of how a brief is scoped. tier-check.mjs turns it into a checkable gate: weight, asset inventory, fonts, feature detection, red flags. The scorecard and brief examples are used by other skills.

## PROSECUTION
- CREDITS and the Sources section cited private WhatsApp messages with dates and the owner's name, in a public repo.
- tier-check.mjs comment named a person for the avoid list.
- CREDITS igloo row was a garbled sentence.
- Owner-marked tier prices stay as written (OWNER TO CONFIRM marker kept; pricing is not decided here).

## JUDGE
Keep. Attribution rewritten to "Zyqor Studio house tiers and rules (owner-defined)" with no chat dates. Script comment says "house 30-item avoid list". igloo row fixed. Jury weights row already cites awwwards.com/about-evaluation (checked 8 Dec 2026). Size row 772 KB / 196 KB (three r187) already current.
Live test 8 Dec 2026: `node scripts/tier-check.mjs components/mega-menu` printed inventory, per-tier misses and verdict "BELOW NORMAL" (missing focusVisible, as the script reports); repo root run lists red flags and over-budget lines. The hdri regex covers RGBELoader, HDRLoader and PMREMGenerator.

## CHALLENGES
C149 upheld: Hinglish quote and "owner's own notes" replaced by one plain sentence.
C150 upheld: the absent "private notes" source cut (SKILL and CREDITS); "owner rule(s)", "his rule", the 27 Oct date, the personal glass clause and the dated 2 Oct/27 Oct exception line are now "house rule" wording. Prices and the single OWNER TO CONFIRM marker kept.
Showcase: SKILL Sources now says the only worked example, showcase/humdinger, is ADVANCED tier and the repo has no PREMIUM example.
Test: tests/skill-text-hygiene.test.mjs scans every SKILL.md and CREDITS.md for private-notes, dated WhatsApp, Hinglish markers; skills not yet judged sit in a PENDING list that must shrink (a second test fails if a listed skill is already clean).

## FINAL RULING
Pending critic round.

C151 upheld: the earlier clean verdicts on 7 skills missed markers. Fixed: private-notes lines in 6 SKILL/CREDITS files, a Hinglish checklist quote in imagery-assets-licensing and layout-grid-spacing, dated chat credits in imagery-assets-licensing and motion-and-scroll-storytelling, a chat quote in reference-frame-breakdown. Test now also scans README.md and examples/, adds whole-word Hinglish markers, Sujon-with-date chat credits and DESIGN-LIBRARY-INDEX/BACKLOG pointers; PENDING shrank to 5.

ROUND 2 (9 Dec 2026, purge-queue re-read of the full SKILL):

DEFENCE: the C149-C151 attribution fixes all hold; the measured table is internally consistent (GSAP trio 29+18+6=53 KB; the NORMAL stack sums to 286 KB as claimed); tier prices and the OWNER TO CONFIRM marker untouched per the standing rule.
PROSECUTION:
- R2-P1: unit conflict, the checker against its own skill. tier-check.mjs line 52 gated at 1024*1024 bytes per "MB" while section 2.5 of the same file declares 1 KB = 1000 bytes. The checker was 4.8% looser than the text it enforces (a 1.57 MB NORMAL site passed a 1.5 MB budget).
- R2-P2: withdrawn during the round. The prosecution first read the "~53 KB" JS trio as contradicting a 52 KB measured sum; the measured table is 29+18+6 = 53 KB and the prose was correct. Recorded so the correction is auditable.
- R2-P3: "1-1.5 MB" as the NORMAL own-file budget in two places, where the enforced budget is one number.
JUDGE: keep stands. Executed in this round: tier-check.mjs now uses the decimal megabyte with a comment pinning the house convention; both range wordings read "<= 1.5 MB"; tests/budget-table.test.mjs extended to pin the Total rows of both SKILL.md files against both checkers. No fixture sat in the 1.50-1.57 MB gap: the full suite including ship-gate and tier fixtures is green after the tightening.
FINAL RULING: keep with C149-C151 applied; round-2 fixes pending the critic round.

Critic round closed 9 Dec 2026 (accepted via main, batches A/B/C and C101): FINAL RULING: keep.

Owner decision (9 Dec 2026, via main): shown both glass wordings, he said to pick the better one. Picked the liquid-glass-ui advice: glass on chrome and controls only, never on reading text; the "glass on every screen" line is dropped from SKILL.md and CREDITS.md, and the OWNER TO CONFIRM marker is retired. The hygiene test now pins the resolved wording. Tier prices stay untouched with their OWNER TO CONFIRM markers - he said 9 Dec 2026 they are NOT final and change per client requirements.
