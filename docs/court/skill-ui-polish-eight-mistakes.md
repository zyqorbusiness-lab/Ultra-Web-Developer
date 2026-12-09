# skill: ui-polish-eight-mistakes
Status: cut
Round: 1

## DEFENCE
The most reusable numbers in the repo for a design system: one primary and one secondary button, one or two card styles, contrast check on every text colour, a 7-style type scale, 16 to 18 px body, 45 to 75 characters per line, line-height 1.5, one image grade, follow the whole brand guideline. The pre-ship audit is a real checklist and the route in the playbook depends on it.

## PROSECUTION (repo agent, first pass)
About a third is source narration (video IDs, caption disputes, a quoted conversion statistic it says not to use). The 60-30-10 section is the generic rule that colour-systems replaces with a stricter 3-colour system with jobs; the two disagree on ratios. The pricing-card and "learn more banner" bullets are small and off topic. The F-pattern line is one creator's opinion.

## JUDGE
Rewrite, not cut: keep the eight-fix table, sizing numbers and the pre-ship audit (about 45 lines). Drop video IDs, caption disputes, the quoted statistic, the pricing and banner bullets. Replace the 60-30-10 section with a one-line pointer to colour-systems so there is one colour rule, not two.

## CHALLENGES
C5 (critic: cut with ports instead of rewrite): UPHELD. REVISED my JUDGE. Body measure, 16px body and contrast already live in typography-premium and accessibility-and-reduced-motion; the "seven styles, never deviate" scale and "line height at least 1.5-1.6" contradict typography-premium's fluid clamp() scale and size-based leading; a rewrite that drops them leaves about 15 lines, not a skill. The three unique lines are ported to anti-ui-slop-uizze ("Consistency checks"): one primary and one secondary button plus 1-2 card styles; follow the whole brand guideline; squint test. All cut-references fixed (playbook SKILL.md and route.mjs now point type to typography-premium, palette to colour-systems; landing-page-structure, designer-rules source-log, skills/README, START-HERE).

## FINAL RULING
CUT, executed in the court batch-2 commit. Skill count 55 to 52. Status after critic round: cut.
