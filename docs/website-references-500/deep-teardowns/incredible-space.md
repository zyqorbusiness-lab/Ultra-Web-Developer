# Teardown: Incredible Space (https://www.incredible-space.com/)

- **Tier (Top-30 list):** Advanced
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch minimal (4 lines, Chinese title + tagline)
- **Page title seen:** 不可思议空间 (Incredible Space)
- **Credit line if a technique is used:** "Technique studied from https://www.incredible-space.com/ (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: WebGL;procedural; FWA winner. 'Study procedural WebGL worlds with time-scrub navigation.'

## Judgment

- **Idea:** Impossible architecture as a space you scrub through time: buildings that shouldn't exist, navigable.
- **Structure / frames:** Procedural WebGL worlds with time-scrub navigation (CSV). Tagline in fetch: 建筑·时间·不可能 (Architecture · Time · Impossible). Named structure: time-scrubbed procedural world.
- **Palette + grading (approx hex, inference unless cited):** Procedural architectural palette (*inference*; not measured).
- **Type:** Minimal bilingual UI (*inference*); DOM nearly empty.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Time-scrub navigation (CSV): scroll/drag scrubs world state/time rather than camera alone (*inference*). No frame timing.
- **3D / media:** Procedural WebGL (CSV) — geometry generated, not modelled; impossible-architecture illusions.
- **Phone (recomposed / shrunk / swapped):** Unknown; procedural worlds can scale resolution (*inference*). Not verified.
- **Sound:** Not verified.
- **Signature details:** Impossible architecture as subject; time as navigation axis.
- **Take (technique/structure only):** Procedural generation for architecture chapters; time-scrub interaction pattern; impossible-geometry hero.
- **Never take:** Procedural code/art, brand. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** threejs-3d-premium (procedural worlds); motion-and-scroll-storytelling (time-scrub); unique-idea-and-concept (impossible architecture).
- **Against our rules:** Canvas-only shell (4 lines DOM) fails content rules — borrow scrub pattern inside HTML chapters. All metrics not verified.
