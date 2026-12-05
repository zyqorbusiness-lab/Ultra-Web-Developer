# Teardown: Adopt (Adopt AI) (https://www.adopt.ai)

- **Tier (Top-30 list):** Simple
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (152 lines)
- **Page title seen:** AI Native Accounting & Bookkeeping Software | Adopt AI
- **Credit line if a technique is used:** "Technique studied from https://www.adopt.ai (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: saas;product;conversion; Webflow-listed (fetch shows Next.js — site rebuilt; note discrepancy). 'Benefits-first language with animations and FAQs.'

## Judgment

- **Idea:** Accounting as a ceiling you hit: every way to run finance 'tops out' — Adopt is the one that doesn't.
- **Structure / frames:** Hero claim ('Finance that executes itself, with YOU in control') → Problem (4 ceiling cards) → Comparison (DIY / Outsourced / Hiring / Adopt, each with 'The Ceiling') → What runs → Trust (Proven/Governed/Grounded) → Proof → How it works → Pricing (free Fino) → CTA. Named structure: ceiling-comparison argument page.
- **Palette + grading (approx hex, inference unless cited):** Professional fintech palette (*inference*; not measured); Strapi/Next imagery. Trust colours, restrained.
- **Type:** Direct grotesk; 'The Ceiling' repeated as structural label; bar-height comparison visual ('Bar height is how much…each option carries').
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Bar/comparison animation (*inference* from bar-height copy). No frame timing.
- **3D / media:** Next.js + Strapi images (WebP via _next/image in fetch); icon illustrations (trophy/shield/key). No canvas.
- **Phone (recomposed / shrunk / swapped):** Comparison stacks; cards recompose (*inference*). DOM-first.
- **Sound:** None.
- **Signature details:** 'The tools aren't wrong. They just have ceilings.'; 'Stop doing your own books. Start approving them.'; approval-checkpoint trust copy.
- **Take (technique/structure only):** Ceiling-comparison structure (competitors framed fairly, then topped); repeated structural label; trust triad (Proven/Governed/Grounded); free-tier entry product.
- **Never take:** Copy, imagery, brand. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** copywriting-for-premium-sites (ceiling argument, trust triad); layout-grid-spacing (comparison bars/cards); unique-idea-and-concept (ceiling metaphor).
- **Against our rules:** Argument-led page = copy does the work, motion optional — excellent NORMAL/ADVANCED pattern. Motion/weight not verified.
