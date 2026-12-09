# Court: components/ (36 to 16)

## DEFENCE
Each survivor is a self-contained, dependency-free demo with a README, credits, keyboard and reduced-motion handling. Fresh run on 8 Dec 2026 at 1440 and 390: 16 demos, 32 runs, 0 console errors, 0 horizontal overflow.

## PROSECUTION
36 components, many studied from other designers' posts or from the owner's own portfolio. Several duplicated a skill section or a sibling. Credits cited a Drive spec and award dates that are not in the repo. A 2.4 MB unused three.js copy and an HDRI sat in _shared.

## JUDGE
Owner order, 8 Dec 21:13: everything taken from his portfolio is deleted with no per-component trial, and every other weak part is made fully strong or deleted.

Deleted, owner's nine: scrub-video, worlds-sequence, liquid-glass-refraction, horizontal-gallery, aurora, paper-tear, accordion-colour-bars, price-odometer, flavour-flood.

Deleted by judgment (critic C83, C84, C86, C87): app-product-page, info-cards, bottom-nav (source was post summaries that are not verifiable), floating-glass-cards, side-icon-nav, bento-feature-grid, stat-chips-row, floating-ui-carousel (built from another designer's board), liquid-glass-card (glass skill stays).

Deleted as duplicates: pricing-table (its odometer was deleted; `fx-pricing` in skills/taste-skill/assets/components covers pricing) and search-expand (rules stay in micro-interactions-and-cursor section 16, styled version `fx-search`). Also deleted: components/_shared/vendor/three (unused, 2.4 MB) and _shared/assets/hdri.

Survivors and what each gives that no skill or sibling does:
- magnetic-button: the only runnable magnetic button (pull, fill, label roll, tap ripple); micro-interactions section 4 holds rules only.
- page-transition: the only runnable circular reveal with View Transitions fallback; motion section 8 points to it.
- cursor-follower: dot plus ring with context labels, off on touch.
- split-text: line-mask, letter flip and scrub highlight, re-measures on resize.
- marquee: velocity and direction aware loop with drag inertia.
- sticky-story: pinned media chapters with progress rail.
- image-trail: pointer trail plus hover-reveal list with phone accordion.
- mega-menu: hover-intent panels, phone full-screen sheet with focus trap.
- preloader: counts real bytes, skips on cached loads.
- quote-carousel: scroll-snap swipe, drag, accessible autoplay.
- footer-wordmark: per-letter footer with real legal links.
- colourway-morph, travelling-product, giant-type-hero, orbit-fan, exploded-callouts: runnable versions of product-hero-system patterns A, C, B, E, F; the skill has no code.

Credits now say what each is: a technique written from scratch, or the product-hero-system pattern. The Drive spec, Sujon's guide and award-date lines are removed. Every survivor is tested only locally.

## CHALLENGES
C83, C84, C85, C86, C87, C89, C90, C92: upheld and executed as above. C85: page-transition vs motion section 8 and magnetic-button vs micro-interactions section 4 now point to each other (one runnable owner, one rule owner). C88: no award date remains in any component. Not yet done here: C93 to C95 (assets, library, taste-skill fx-*).

## FINAL RULING
16 kept, 20 removed.

## C93-C102 follow-up (8 Dec 2026)
- C97/C98/C99: components/index.html meta now says 16; a test (tests/component-links.test.mjs) fails if any "N components" statement in components/README.md or index.html differs from the folder count. Dead links to the vercel.app library removed from all demo pages. tools/check-links.mjs deleted (it pointed at a deleted repo and always exited 2); relative links are covered by validate and tests.
- C94: library/ deleted wholesale. Reason: its three tools (qa-library, library-build, new-concept) all exit 2 here because they need a site/ tree that does not exist, the models folder is empty, so none of the 7 concepts could be QA'd by the library's own gate, and the README told readers to run missing tools on a "300 concept" catalogue. Mentions of "300" as a concept count removed with it: 6 in tracked non-history files (library README, index.html, m.html x2 titles/text, and the README status line), plus docs/beast history files and CHANGELOG left as history. tools/qa-library.mjs, library-build.mjs, new-concept.mjs deleted. components/_shared/assets/thumbs stay (used by image-trail, preloader and others).
- C93: assets/hdri and assets/color deleted (no consumers outside library/ and old credit notes); assets/glass/glass-lab.css and glass-home.css deleted. assets/glass/liquid-glass.css/js and glass-pages.css remain only because showcase/studio-ui loads them. assets/font stays (components/_shared/base.css and tools/video-flow use it). Owner decision pending: studio-ui and assets/glass are of owner-portfolio origin.
- C100: taste-board-2.md is the analysis of the owner's 14 reference photos, which he asked to keep; component names in it are marked "(removed)" with a note at the top; deep-cards no longer cite deleted parts; TASTE-PROFILE rows removed.
- C102 (a11y-check at 1440, 390 and reduced motion, and copy-lint): before fixes reds were: marquee contrast 2.93:1 (accent text), footer-wordmark button contrast 3.54:1, and heading skip h1 to h3 in mega-menu, sticky-story, exploded-callouts, footer-wordmark. Fixed (darker accent, dark button text, a visually hidden h2 before the demo). After: all five re-run PASS 0 FAIL; image-trail, quote-carousel, split-text, orbit-fan PASS with 0 FAIL from the first run. copy-lint: 0 FAIL on all nine; WARNs left: image-trail "6 step numbers", footer-wordmark "virtue words 3, budget 2". Code check only (not a runtime test): quote-carousel has a visible Pause button, stops on hover/focus/touch and never autoplays under reduced motion; orbit-fan has real buttons, prev/next, dots and arrow keys (touch alternative present); image-trail turns off the trail under reduced motion; mega-menu phone sheet has a Tab-key focus trap. Runtime keyboard tests of the trap and Pause were not run.
