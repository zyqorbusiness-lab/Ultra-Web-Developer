# Teardown: Superlist (https://www.superlist.com/)

- **Tier (Top-30 list):** Simple
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (85 lines) + teardown.mjs test site (blocked, see index)
- **Page title seen:** Superlist — A little less on your mind
- **Credit line if a technique is used:** "Technique studied from https://www.superlist.com/ (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: saas;productivity;clean-layout. 'Clean fluid layout with harmonious colour for a productivity product.'

## Judgment

- **Idea:** A to-do app as a calm room for your head: 'a little less on your mind' — emptiness as feature.
- **Structure / frames:** Numbered benefit chapters 01 Catch → 02 Next Step → 03 Details → 04 Shared Plan → devices → FAQ → closing line. Product screenshot hero (light-mode UI). Named structure: numbered benefit chapters (layout-grid-spacing).
- **Palette + grading (approx hex, inference unless cited):** Soft light palette, harmonious colour (CSV); approx off-white canvas + muted ink (*inference*, not measured — teardown.mjs test returned only offline error page). Framer-built (Server: Framer in curl headers).
- **Type:** Friendly grotesk, sentence-case headlines ('Less keeping track. More moving forward.'); numbered eyebrow labels 01–04.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Gentle scroll reveals (*inference*); Framer motion defaults. No frame timing. Test-site teardown.mjs run failed (ERR_INTERNET_DISCONNECTED) — no motion measurement.
- **3D / media:** Product UI screenshots (PNG, Framer CDN) + lifestyle photo; no canvas/3D. Media = proof, not decoration.
- **Phone (recomposed / shrunk / swapped):** Recomposed: single-column chapters, device imagery swaps (*inference*). Framer responsive base.
- **Sound:** None.
- **Signature details:** 'From the creators of Wunderlist' trust line; FAQ that answers in plain sentences; closing 'Make a little room for life.'
- **Take (technique/structure only):** Numbered benefit chapters; calm palette discipline; FAQ-as-copywriting; screenshot-as-hero proof.
- **Never take:** Copy, screenshots, brand, Framer code. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** layout-grid-spacing (numbered chapters); colour-systems (calm palette); copywriting-for-premium-sites (benefit headlines, FAQ voice); premium-tiers (NORMAL done well).
- **Against our rules:** Exemplary NORMAL-tier fit: light, readable, no WebGL. Exact weight/fonts/reduced-motion not verified (script blocked).
