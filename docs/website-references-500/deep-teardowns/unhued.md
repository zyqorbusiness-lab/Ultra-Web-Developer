# Teardown: Unhued (https://unhued.4wide.jp/en/)

- **Tier (Top-30 list):** Advanced
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (22 lines, game shell + controls)
- **Page title seen:** Unhued
- **Credit line if a technique is used:** "Technique studied from https://unhued.4wide.jp/en/ (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: game;Three.js; FWA winner. 'Study Three.js exploration loop and companion-collection pacing.'

## Judgment

- **Idea:** A colourless world you explore to collect companions: hue as reward.
- **Structure / frames:** Desktop-browser game (stated on page); WASD move, mouse look, Shift dash, V first/third person; quality selector I/II/III at door. Named structure: explorable game world with quality tiers.
- **Palette + grading (approx hex, inference unless cited):** Unhued = desaturated world gaining colour (*inference* from title + 'companion-collection' CSV note; not measured). Grading IS the mechanic.
- **Type:** Game UI type only in fetch (controls list); in-world type *inference*.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Free movement + dash; first/third-person toggle. No frame timing.
- **3D / media:** Three.js game (CSV); quality tiers I/II/III as performance scaling — explicit budget UI.
- **Phone (recomposed / shrunk / swapped):** Desktop-only by design ('can be played in a desktop browser' — page states it). Phone = swapped to notice, not recomposed. Honest but breaks parity.
- **Sound:** Not verified.
- **Signature details:** Quality selector as first UI; first/third-person toggle; colour-as-progression.
- **Take (technique/structure only):** Explicit quality tiers (I/II/III) as performance honesty; camera-mode toggle; grading-as-mechanic.
- **Never take:** World/models, companions, code, art. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** threejs-3d-premium (game world); performance-desktop-max-and-mobile (quality tiers); colour-systems (grading as mechanic); responsive-phone-pc-parity (desktop-only warning).
- **Against our rules:** Desktop-only violates our phone-parity rule — borrow quality tiers, not the exclusion. Weight/fps/reduced-motion not verified.
