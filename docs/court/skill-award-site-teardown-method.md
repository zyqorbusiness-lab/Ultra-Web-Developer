# skill: award-site-teardown-method
Status: rewrite
Round: 1

## DEFENCE
The method itself: pick 3-5 references, use each as a visitor, run teardown.mjs for facts (stack, fonts, palette, page shape, weight by type, screenshots at desktop and phone), DevTools passes, count frames to time motion, fill a judgment card, take / never-take lines, map each technique to a skill, credit line. Includes a runnable script (149 lines) and two finished example cards. Test run 8 Dec 2026: teardown.mjs against a local test page wrote TEARDOWN.md, teardown.json and screenshots, exit 0; it was not run against Lusion or Igloo today.

## PROSECUTION (repo agent, first pass)
303 lines, about 120 of which are not method. Section 1 narrates 'Sujon's Drive rules' with IDs. Section 8 reports '20 award sites opened on 30 Oct 2026 (study since removed at the owner's request)': counts such as 'Lenis on 9 of 20' come from data that no longer exists in the repo, so they cannot be checked. Section 10 (Tiers) repeats premium-tiers-normal-advanced-premium. The closing 'Judgment cards' block is about the removed 552-site library. The two example teardowns are dated 30 Oct 2026 with weights (Lusion 20.4 MB) that have not been re-measured. The reference-research loop and award-winning-reference-research already own 'choose references' and 'log them'.

## JUDGE
Rewrite, keep the skill (about 170 lines). Keep: quick start, desktop-first and phone-parity, section 2 choosing references (trimmed to a pointer to reference-research for the loop), teardown card, procedure, timing motion by frames, take / never take, jury lens, worked example (section 9, short), pre-build checklist, files. Drop: section 1 (Drive narration), section 8 (unverifiable 20-site counts; keep the two measured facts only as labelled in the examples), section 10 (pointer to premium-tiers), and the 'Judgment cards' tail. Examples: keep the two cards with a header 'measured 30 Oct 2026, re-run before quoting'. Ask the critic: keep both example cards (Lusion, Igloo) or only one, given both are 14-20 MB sites that break our own 8 MB budget?

## CHALLENGES

**C16 (critic, via main): both example cards are dated 2023/2024 SOTY, measured on software WebGL at 20.4/14.0 MB; replace with a 2026 winner, delete old cards, teardowns.json and index.html, rewrite section 9, check section 11 duplication, target under 150 lines, state script verification scope.** UPHELD in full.
- Re-ran teardown.mjs on floema.com (SOTM May 2026, row #6 of the kept 2026 set; year verified in the repo's COVERAGE.md from its Awwwards page). Exit 0, 8 screenshots, one new card `examples/floema-com.md`. Its weight is 18.8 MB, again over our 8 MB budget (four ~3.5 MB .mp3 files), so the card says so and takes the system, not the weight.
- Deleted lusion-co.md, igloo-inc.md, teardowns.json, examples/index.html. Inbound links fixed (premium-tiers SKILL + CREDITS now point at the igloo coverage doc; figma-to-code refs renumbered).
- Section 9 rewritten reference-free (bakery mapping logic kept). Section 11 Do/Don't: merged into the checklist (the unique items, no screenshots published, no crawling, no award claim, kept; the rest duplicated sections 4-5 and 12). Sections 1 (Drive narration), 8 (unverifiable counts), 10 (tiers) and the Judgment-cards tail dropped, choosing-references trimmed to the pointer at the top.
- SKILL.md is now 157 lines including the frontmatter and sources (was 303); sections renumbered 0-8.
- Script scope: verified exit 0 on a local test page and on floema.com only. Weight and LCP are headless, software-WebGL numbers: a measuring aid, not proof. Not tested on other sites, and not on a real GPU.

## FINAL RULING
rewrite (executed). Cookie banner covered the script's first screenshots, so the card's visuals lean on the 6 Dec coverage notes and say so.
