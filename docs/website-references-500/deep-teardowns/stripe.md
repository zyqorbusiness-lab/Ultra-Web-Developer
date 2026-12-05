# Teardown: Stripe (https://stripe.com)

- **Tier (Top-30 list):** Simple
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (207 lines)
- **Page title seen:** Stripe | Financial Infrastructure to Grow Your Revenue
- **Credit line if a technique is used:** "Technique studied from https://stripe.com (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: canvas; live wave; background motion. '3D can live in the background drawn live in the browser while the headline stays readable.'

## Judgment

- **Idea:** Payments infrastructure as the backbone of global commerce: scale made visible as numbers and places.
- **Structure / frames:** Hero claim → solutions → backbone stats (135+ currencies, $1.9T, 99.999%, 200M+) → businesses-of-all-sizes accordion (Hertz/URBN/Instacart/Le Monde with parallelogram-photo motif) → services → testimonials → platform stats → integration paths → annual letter. Named structure: claim→proof-stats→accordion-cases→paths.
- **Palette + grading (approx hex, inference unless cited):** White canvas, near-black ink, Stripe blurple accent (*inference* from brand; not measured in this pass). Photography graded to find parallelogram shapes in the world. Approx accent #635BFF (brand-known, label inference).
- **Type:** Clean grotesk system; italic serif accent in hero claim ('Financial infrastructure…') — grotesk+serif-italic pairing. Sizes not measured.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Live wave/canvas background motion (CSV tag 'canvas; live wave') behind readable headline; accordion expansions. No frame timing; wave = *inference* from CSV (not in text fetch).
- **3D / media:** Canvas wave hero (CSV) + photography + dataviz static image. 3D lives in background, headline stays readable (CSV note) — the lesson.
- **Phone (recomposed / shrunk / swapped):** Recomposed: accordion stacks, stats grid collapses (*inference*). Mobile hero image variant seen in assets (sessions bg mobile).
- **Sound:** None.
- **Signature details:** Parallelogram found in street photos (logo as photo hunt); $1.9T as headline; 'Don't code?' path split.
- **Take (technique/structure only):** Background-canvas-behind-type pattern; proof-stat band; accordion case studies; three integration paths (no-code/platform/build); logo-shape photo motif.
- **Never take:** Copy, photos, brand, wave code. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** threejs-3d-premium (background canvas restraint) / motion-and-scroll-storytelling; layout-grid-spacing (stat band, accordion); copywriting-for-premium-sites (paths); colour-systems (one accent).
- **Against our rules:** Canvas must respect reduced-motion + contrast — verify before borrowing. Weight/fonts not verified in this pass.
