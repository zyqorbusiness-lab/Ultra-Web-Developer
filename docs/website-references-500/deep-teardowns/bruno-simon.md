# Teardown: Bruno Simon (https://bruno-simon.com)

- **Tier (Top-30 list):** Premium 3D
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (170 lines, controls + stack disclosed on page)
- **Page title seen:** Bruno's
- **Credit line if a technique is used:** "Technique studied from https://bruno-simon.com (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: threejs;webgpu;rapier-physics;drivable-portfolio;game; SOTM. 'Drivable 3D island portfolio with physics car and weather cycle.'

## Judgment

- **Idea:** A portfolio as a drivable toy island: you learn the person by driving through their world.
- **Structure / frames:** One 3D island world; portfolio content placed as discoverable zones (projects, about, secrets). Full control scheme published on page (WASD/arrows, boost, jump, honk, hydraulics, map, whispers). Behind-the-scenes page discloses stack. Named structure: drivable world + diegetic content zones.
- **Palette + grading (approx hex, inference unless cited):** Warm, playful low-poly island palette (*inference*; not measured). Grading: sunny, saturated toy colours — joy as brand.
- **Type:** Amatic SC (display, hand-drawn) + Nunito (body) — disclosed on page (Google Fonts). Friendly, rounded, anti-corporate pairing.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Physics driving (Rapier) with boost/brake/jump; camera drag/zoom; touch + gamepad schemes all documented. Motion is player-driven, not scroll-driven. No frame timing; feel is *inference* from controls list.
- **3D / media:** Three.js (WebGL + WebGPU via TSL per page); Rapier physics; Howler audio; Blender-built world; source + Blender files MIT on GitHub per page. Weather cycle per CSV.
- **Phone (recomposed / shrunk / swapped):** Recomposed controls: one-finger drive, two-finger camera, tap-to-jump documented on page — deliberate phone scheme, not shrink. Performance on real phone not verified.
- **Sound:** Custom music by Kounine (CC0 per page) + Howler; mute key (L) documented — opt-out present. Autoplay behaviour not verified.
- **Signature details:** Honk + hydraulics as personality; whispers (visitor messages in-world); achievements/rewards; 'don't break anything' tone.
- **Take (technique/structure only):** Drivable-world portfolio shape; diegetic content (projects as places); full input parity (keyboard/touch/gamepad); open stack disclosure as trust device.
- **Never take:** Island models, music (even CC0 — credit + originality), copy, game code beyond MIT terms without reading licence. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** threejs-3d-premium (physics world); micro-interactions-and-cursor (input parity); sound-design (Howler pattern); motion-graphics-blender (Blender→web pipeline).
- **Against our rules:** A game portfolio fails client-site rules (findability, SEO, conversion) — borrow for creative portfolios only, always with HTML index fallback. Weight/fps not verified.
