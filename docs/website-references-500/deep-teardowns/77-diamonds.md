# Teardown: 77 Diamonds (https://www.77diamonds.com/)

- **Tier (Top-30 list):** Simple
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (69 lines)
- **Page title seen:** Bespoke Rings & Fine Jewellery
- **Credit line if a technique is used:** "Technique studied from https://www.77diamonds.com/ (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: ecommerce;jewelry;customization. 'Category icons with social proof in first screen.'

## Judgment

- **Idea:** A jeweller as a guided atelier: design in 3 steps, experts on call, showrooms to visit.
- **Structure / frames:** Sale banner (35% OFF) → 4 trust tiles (Handcrafted 3 steps / Expert Guidance / Returns & Resizing / Sourcing With Care) → 4 category tiles (Diamonds / Gemstones / Lab-Grown / Cupid's Ideal) → Bespoke wide banner → Showrooms. Named structure: trust-tiles + category-tiles commerce home.
- **Palette + grading (approx hex, inference unless cited):** Luxury light palette: white/gold/diamond sparkle (*inference*; not measured). Campaign imagery (Black Friday) temporarily loud.
- **Type:** Elegant serif/grotesk mix (*inference*); tile headings + short reassurance copy.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Tile hovers/carousel (*inference*); commerce-standard. No frame timing.
- **3D / media:** Product/campaign photography (JPG/PNG tiles in fetch); no canvas. Category icons + social proof in first screen (CSV).
- **Phone (recomposed / shrunk / swapped):** Tiles stack 2×2→1 (*inference*); showroom CTA prominent for phone calls (*inference*).
- **Sound:** None.
- **Signature details:** 'Cupid's Ideal' signature cut as named product; 3-step bespoke promise; showroom invitation as trust closer.
- **Take (technique/structure only):** Trust-tile row above categories; named signature product; bespoke 3-step simplification; showroom/offline closer.
- **Never take:** Photos, products, brand, campaign copy. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** layout-grid-spacing (tile systems); copywriting-for-premium-sites (trust tiles); unique-idea-and-concept (signature cut naming); premium-tiers (Simple commerce).
- **Against our rules:** Sale banner risks cheapening luxury (our rules: hierarchy discipline) — borrow tiles, not discount-first hero. Motion/weight not verified.
