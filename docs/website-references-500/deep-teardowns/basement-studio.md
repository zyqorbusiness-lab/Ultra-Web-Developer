# Teardown: basement.studio (https://basement.studio)

- **Tier (Top-30 list):** Premium 3D
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (92 lines, full DOM copy + Sanity assets)
- **Page title seen:** basement.studio | We make cool shit that performs.
- **Credit line if a technique is used:** "Technique studied from https://basement.studio (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: 3D room; Human Machine toggle; HTML menu. 'Real navigation is ordinary HTML links with 3D scene as extra layer on top.'

## Judgment

- **Idea:** A studio as a high-performance machine room: 'cool shit that performs' — speed is the aesthetic.
- **Structure / frames:** Conventional long page in DOM (hero → trusted-by logo wall → featured projects → capabilities → contact) with 3D room + Human/Machine toggle as enhancement layer per CSV. Real navigation is ordinary HTML links. Named structure: HTML-first page + 3D enhancement layer.
- **Palette + grading (approx hex, inference unless cited):** Black/white studio minimalism with project imagery carrying colour (*inference*; not measured). Logo wall in monochrome SVG.
- **Type:** Heavy grotesk display ('We make cool shit that performs.') + clean sans body (*inference* from copy tone; sizes not measured).
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Scroll reveals + 3D room interaction (*inference*). Page works without WebGL — motion is enhancement, not gate.
- **3D / media:** 3D room scene layered over HTML (CSV); Sanity CMS imagery; SVG logo system. 3D is extra, not load-bearing.
- **Phone (recomposed / shrunk / swapped):** Recomposed by responsive HTML; 3D layer presumably simplified/swapped on phone (*inference*). HTML parity is the point.
- **Sound:** None detected.
- **Signature details:** Human/Machine toggle (CSV); 'performs' as measurable promise; logo wall as proof chapter.
- **Take (technique/structure only):** HTML-first with 3D as enhancement layer; Human/Machine toggle as accessibility/performance switch pattern; proof-wall chapter structure.
- **Never take:** Client logos/work, copy, 3D room assets. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** responsive-phone-pc-parity (enhancement layer); threejs-3d-premium (layered 3D); premium-tiers (performance as selling point); accessibility-and-reduced-motion (toggle pattern).
- **Against our rules:** This is the closest Premium reference to our rules: content survives without WebGL. Weight/reduced-motion specifics not verified in this pass.
