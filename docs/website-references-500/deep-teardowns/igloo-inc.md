# Teardown: Igloo Inc (https://www.igloo.inc)

- **Tier (Top-30 list):** Premium 3D
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** fallback-only (WebGL2 gate in text fetch); cross-ref examples/igloo-inc.md measured 30 Oct 2026
- **Page title seen:** Igloo Inc.
- **Credit line if a technique is used:** "Technique studied from https://www.igloo.inc (inspiration only, nothing copied)."

> Cross-reference: finished measured card at `skills/award-site-teardown-method/examples/igloo-inc.md` (30 Oct 2026). This card adds a fresh text-fetch pass (2026-12-04) and does not copy that text; measured numbers below cite the earlier run and are labelled as such.

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: threejs;scroll-camera;ice-shaders;ktx2;draco;sound; SOTY 2024. 'Scroll-driven camera through one frozen 3D world of ice-block projects.'

## Judgment

- **Idea:** An incubator as an igloo assembled block by block on a frozen mountain: the shelter you build is the company you grow.
- **Structure / frames:** One continuous 3D scene; scroll advances camera through block-assembly chapters rather than DOM sections. HUD text pinned to four corners persists across chapters. Named structure: full-bleed pinned scene + corner HUD (layout-grid-spacing).
- **Palette + grading (approx hex, inference unless cited):** Cold snow greys with warm white glow from inside blocks; effectively monochrome, light is the accent. Approx canvas #A0A5B1 (from 30 Oct measured card), glow near-white #FFFFFF. Grading: desaturated cold exterior vs warm interior contrast.
- **Type:** Tiny pixel-like HUD type in corners; pixel wordmark top-left. Type is interface, scene is hero. No webfont reported in prior measurement (bitmap/SVG/in-scene inference).
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Scroll-tied camera + block lift/settle; idle animation measured in prior run. Durations not frame-timed in this pass — *inference* from prior card + stills. Easing feel: damped settle.
- **3D / media:** Three.js WebGL2; GPU-compressed .ktx2 textures throughout (normal/colour/data/volume) per prior measurement; Draco geometry per CSV tags. Fallback is WebGL2-required gate (seen in text fetch).
- **Phone (recomposed / shrunk / swapped):** Recomposed: same scene + HUD reframed for tall viewport, not a separate site (prior card). Weight parity phone≈desktop in prior run.
- **Sound:** Music file fetched (1.5 MB in prior run); opt-in behaviour not verified in this pass — check door before borrowing.
- **Signature details:** Glowing seams between blocks; exploded-assembly reveal; HUD corner system.
- **Take (technique/structure only):** One object assembled by scroll as the story; KTX2 for heavy textures; HUD layer of small type over full-bleed scene.
- **Never take:** Igloo model/terrain, music, HUD copy, brand. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** motion-and-scroll-storytelling (scroll-assembled object); threejs-3d-premium + model-optimisation-phone §5 (KTX2); layout-grid-spacing (corner HUD).
- **Against our rules:** Prior weight 14.0 MB exceeds PREMIUM ≤8 MB own-file budget; no reduced-motion CSS found previously. Borrow technique at budget, not weight. fps/real-phone/real-GPU not verified.
