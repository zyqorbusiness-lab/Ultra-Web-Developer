# Teardown: Sleep Well Creative (https://sleep-well-creatives.com/)

- **Tier (Top-30 list):** Advanced
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (343 lines, full chapter copy)
- **Page title seen:** Sleep Well Creatives
- **Credit line if a technique is used:** "Technique studied from https://sleep-well-creatives.com/ (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: threejs;gsap-scrolltrigger;scroll-scenes;illustrated-3d;webflow; SOTD 2026-01-28. 'Hand-painted flat-shaded 3D scenes acting out each text chapter on scroll.'

## Judgment

- **Idea:** Sleep science as a bedtime story for creatives: each chapter acted out by a hand-painted 3D scene.
- **Structure / frames:** Seven numbered chapters (01 Luxury → 02 Beat → 03 Clock → 04 Balance → 05 Blue Glow → 06 Layers → 07 Redesign) + 'Find the sleeping Insights' 1–6 collectible layer + 6-tip finale. Enter Site gate with loading + audio. Named structure: numbered editorial chapters + collectible side-quest.
- **Palette + grading (approx hex, inference unless cited):** Night palette: deep blues/purples with warm lamp accents (*inference* from chapter themes + texture names; not measured). Grading shifts per chapter (blue-light chapter literally grades blue).
- **Type:** Big editorial display ('WELL / CREATIVE' split) + numbered mono-ish labels (01–07, 00/06 counter). Sizes not measured.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** GSAP ScrollTrigger scroll-scenes (CSV): flat-shaded 3D scenes act out each text chapter on scroll. Audio loop + video note present. No frame timing; durations *inference*.
- **3D / media:** Three.js illustrated 3D (hand-painted flat-shaded, CSV) on Webflow; WebP textures (tunnel/floor/lamp seen in assets); MP3 loop + WebM video note.
- **Phone (recomposed / shrunk / swapped):** Webflow responsive base; 3D scenes presumably simplified on phone (*inference*). Chapter copy fully in DOM — phone-safe.
- **Sound:** Opt-in at door: 'Enter Site' + Play insight + MP3 loop (seen in fetch) — model behaviour for our rules.
- **Signature details:** 00/06 insight counter; 'Blue light is the new midnight sun' chapter grading; tips as numbered finale.
- **Take (technique/structure only):** Numbered chapter system with progress counter; collectible insight layer; per-chapter colour grading; Enter-gate for audio; DOM copy + 3D illustration pairing.
- **Never take:** Illustrations/models, copy, audio, brand. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** motion-and-scroll-storytelling (scroll-scenes); colour-systems (per-chapter grading); sound-design (Enter gate); typography-premium (numbered editorial); threejs-3d-premium (flat-shaded illustration style).
- **Against our rules:** Strong rule fit (DOM copy, opt-in sound). Webflow+Three.js weight unknown; reduced-motion not verified. fps not verified.
