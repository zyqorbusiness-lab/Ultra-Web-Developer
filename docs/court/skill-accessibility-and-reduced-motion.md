# skill: accessibility-and-reduced-motion

Status: rewrite (executed after C22)

## DEFENCE
Every premium site must ship accessible; WCAG 2.2 AA numbers, widget table, reduced-motion table and forced-colours block are the content agents get wrong most. It has a working script: tested 8 Dec, `node scripts/a11y-check.mjs examples` gave VERDICT: PASS (0 FAIL, 1 warn) at 1440, 390 and reduced motion; the same script flagged a page with no lang/main/h1 correctly when pointed at a bare file URL. Success criteria cited (1.4.3, 1.4.10, 1.4.11, 1.4.12, 2.2.2, 2.3.1, 2.4.7, 2.4.11, 2.5.7, 2.5.8) are real WCAG 2.2 criteria. Nothing dated about the topic itself.

## PROSECUTION
- Section 0 "Desktop first / Phone parity" is the boilerplate C18 targets; the a11y-specific lines (keyboard equivalent, 200% zoom, VoiceOver order) are worth keeping, the rest is repeated.
- 11b is a 30 Oct audit of an old portfolio build with "fix not yet applied": a stale work log, not a rule. Delete (its one lesson, muted text and accent-on-paper fail at 2.9 to 3.3:1, is already in section 3 and colour-systems).
- Opening and Sources lean on "his Drive" and Drive point ids (A1-A5, C4) the reader cannot open.
- Tiers table carries NORMAL/ADVANCED/PREMIUM prices; pricing is not decided here. Keep tier names only.
- Section 14 duplicates the intro on files.
- "No AI wording in alt" line: keep as plain alt-text rule without the owner attribution.
- Unverified: 2.3.3 is AAA (stated), TalkBack and VoiceOver steps not re-checked on devices; axe-core line is optional and untested here.

## JUDGE
Keep the skill. Rewrite: drop 11b, Drive citations and ids, price column, section 14 table; cut section 0 to the a11y-specific lines now (the generic Desktop-first block goes in the C18 pass). Keep the script and example unchanged. Re-verify WCAG criterion names on w3.org/TR/WCAG22 when editing and cite the URL.

## CHALLENGES
C22 (critic): trim deeper, add WCAG 2.2 items, cite w3.org, cut section 12 and tiers, test on a real page, drop axe-core, add honest device line. UPHELD in full. Executed: 278 to 209 lines (target 175 missed: the three new table rows, forms line and testing notes added ~12; the rest are code blocks and tables I kept). w3.org page fetched 8 Dec: 3.2.6 (A), 3.3.7 (A), 3.3.8 (AA), 2.4.11/2.5.7/2.5.8 (AA) confirmed. a11y-check on showcase/humdinger: PASS, desktop 0 warn, phone 9 target warnings (36x36 Slower/Faster, 26 px contact links). Tiers table deleted, axe-core line deleted, device-pass line added.

## FINAL RULING
rewrite
