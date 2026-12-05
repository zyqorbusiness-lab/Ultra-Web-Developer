# Pattern synthesis — 552 website reference breakdowns

Generated 2026-12-04 from `breakdowns.csv` in this folder, produced by
`scripts/breakdown-fetch.mjs` (Node >= 22, no dependencies). One polite visit
per homepage: concurrency 4, 15 s timeout, identifying User-Agent, no retries,
per-domain stop on HTTP 403/429. Every number below is counted from the CSV;
nothing is estimated from memory.

## Coverage (honest)

| fetch_status | rows |
|---|---|
| ok (HTTP 200, analysed) | 511 |
| fetch-error (timeout 6, socket 14, terminated 7) | 27 |
| http-error (404 ×4, 500 ×4) | 8 |
| blocked-429 | 3 |
| blocked-403 | 3 |
| **Total** | **552** |

Per tier, analysed (ok) rows: Simple 305/332, Advanced 173/186, Premium 3D
33/34. All percentages below are of the ok rows in that tier. Failed rows stay
in the CSV with their status; they were not retried and not substituted.

## What is measured vs inferred

- **Measured** (from the static HTML + up to 3 linked stylesheets actually
  received): title, meta description, h1/h2/h3 counts, first h1 text,
  `font-family` values, `@font-face` families, hex colour frequency,
  three/gsap/lenis/WebGL keyword presence, `<canvas>`/`<video>` counts,
  button count, search-input presence, `<nav>` presence, privacy/terms/contact
  link existence + path (pattern only — policy text was never fetched),
  `prefers-reduced-motion` in CSS, HTML byte size.
- **Inference** (labelled in the CSV `field_basis` column): canvas/ink/accent
  colour roles (chosen by frequency + luminance/saturation) and the harmony
  label (hue math over the most frequent saturated hexes). Treat these as
  approximations, not design intent — see the caveat under Colour.

## Structure patterns per tier

- **Heading discipline weakens as spectacle rises.** Median h1 count is 1 in
  Simple and Advanced, 0 in Premium 3D. No-h1 homepages: Simple 62/305 (20%),
  Advanced 54/173 (31%), Premium 3D 18/33 (55%) — the higher tiers often render
  the hero headline as canvas/WebGL or JS-injected text that static HTML does
  not contain. Multiple h1s: Simple 55 (18%), Advanced 23 (13%), Premium 3D 0.
- **Section depth:** median h2 count Simple 5, Advanced 3, Premium 3D 1 —
  premium homepages are single-scene experiences, not long documents.
- **Meta description** present on ~91–92% in every tier (281/305, 158/173,
  30/33): even WebGL-first sites keep basic SEO metadata in static HTML.
- **Page weight (static HTML bytes, median):** Simple ~174 KB, Advanced
  ~132 KB, Premium 3D ~89 KB. The premium tier ships a small HTML shell and
  loads the experience via JS/assets — HTML size is not total weight.

## Navigation, buttons, search

- **`<nav>` element:** Simple 226/305 (74%), Advanced 99/173 (57%), Premium 3D
  12/33 (36%). Absence in the higher tiers usually means a custom JS menu or a
  single-scene page with no conventional nav in static HTML — not proof the
  rendered site has no navigation.
- **Buttons:** median 5 `<button>`/button-input elements per homepage in all
  three tiers (static HTML only; JS-rendered buttons are invisible here).
- **Search input:** Simple 48/305 (16%), Advanced 16/173 (9%), Premium 3D
  4/33 (12%). Search is a minority pattern on these homepages; when present it
  is mostly in the Simple/commerce-leaning tier.

## Animation / tech structures (keyword signals in static HTML+CSS)

| signal | Simple | Advanced | Premium 3D |
|---|---|---|---|
| GSAP | 31 (10%) | 34 (20%) | 2 (6%) |
| Lenis (smooth scroll) | 40 (13%) | 49 (28%) | 7 (21%) |
| Three.js | 7 (2%) | 16 (9%) | 6 (18%) |
| "webgl" keyword | 33 (11%) | 50 (29%) | 15 (45%) |
| `<canvas>` present | 49 (16%) | 58 (34%) | 11 (33%) |
| `<video>` present | 91 (30%) | 70 (40%) | 9 (27%) |
| `prefers-reduced-motion` in CSS | 148 (49%) | 75 (43%) | 11 (33%) |

Reading: the Advanced tier is the GSAP+Lenis scroll-choreography tier; the
Premium 3D tier leans on WebGL/canvas scenes (keyword presence is a floor, not
a ceiling — minified bundles hide library names). Reduced-motion handling is
present in roughly half of Simple/Advanced CSS but only a third of Premium 3D
— a real gap worth copying *against*, not from.

## Colour (with caveat)

Most frequent hexes across the 511 analysed sites (site count): `#ffffff`
(460), `#000000` (418), `#333333` (65), `#dddddd` (56), `#cccccc` (50),
`#222222` (47), `#eeeeee` (36). The inferred canvas colour is `#ffffff` on
240/305 Simple, 122/173 Advanced, 26/33 Premium 3D; inferred ink is `#000000`
on 264/305, 156/173, 27/33.

**Caveat (important):** hex frequency in raw CSS is dominated by resets,
framework defaults (e.g. Tailwind palettes shipped whole) and icon-font CSS.
So "white canvas / black ink" partly measures *framework boilerplate*, not
each site's designed palette, and the harmony label ("complementary-ish" is
the most common in every tier: 120/305, 64/173, 12/33) is inflated by
framework colour scales present in the stylesheet. Use the per-site
`top_colours` column as a lead for manual palette study, never as the site's
verified palette. Per-site colour truth needs rendered screenshots (Task A2
deep teardowns), which this static pass cannot provide.

## Typography signals

`font-family` declarations are dominated by fallback stacks (sans-serif,
Arial, Helvetica, monospace, system-ui) in all tiers — that measures the
fallback chain, not the display face. The better signal is `@font-face`
families actually shipped: Inter is the most common custom family (Simple 35
sites, Advanced 8, Premium 3D 3), followed by Geist/Geist Mono and JetBrains
Mono in the upper tiers, plus icon fonts (webflow-icons, swiper-icons) which
also reveal the builder/CMS (Webflow is heavily represented in Simple).

## Privacy / legal link patterns (existence + path only)

| link | Simple | Advanced | Premium 3D |
|---|---|---|---|
| privacy | 177 (58%) | 77 (45%) | 13 (39%) |
| terms | 124 (41%) | 55 (32%) | 12 (36%) |
| contact | 147 (48%) | 71 (41%) | 9 (27%) |

Legal/contact links are most consistent in the Simple tier and thinnest in
Premium 3D — again partly a static-HTML artefact (JS footers), but the
direction matches the tiers' document-vs-experience split. Only the link's
existence and path were recorded; no policy text was fetched or copied.

## What could NOT be measured from static HTML

- JS-rendered content: headings, buttons, nav and copy injected after load
  (the no-h1 numbers above are partly this artefact).
- Real rendered colours, layout, spacing, typography as displayed.
- Animation quality, fps, scroll behaviour, WebGL scene content, 3D models.
- Anything behind interaction: menus, modals, checkout, search results.
- Phone rendering, performance (LCP/CLS/INP), accessibility tree.
- Sites that blocked the study bot (403/429) or timed out — recorded, not
  retried, per the politeness contract.
- Only up to 3 linked stylesheets per site were fetched (distribution over ok
  rows: 3 CSS files on 191 sites, 2 on 95, 1 on 153, 0 on 72), so CSS-derived
  fields are a sample of each site's CSS, not the whole of it.

These need a rendered-browser pass (screenshots at 1440/390/360, reduced
motion) — the Top-30 deep teardowns — before any per-site claim is made.

## How to use this in Beast builds

1. Pick references by tier + the measured signals (e.g. "Advanced, Lenis +
   GSAP, video hero") from `breakdowns.csv`, then verify visually before
   borrowing structure.
2. Copy the *patterns* that recur (meta discipline, reduced-motion CSS,
   footer legal links), and deliberately beat the gaps (Premium-tier
   reduced-motion and legal-link coverage).
3. Never quote a site's palette, score or award status from this CSV alone —
   colours here are inference-labelled leads; award claims follow
   `award-winning-reference-research` verification.
