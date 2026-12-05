# Teardown: Active Theory (https://activetheory.net)

- **Tier (Top-30 list):** Premium 3D
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** fallback-only ('Your browser is not supported' in text fetch)
- **Page title seen:** Not Supported
- **Credit line if a technique is used:** "Technique studied from https://activetheory.net (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: game-engine architecture; asset streaming; scene management. 'Stay fast while doing a lot: streaming and scene management at campaign scale.'

## Judgment

- **Idea:** A creative studio as a game engine you step inside: the site is the demo reel, running live.
- **Structure / frames:** Engine-style navigation: you move through 3D environments (LA/Amsterdam offices per coverage) rather than scrolling sections; case studies as places; AI-chat navigation per coverage. Named structure: navigable engine world.
- **Palette + grading (approx hex, inference unless cited):** Dark, cinematic, particle-rich (*inference* from coverage; not measured). Grading: filmic, high-contrast.
- **Type:** Kinetic/flickering type inside WebGL (*inference* from coverage). DOM type minimal.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Cursor/scroll/drag-driven cinematic motion; GPGPU particles + fluid simulation per reverse-engineering coverage (*inference*, third-party claim). No frame timing by us.
- **3D / media:** Proprietary Hydra WebGL/WebGPU framework; asset streaming + scene management at campaign scale (CSV/coverage). Zero-GC scratchpad pools + GPGPU particle textures claimed by third-party analysis — treat as *inference*, not verified by us.
- **Phone (recomposed / shrunk / swapped):** Multi-device sync claimed (CSV); phone behaviour not verified. Engine sites typically swap to lighter scenes — label inference.
- **Sound:** Not verified.
- **Signature details:** Site-as-engine proof; interaction teaches itself (hover light-ups, no instructions); office-as-world.
- **Take (technique/structure only):** Asset streaming + scene management discipline; allocation-free render loop habits (scratchpad reuse); interaction-as-navigation for hero chapter only.
- **Never take:** Hydra code, environments, case-study assets, brand. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** threejs-3d-premium (streaming/scene mgmt); performance-desktop-max-and-mobile (zero-GC habits); premium-tiers (campaign-scale scoping).
- **Against our rules:** Engine-scale builds exceed NORMAL/ADVANCED budgets and our static-file rule; extract habits, not architecture. Everything performance-related not verified by us.
