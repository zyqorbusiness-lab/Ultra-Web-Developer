# Teardown: Apple AirPods (https://www.apple.com/airpods/)

- **Tier (taste round):** Taste-matched top 15 (clean product-hero reference)
- **Studied:** 2026-12-04 — method: `browser.open` text fetch + judgment (teardown.mjs blocked in sandbox: no internet route for sandbox Chromium). One visit, polite. Screenshots: none (private study notes rule).
- **Fetch status:** text-fetch OK (142 lines)
- **Page title seen:** AirPods - Apple
- **Credit line if a technique is used:** "Technique studied from https://www.apple.com/airpods/ (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** No live browser measurement: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured**. Anything numeric below is labelled *inference*. fps / real-phone / real-GPU: **not verified**.

## Judgment

- **Idea:** One product family, four models, zero noise — a compare-and-choose shelf, not a story.
- **Structure / frames (from fetched headings):** Thin promo ribbon → three stacked model heroes (AirPods 5 / Pro 3 / Max 2, each one claim line) → "Compare AirPods models" spec grid (same rows repeated per model: ANC multiplier, battery hours, case, controls) → "Get to know AirPods" → services cross-sell (Apple Music) → phone-number footer. Named structure: hero-stack + aligned compare-grid.
- **Palette + grading:** Not measured (no CSS text in fetch). *Inference:* near-white studio background, near-black type, product photography carries all colour. Do not quote hex — **not measured**.
- **Type:** *Inference:* tight grotesk, huge model names, tiny footnote symbols (◊ Δ ^) doing legal work without breaking layout. Sizes not measured.
- **Motion:** *Inference only:* scroll-reveal product photography / subtle parallax typical of this page family; no timing, no fps — **not measured**. Text fetch shows static images, no canvas evidence.
- **Product / 3D technique:** Photography-first (fetch lists JPG/PNG product shots, no WebGL evidence). Technique: one hero object per screen, generous negative space, spec numbers set as big type (e.g. battery hours as a display figure).
- **Buttons / search / nav:** Minimal text links ("Compare all AirPods models", "Learn more", "Shop"); no search visible in fetch; conversion = model deep-links + phone number. *Inference:* pill CTAs, global nav above fetch cut.
- **Phone behaviour:** *Inference:* heroes stack full-bleed, compare grid becomes per-model cards or horizontal scroll; footnote block grows. Not verified on device.
- **Sound:** None (inference).
- **Signature details:** The repeated identical spec-row order across models (instant scanning); "New" tags as the only colour accent; footnote-symbol system keeping claims legally precise.
- **Take (technique/structure only):** Hero-stack (one product, one claim per screen); aligned compare-grid with fixed row order; big-number spec typography; footnote discipline.
- **Never take:** Copy, product photos, brand, model names. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** layout-grid-spacing (compare grid); typography-premium (big-number specs); copywriting-for-premium-sites (one claim per hero); `sticky-story` component candidate for hero-stack; pricing-table component for compare grid.
- **Against our rules:** Footnote density can hurt readability if copied blindly; motion/weight not verified — check reduced-motion before borrowing reveals.
