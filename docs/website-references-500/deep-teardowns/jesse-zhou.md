# Teardown: Jesse Zhou (Jesse's Ramen) (https://jesse-zhou.com)

- **Tier (Top-30 list):** Premium 3D
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** loader-only in text fetch ('Cooking Your Ramen… %') + maker case study
- **Page title seen:** Jesse's Ramen
- **Credit line if a technique is used:** "Technique studied from https://jesse-zhou.com (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: Three.js; GSAP; postprocessing; baked lighting diorama; HM 2022. 'Bake lighting in Blender into one texture so browser draws warm diorama without calculating lights.'

## Judgment

- **Idea:** A developer portfolio as a cyberpunk ramen shop: projects are drinks in the vending machine.
- **Structure / frames:** Single diorama room behind a START gate; content is diegetic — big screen (About/Skills/Experience tabs), vending machine (projects as bottles), arcade cabinet (credits). Camera moves between stations via GSAP. Named structure: diorama room + diegetic UI stations.
- **Palette + grading (approx hex, inference unless cited):** Warm neon cyberpunk: pink/blue neon glow on dark shop (*inference* from case study; not measured). Grading: baked warm light + bloom neon.
- **Type:** Hand-lettered START prompt + in-world screen type (*inference*). DOM type minimal (loader text only in fetch).
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** GSAP camera moves between stations; fans/dish idle animation; hologram shader element (case study). No frame timing.
- **3D / media:** Vanilla three.js + GSAP + Howler + postprocessing (bloom); every model Blender-built by maker; lighting baked into textures so browser calculates no lights (case study); KTX2/Basis textures per coverage; matcap for metal fans/dish.
- **Phone (recomposed / shrunk / swapped):** Optimised for mobile+desktop per maker; diorama recomposes via camera FOV (*inference*). Real-phone fps not verified.
- **Sound:** Howler sound (case study); START gate implies opt-in entry — good pattern. Autoplay not verified.
- **Signature details:** Vending-machine projects; 'Cooking Your Ramen…' loader as brand moment; baked-light warmth.
- **Take (technique/structure only):** Baked lighting in Blender → one texture, zero runtime lights; diegetic UI (content inside the world); START gate as sound/consent door; single-room diorama scope.
- **Never take:** Shop models, neon art, copy, code (check repo licence before any reuse). (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** threejs-3d-premium (baked-light diorama); motion-graphics-blender (bake pipeline); model-optimisation-phone (KTX2); sound-design (START gate).
- **Against our rules:** Diorama portfolios hide content from search/AT — always pair with HTML résumé fallback. Weight not verified; bloom cost on phones is the risk.
