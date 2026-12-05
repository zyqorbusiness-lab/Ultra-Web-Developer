# Teardown: 3sixteen (https://www.3sixteen.com/)

- **Tier (Top-30 list):** Simple
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (24 lines, product grid)
- **Page title seen:** 3sixteen
- **Credit line if a technique is used:** "Technique studied from https://www.3sixteen.com/ (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: product;menswear;grid-animation; Shopify. 'Portfolio-style photos into clean grid with subtle animations.'

## Judgment

- **Idea:** Menswear as a quiet catalogue: clothes photographed like portfolio pieces, grid as gallery.
- **Structure / frames:** Product grid homepage (shirts with prices $175–$265 in fetch); portfolio-style photos into clean grid with subtle animations (CSV). Named structure: gallery product grid.
- **Palette + grading (approx hex, inference unless cited):** Neutral menswear palette: charcoal/brick/ink/umber/almond (from product names in fetch). Photography-led grading.
- **Type:** Minimal sans labels (name + price pairs in DOM); type stays out of the photos' way (*inference*).
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Subtle grid animations (CSV 'grid-animation') — hover/fade *inference*. No frame timing.
- **3D / media:** Product photography only (Shopify per CSV); no canvas.
- **Phone (recomposed / shrunk / swapped):** Grid collapses 4→2→1 (*inference*); commerce-standard recomposition.
- **Sound:** None.
- **Signature details:** Price-in-label honesty; garment-dye colour naming as copy ('Mocha Garment Dye').
- **Take (technique/structure only):** Gallery grid for commerce; subtle animation restraint; name+price label system.
- **Never take:** Photos, products, brand. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** layout-grid-spacing (gallery grid); micro-interactions-and-cursor (subtle hovers); premium-tiers (Simple commerce); imagery-assets-licensing (photo credits).
- **Against our rules:** Shopify weight/apps unknown; motion not verified. Pattern itself is budget-safe.
