# Teardown: Alima Pure (https://www.alimapure.com/)

- **Tier (Top-30 list):** Simple
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch minimal (4 lines: title + 'Gift sets now available')
- **Page title seen:** Alima Pure Mineral Makeup | All Natural Makeup, Pure Natural Cosmetics
- **Credit line if a technique is used:** "Technique studied from https://www.alimapure.com/ (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: ecommerce;beauty;accordion. 'Accordion product details keep ecommerce page minimal.'

## Judgment

- **Idea:** Mineral makeup as purity you can read: clean ingredients, accordion details, nothing extra.
- **Structure / frames:** Ecommerce minimalism with accordion product details (CSV); fetch shows only skip-link + gift-set banner (JS-heavy storefront shell). Named structure: accordion-detail product page (per CSV).
- **Palette + grading (approx hex, inference unless cited):** Clean beauty palette: whites/neutrals/skin tones (*inference*; not measured).
- **Type:** Clean sans (*inference*); accordion labels as hierarchy.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Accordion expand/collapse (*inference* from CSV). No frame timing.
- **3D / media:** Product photography (*inference*); fetch extracted no images — JS storefront.
- **Phone (recomposed / shrunk / swapped):** Accordions are phone-native (*inference*); commerce recomposition standard.
- **Sound:** None detected.
- **Signature details:** Accordion as minimalism device (detail on demand); gift-set seasonal banner.
- **Take (technique/structure only):** Accordion product details to keep commerce pages minimal; purity copy discipline.
- **Never take:** Photos, products, brand, copy. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** layout-grid-spacing (accordion pattern — see components); copywriting-for-premium-sites (purity claims care); premium-tiers (Simple commerce).
- **Against our rules:** Fetch too thin to verify structure beyond CSV note — card is CSV-led, label honestly. Weight/motion/a11y of accordions not verified (check keyboard/AT before borrowing).
