# Teardown: Samsy (samsy.ninja) (https://samsy.ninja)

- **Tier (Top-30 list):** Premium 3D
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** fetch failed (no extractable content — full-canvas site); coverage only
- **Page title seen:** (none — canvas-only)
- **Credit line if a technique is used:** "Technique studied from https://samsy.ninja (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: webgl;game-world;portfolio;no-html-links. 'Full-screen WebGL game-world portfolio with a glowing robot hero.'

## Judgment

- **Idea:** A creative technologist as a neon cyberpunk city you walk through in first person.
- **Structure / frames:** Full-screen WebGL/WebGPU game world; no HTML links (CSV tag 'no-html-links'); portfolio discovered by exploration. Named structure: first-person explorable city.
- **Palette + grading (approx hex, inference unless cited):** Neon cyberpunk: glowing robot hero, holographic interfaces, Japanese design elements (coverage). Approx dark ground + cyan/magenta neon (*inference*, not measured).
- **Type:** Holographic in-world type (*inference*); no DOM type to measure.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** First-person movement; 120+ FPS claimed by coverage for WebGPU — third-party claim, *not verified by us*. No frame timing.
- **3D / media:** WebGPU-powered cityscape (coverage); real-time rendering showcase. Fallback for non-WebGPU browsers unknown.
- **Phone (recomposed / shrunk / swapped):** Unknown; first-person controls need touch joysticks — not verified. Assume desktop-first.
- **Sound:** Not verified.
- **Signature details:** Glowing robot hero; city-as-portfolio; WebGPU as headline technology.
- **Take (technique/structure only):** WebGPU progressive enhancement (WebGPU where available, WebGL fallback); first-person hero chapter; neon-on-dark grading discipline (one glow family).
- **Never take:** City models, robot, code, art. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** threejs-3d-premium (WebGPU path); performance-desktop-max-and-mobile (fps budget honesty); unique-idea-and-concept (city-as-portfolio).
- **Against our rules:** No-HTML-links breaks findability/SEO/accessibility outright — never copy that; borrow rendering technique inside an HTML shell. All performance claims unverified by us.
