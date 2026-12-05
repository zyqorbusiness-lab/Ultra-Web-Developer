# Teardown: Messenger (abeto) (https://messenger.abeto.co)

- **Tier (Top-30 list):** Premium 3D
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** fallback-only (WebGL2 gate in text fetch)
- **Page title seen:** Messenger
- **Credit line if a technique is used:** "Technique studied from https://messenger.abeto.co (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: threejs;webgl;browser-game;draco;ktx2; SOTY 2025. 'Walkable single-screen 3D planet game with Draco geometry and KTX2 textures.'

## Judgment

- **Idea:** A messenger service as a tiny planet you walk on: delivery becomes exploration.
- **Structure / frames:** Single-screen walkable 3D world (browser game), not a scrolling page. Chapters are places on the planet; navigation is movement, not links. Named structure: walkable diorama / game world.
- **Palette + grading (approx hex, inference unless cited):** Soft pastel planet palette (*inference* from award coverage; not measured). Grading: gentle, toy-like, low-contrast — opposite of Igloo's cold monochrome.
- **Type:** Minimal in-world UI type (*inference*); text fetch shows no DOM copy beyond title — UI lives in canvas.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Free movement (walk) rather than scroll scrub (*inference* from 'walkable' descriptor). No frame timing in this pass.
- **3D / media:** Three.js; Draco geometry + KTX2 textures per CSV tags — same compression pairing as Igloo, applied to a game world. WebGL2 required (gate seen).
- **Phone (recomposed / shrunk / swapped):** Swapped/shrunk unknown — game controls on phone need virtual joystick equivalent; not verified. Treat as desktop-first reference.
- **Sound:** Not verified in this pass (no audio evidence in text fetch).
- **Signature details:** Whole-planet-in-one-screen framing; walking as navigation; miniature-world charm.
- **Take (technique/structure only):** Walkable miniature world as portfolio/service metaphor; Draco+KTX2 pairing for game-scale assets; movement-as-navigation for one chapter (not whole client site).
- **Never take:** Planet model, characters, game code, art direction assets. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** threejs-3d-premium (walkable world); model-optimisation-phone (Draco+KTX2); unique-idea-and-concept (service-as-place).
- **Against our rules:** Game worlds break our long-readable-page + SEO rules if copied wholesale; borrow as one interactive chapter with HTML fallback. Weight/fps/reduced-motion not verified.
