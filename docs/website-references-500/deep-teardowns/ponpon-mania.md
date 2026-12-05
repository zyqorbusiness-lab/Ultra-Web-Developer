# Teardown: Ponpon Mania (https://ponpon-mania.com)

- **Tier (Top-30 list):** Advanced
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (title + credit only — canvas comic)
- **Page title seen:** Ponpon Mania - Interactive Comic
- **Credit line if a technique is used:** "Technique studied from https://ponpon-mania.com (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: webgl2;interactive-comic;basis-textures; SOTM Oct 2025. 'Custom WebGL comic at 62 draw calls with Basis-compressed textures.'

## Judgment

- **Idea:** A comic as a WebGL stage: panels you play instead of pages you turn.
- **Structure / frames:** Interactive comic chapters in one WebGL canvas (WebGL2 per CSV); reading = playing through panels. Named structure: playable comic / panel-stage.
- **Palette + grading (approx hex, inference unless cited):** Illustrated comic palette (*inference*; not measured). Basis-compressed textures keep illustration crisp at low weight.
- **Type:** Comic lettering inside artwork (*inference*); DOM type = title/credit only.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Panel transitions + character interaction (*inference*); 62 draw calls reported (CSV) — draw-call budget as craft. No frame timing.
- **3D / media:** Custom WebGL comic; Basis textures; 62 draw calls (CSV). Illustration-first rendering, not 3D models.
- **Phone (recomposed / shrunk / swapped):** Unknown; comic panels recompose naturally to portrait (*inference*). Not verified.
- **Sound:** Not verified.
- **Signature details:** Comic-as-game hybrid; draw-call discipline (62) as headline stat.
- **Take (technique/structure only):** Draw-call budgeting; Basis/KTX2 for illustrated textures; panel-stage chaptering for story sites.
- **Never take:** Illustrations, characters, story, code. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** threejs-3d-premium (draw-call budget); model-optimisation-phone (Basis textures); motion-and-scroll-storytelling (panel chapters); unique-idea-and-concept (comic-as-stage).
- **Against our rules:** Canvas-only comic hides text from AT/search — pair with transcript/HTML fallback. Weight/fps/reduced-motion not verified.
