# Teardown: Notion (https://www.notion.com)

- **Tier (Top-30 list):** Simple
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (92 lines)
- **Page title seen:** A shared brain for your team and agents | Notion
- **Credit line if a technique is used:** "Technique studied from https://www.notion.com (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: saas;illustration;benefit-headings. 'Hand-drawn illustration system with benefit headings plus product proof.'

## Judgment

- **Idea:** A workspace as a shared brain for team + agents: context as the product.
- **Structure / frames:** Hero claim → three benefit columns (context together / smarter agents / control+cost) → 'All your context, in one place' → three proof points → customer logo/photo wall (OpenAI, A24, Figma, Ramp, Cursor…). Named structure: benefit-headings + proof wall.
- **Palette + grading (approx hex, inference unless cited):** White/black Notion minimalism (*inference*; not measured); customer photos carry colour. Hand-drawn illustration system per CSV (current fetch shows photo wall — site evolves).
- **Type:** Notion grotesk, benefit headings ('Know what everyone knows', 'Do the work once'). Sizes not measured.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Subtle reveals (*inference*); illustration/product motion per CSV. No frame timing.
- **3D / media:** Illustration system (CSV) + product proof imagery; Contentful-served WebP photos in fetch. No canvas evidence.
- **Phone (recomposed / shrunk / swapped):** Columns stack; wall recomposes (*inference*). DOM-first.
- **Sound:** None.
- **Signature details:** '91% fewer tokens' quantified claim; logo wall with photos (not just logos); 'aha! moments' as benefit.
- **Take (technique/structure only):** Benefit-heading system (verb-first); quantified proof claims; photo+logo proof wall; illustration system consistency.
- **Never take:** Copy, illustrations, customer logos/photos, brand. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** copywriting-for-premium-sites (benefit headings); layout-grid-spacing (proof wall); colour-systems (mono + photo colour); premium-tiers (Simple SaaS pattern).
- **Against our rules:** Text-first SaaS pattern fits all tiers. Motion/weight not verified.
