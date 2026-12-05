# Teardown: 2xA Studio (https://2xa.studio/)

- **Tier (Top-30 list):** Advanced
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (106 lines, manifesto + awards in DOM)
- **Page title seen:** 2xA — Home
- **Credit line if a technique is used:** "Technique studied from https://2xa.studio/ (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: portfolio;generative; FWA winner. 'Study code-driven generative hero systems and playground navigation.'

## Judgment

- **Idea:** A design studio as a running program: the site demonstrates computational design by being one.
- **Structure / frames:** Manifesto-first page: long computational-design essay in DOM → Selected Projects (5) → Awards list. Generative hero systems + playground navigation (CSV). Named structure: manifesto + generative playground.
- **Palette + grading (approx hex, inference unless cited):** Code-driven generative palette — variable by system state (*inference*; not measured). Restraint in DOM chrome so generative output carries colour.
- **Type:** Dense editorial text blocks (essay as design material); grotesk system (*inference*). Type density is the signature.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Generative systems animate continuously (*inference* from 'Generative Code Explorations' heading). No frame timing.
- **3D / media:** Generative/code-driven visuals (canvas/WebGL *inference*); DOM essay fully crawlable — hybrid done right.
- **Phone (recomposed / shrunk / swapped):** Essay recomposes as text; generative hero presumably scales down (*inference*). Not verified on device.
- **Sound:** None detected.
- **Signature details:** Manifesto as homepage; 'Form follows process'; awards as plain list (no logo soup).
- **Take (technique/structure only):** Generative hero system with parameters; manifesto chapter before portfolio; playground navigation (tweak the system live).
- **Never take:** Essay copy, generative code/art, brand. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** unique-idea-and-concept (site-as-system); threejs-3d-premium (generative hero); copywriting-for-premium-sites (manifesto structure); layout-grid-spacing (dense editorial).
- **Against our rules:** Text-heavy DOM is SEO/AT friendly — good fit. Generative weight/fps/reduced-motion not verified; continuous animation needs reduced-motion off-switch.
