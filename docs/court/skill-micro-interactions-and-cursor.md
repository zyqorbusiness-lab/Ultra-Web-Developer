---
type: court-verdict
status: keep
---
# micro-interactions-and-cursor

## DEFENCE
State matrix for every control, magnetic button, lerp cursor with labels, press feedback, odometer, a11y rules, reference implementation, working example.

## PROSECUTION
397 lines; diary quotes; award-site list in Sources; 'Desktop first' boilerplate.

## JUDGE
Keep. Diary attributions replaced by 'the owner's brief', section 0 renamed 'Pointer devices first'. Ran examples/index.html at 1440 and 390 px: no horizontal scroll, 0 page errors, 0 failed requests. Unverified: pointer effects (magnet, cursor) not exercised by script; component pointers to page-transition and sticky-story await the components court.

## CHALLENGES
C46 (critic): UPHELD. Section 16's table merged into section 2 (added a reduced-motion column plus the four honesty rules); section 16 now only holds the search-expand and cursor-label patterns. Scripted one test: scripts/magnetic-check.mjs, Playwright on examples/index.html: .mag transform changes with a fine pointer (translate 15.4px, -2.6px) and is unchanged under reduced motion; PASS, exit 0. Verdict NOT locked: it points at ../../components/ (magnetic-button, search-expand), whose court is pending; revisit then.

## FINAL RULING
proposed-keep
