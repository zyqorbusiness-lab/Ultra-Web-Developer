---
type: court-verdict
status: proposed-keep
---
# motion-and-scroll-storytelling

## DEFENCE
Motion tokens, reveal rules, GSAP ScrollTrigger plus Lenis patterns, scroll-scrubbed video with phone hardening, reduced-motion that still tells the story, a review list, a runnable demo with pinned vendor files (GSAP 3.15.0, Lenis 1.3.27).

## PROSECUTION
445 lines; owner chat attributions; 136 KB vendored libraries; page transitions section overlaps components.

## JUDGE
Keep. Attributions replaced. Ran examples/index.html at 1440 and 390 px, scrolled 6 wheel steps: no horizontal overflow, 0 page errors, 0 failed requests. Not verified: scrub video section 7 (no clip run here), version pins not checked against current GSAP/Lenis releases, section 8 versus the page-transition component.

## CHALLENGES
- C54 (upheld, executed 8 Dec 2026): section 7 is now a pointer to scroll-video-hero (seams, touch resize, previz and per-section length ported there first; the rest was already there). Section 9 is a pointer to accessibility-and-reduced-motion section 8. Section 12 tiers is a pointer to premium-tiers. Section 8 page transitions kept as-is (components court still decides the page-transition component). File 445 to about 375 lines; target 300 not reached because sections 4 and 5 are the working patterns. Pins checked against npm: gsap 3.15.1 and lenis 1.3.30, vendor files replaced with those, demo re-run at 1440 and 390 with no page errors. MO-R13 matches docs/featured-site-coverage/LESSONS.md (same two26.studio observation), kept. Scrubbed-video code was not run in this skill; label says so.


## FINAL RULING
keep, trimmed (C54)
