# Teardown: ORVAE (https://orvae.undreamstudio.com)

- **Tier (Top-30 list):** Premium 3D
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (26 lines, chapter copy in DOM)
- **Page title seen:** ORVAE — Where Vision Becomes Legacy
- **Credit line if a technique is used:** "Technique studied from https://orvae.undreamstudio.com (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: architecture;scroll-camera; FWA winner. 'Cinematic scroll camera through chaptered 3D architecture.'

## Judgment

- **Idea:** An investment firm as a five-chapter journey above the clouds: patience made visible as altitude.
- **Structure / frames:** Five named chapters in DOM (Vision→First Step→Endurance→Doors→Never Been Built) + About. Scroll camera through chaptered 3D architecture per CSV. Named structure: cinematic scroll-camera chapters with HTML copy underneath.
- **Palette + grading (approx hex, inference unless cited):** Sky/cloud palette (*inference*: 'above the clouds'); not measured. Grading likely airy, high-key, architectural — label inference.
- **Type:** Editorial serif/grotesk mix not confirmed in text fetch — *inference* only. Chapter titles carry the hierarchy.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Scroll-scrubbed camera flight between chapters (*inference* from CSV 'scroll-camera'). No frame timing.
- **3D / media:** WebGL + three.js stated on page; concept project by Undream Studio. Architecture scenes, presumably GLB + baked light (*inference*).
- **Phone (recomposed / shrunk / swapped):** Unknown — cinematic camera paths usually recompose (vertical FOV) rather than shrink; not verified.
- **Sound:** None detected in text fetch.
- **Signature details:** Chapter titles as investment philosophy; 'above the clouds' single metaphor held for five chapters.
- **Take (technique/structure only):** Five-chapter scroll-camera structure with DOM copy; one metaphor sustained across chapters; concept-project framing (show the idea before the client exists).
- **Never take:** Architecture models, copy, brand. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** motion-and-scroll-storytelling (scroll camera chapters); threejs-3d-premium; unique-idea-and-concept (sustained metaphor).
- **Against our rules:** Cinematic 3D without HTML fallback would break SEO/accessibility — this one keeps copy in DOM, follow that. Weight/reduced-motion/fps not verified.
