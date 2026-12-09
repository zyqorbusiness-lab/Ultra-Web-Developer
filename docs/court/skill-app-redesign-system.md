# skill: app-redesign-system
Status: proposed-rewrite
Round: 1

## DEFENCE
A clear hierarchy-first method for app screens: 10 rules, spacing and type numbers, an 8-step procedure, anti-patterns and a checklist. The 'one primary action, rank every element, design every state' logic is sound and is the only app-UI guidance in the repo. It is wired into premium-website-playbook's route (structure step) and START-HERE.

## PROSECUTION (repo agent, first pass)
184 lines plus 3 reference files (129 lines) on the same topic. The references are notes on another designer's reels and carousel posts (eight reels, eight carousels, an outro-card description, social-search summaries that the skill itself says were 'second-hand; profile not directly read'): third-party creator content with weak provenance, not method. The 18-pattern table is one line per pattern pointing at components that mostly do not apply to app screens (the skill itself lists seven marketing components that must stay out). Two more files in docs/taste-profile (app-ui-patterns.md 512 lines, mahsa-app-patterns.md) repeat the same patterns. Several rules (R5 one accent, R8 targets, R9 states, R10 colour-only) duplicate colour-systems, accessibility and anti-ui-slop S16/S18; the numbers in section 2 are Material/iOS defaults, not tested here. The owner's work is sites, thumbnails and reels; app screens are an occasional client ask. No example or script, so nothing in it has been exercised.

## JUDGE
Rewrite to about 100 lines and keep (it is the only place the hierarchy method lives; app screens do come from clients). Keep: the one-job/one-primary-action principle, rules R1-R4, R6, R7 (the ones not elsewhere), spacing and type numbers, procedure, anti-patterns, checklist. Cut: all three references/ files (third-party reel and carousel notes), the 18-pattern table (replace with 6 core patterns in a one-line list and a pointer), duplicates of colour-systems and accessibility rules, the 'taste reference is @uidesignmahsa' narration. Flag docs/taste-profile/app-ui-patterns.md and mahsa-app-patterns.md for the doc-set court as duplicates. Fix premium-website-playbook, START-HERE, skills/README, reel-site-inventory if they cite the references. Count stays 47.

## CHALLENGES
(none yet)

## FINAL RULING
(pending the critic round)

## CHALLENGES

C21 (critic): rewrite is half a decision; fold or prove it earns a slot. UPHELD. Ultra builds websites, no owner project has needed an app screen, the numbers were untested Material/iOS defaults that predate iOS 26, and the "18 patterns" had no components behind most of them.

## FINAL RULING: cut

Rules R1-R4, R6, R7, procedure and red flags folded into anti-ui-slop section 5a (about 20 lines). Spacing and type numbers deleted (take from current HIG and Material 3 on the day). Pattern table, references/ (3 files), README, CREDITS deleted. Also cut docs/taste-profile/mahsa-app-patterns.md and app-ui-patterns.md (second-hand social-search summaries). Route entry `structure` now points to landing-page-structure, `layout` to layout-grid-spacing. Skills 47 to 46.
