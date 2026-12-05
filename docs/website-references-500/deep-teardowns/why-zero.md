# Teardown: Why Zero (https://why.zero.university)

- **Tier (Top-30 list):** Advanced
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** fetch failed (no extractable content); maker case studies used
- **Page title seen:** (canvas-only)
- **Credit line if a technique is used:** "Technique studied from https://why.zero.university (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: threejs;draw-interaction;draco;ktx2; SOTM Sep 2026. 'First screen is one gesture: draw a zero to enter the story.'

## Judgment

- **Idea:** A university that gives no diplomas as frosted glass you must draw on to enter: participation is the argument.
- **Structure / frames:** Six scroll stages joined by five interactive gates (draw zero → dream → shatter → reality stats → origami degree → Zero City). Single virtual-scroll value drives everything; stages are reversible timelines keyed 0–1. Named structure: gated scroll story (stage + gate rhythm).
- **Palette + grading (approx hex, inference unless cited):** Forest green #1C4839 → sea green #70AF9C → mint #D4F6EB gradient; ice edge #C5FFCB; selection #7BE88A; near-black #1F1D1E titles (from maker teardown coverage — third-party measured, label as reported). Grading: single-hue green world, fog + frost.
- **Type:** Story sentences are NOT DOM text: drawn into one 3072×3072 texture atlas, each word a rectangle in 3D (coverage). Type as geometry — striking, inaccessible by default.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Custom virtual scroll (wheel×35, touch×80, 7.5% chase per frame, coverage); GSAP 3.15 + SplitText/CustomEase, no ScrollTrigger/Lenis. Frost trail in quarter-res render target, refreezes. No frame timing by us.
- **3D / media:** Three.js r160; GLB hands/glass/tunnel/clouds; GPU textures (KTX2/Draco per CSV); matcap hand shader (v3 after 4-light v1 and baked-texture v2 — coverage); 1.5 GB source → ~10 MB shipped, 50–60fps on budget Android (maker claim, not verified by us).
- **Phone (recomposed / shrunk / swapped):** Designed for cheap ageing Android phones (maker constraint); same gated story, touch-draw entry. Real-device behaviour not verified by us.
- **Sound:** Howler: 4 ambient beds + 10 sounds (coverage). Entry gesture doubles as audio unlock — good pattern. Autoplay not verified.
- **Signature details:** Draw-a-zero door (also the preloader — loads behind ice, no progress bar); degree folded into origami with visitor's name; stage ruler.
- **Take (technique/structure only):** Gate rhythm (stage→gate→stage); gesture-as-door + preloader; single virtual-scroll source of truth; matcap over real lights; budget-first asset pipeline (1.5GB→10MB).
- **Never take:** Hands/models, copy, atlas art, code, brand. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** motion-and-scroll-storytelling (gated stages, virtual scroll); threejs-3d-premium (matcap, atlas text warning); model-optimisation-phone (budget pipeline); sound-design (gesture unlock); accessibility-and-reduced-motion (atlas-text risk).
- **Against our rules:** Text-in-texture breaks accessibility/SEO — our version keeps DOM text. ~10 MB still over PREMIUM budget; reduced-motion handling not verified. fps claims are maker's, not ours.
