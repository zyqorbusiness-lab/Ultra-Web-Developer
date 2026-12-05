# Teardown: Lusion v3 (https://lusion.co)

- **Tier (Top-30 list):** Premium 3D
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (29 lines); cross-ref examples/lusion-co.md measured 30 Oct 2026
- **Page title seen:** Lusion - Award Winning 3D and Interactive Web Studio
- **Credit line if a technique is used:** "Technique studied from https://lusion.co (inspiration only, nothing copied)."

> Cross-reference: finished measured card at `skills/award-site-teardown-method/examples/lusion-co.md` (30 Oct 2026). This card adds a fresh text-fetch pass (2026-12-04) and does not copy that text; measured numbers below cite the earlier run and are labelled as such.

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: threejs;shaders;bloom;particles;cursor-reactive; SOTY 2023. 'Real-time 3D studio scene that reacts to the cursor in the first second.'

## Judgment

- **Idea:** A 3D studio as a box of glossy toy parts you can push around: touchable 3D is the pitch.
- **Structure / frames:** One framed stage (rounded dark viewport in pale page frame) with short statement above; scroll moves scene, not page (prior card). Text fetch confirms statement → featured work → approach chapters in DOM. Named structure: framed stage hero.
- **Palette + grading (approx hex, inference unless cited):** Pale canvas #F0F1FA frame, black ink, saturated blue #0016EC on minority of parts (prior measured card). Grading: clean studio light, one loud colour.
- **Type:** Aeonik display (144px desktop / 105px phone prior) + IBM Plex Mono / LusionMono labels. Grotesk + mono system.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Pointer-reactive drifting parts, damped easing (*inference* from stills + prior idle-motion measurement). Showreel MP4 present (prior).
- **3D / media:** Three.js WebGL2 full-viewport; matcap .exr + .webp normal maps for gloss without heavy lighting (prior card); bloom/particles/cursor-reactive per CSV.
- **Phone (recomposed / shrunk / swapped):** Recomposed: same scene/fonts in tall frame, display 105px, weight −19% (prior card).
- **Sound:** End-sound .ogg loaded (prior); door opt-in not verified — check before borrowing.
- **Signature details:** Rounded viewport frame; mono '+' corner marks; single blue discipline.
- **Take (technique/structure only):** One framed stage per hero; matcap materials for cheap gloss; one loud colour on few objects; mono label system.
- **Never take:** Shapes/models, Aeonik (commercial), copy, reel. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** threejs-3d-premium (matcap option); colour-systems R1 (small palette, one loud accent); typography-premium (grotesk+mono).
- **Against our rules:** Prior 20.4 MB far over PREMIUM budget; no reduced-motion CSS found previously. Technique yes, weight no. fps/real-phone/real-GPU not verified.
