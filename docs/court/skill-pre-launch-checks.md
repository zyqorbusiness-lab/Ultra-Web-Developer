# Court: skill pre-launch-checks

## DEFENCE
Last gate before deploy, defensive-only, with a per-check report line. Commands (gitleaks, lighthouse, autocannon) were checked against READMEs on 8 Dec 2026; budget-check and tier-check run fine.

## PROSECUTION
Sourced from four reels. Legal section carried unverified penalty figures, dates and a court case. Gate has never run on a real app. Checks 4 and 5 (npx skills add of third-party skills) untested here.

## JUDGE
Keep. Legal figures cut (unverifiable), actions kept. Status line "gate has not been run on a real app" stays, so nobody claims a pass. Lighthouse and autocannon commands not re-run in this pass.

## CHALLENGES
- C57 upheld: gate rows 4 and 5 (third-party npx skills, never run, licence unrecorded) cut; gate stays defensive-only.
- C58 upheld: section 6 structure pass cut (reel-diagram reading, generic).
- C59 upheld: Lighthouse now on preview then production; reel numbers dropped, pass line points to performance skill. Ran lighthouse 13.7.0 once on a local demo: perf 99, LCP 2.1 s, CLS 0. Ran autocannon on python http.server: 42 timeouts (dev server limit), so labelled, not a pass; production-like build not run.
- C60 upheld: section 2 is now a curl loop plus git ls-files grep (run, all 404, no tracked files); dorks moved to a post-launch note.
- C61 upheld: DPDP and GDPR font rows labelled unverified; no Act text or ruling read.


## FINAL RULING
proposed-keep, trimmed (C57-C61)

ROUND 2 (9 Dec 2026, purge-queue re-read of the full SKILL):

DEFENCE: honest labelling stands (unverified flags on the California and CAN-SPAM rows, "gate has not been run on a real app" status line); the C57-C61 trims are all in place; harden-check.mjs has a test and covers long-text, form-error, async-state, RTL and fixed-width gaps no other checker covers.
PROSECUTION:
- R2-P1: docs/harden.md undercounted machine coverage. It claimed 4 machine-checked [lint] items, but harden-check.mjs mechanically covers item 9 (long unbreakable strings, the long-text FAIL) and item 28 (logical properties, the rtl WARN). The intro named only finish-check.mjs.
- R2-P2: the DPDP section numbers and GDPR docket were read 8 Dec 2026 per the file; not re-read in this round. Resolved in this round, see below.
JUDGE: keep stands. Executed in this round: harden.md items 9 and 28 now carry their [lint] markers, the intro names both checkers, and the stated count is 16 items, 6 machine-checked (4 finish-check, 2 harden-check), 10 person-read; the docs-count test recomputes from the markers so claim and markers cannot drift. R2-P2 resolved in this round, see below.
FINAL RULING: proposed-keep, trimmed (C57-C61); round-2 fixes pending the critic round.

Open critic point (9 Dec 2026, resolved): the critic asked that the DPDP section numbers and GDPR docket be checked against a live source or removed. Checked, both stand: DPDP sections 2(f), 9(1), 9(3), 9(4) match the e-Gazette Act text (https://egazette.gov.in/WriteReadData/2023/248045.pdf); the fonts ruling page is LG Muenchen I, Endurteil v. 20.01.2022, 3 O 17493/20, matching the SKILL row. SKILL.md source notes now carry the 9 Dec re-check.

Critic round closed 9 Dec 2026 (accepted via main, batches A/B/C and C101): FINAL RULING: keep.
