# Teardown: Lando Norris (https://landonorris.com)

- **Tier (Top-30 list):** Premium 3D
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (220 lines, Webflow CDN assets)
- **Page title seen:** McLaren Formula 1 Driver — Lando Norris
- **Credit line if a technique is used:** "Technique studied from https://landonorris.com (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: threejs;webgl;scroll-storytelling;rive;draco-glb; SOTY 2025. 'One live 3D helmet scene carried by a Webflow page with Rive micro-motion.'

## Judgment

- **Idea:** A driver's career as a helmet hall of fame you scroll through: the helmet is the trophy cabinet.
- **Structure / frames:** Long readable page (Webflow) with one live 3D helmet hero carried by HTML chapters: hero/next-race → message → On Track → Off Track → Helmets Hall of Fame (year-by-year) → Store → Partners. Persistent nav + 'tap to lock / back to scroll' mode switch between 3D inspection and page scroll.
- **Palette + grading (approx hex, inference unless cited):** McLaren papaya/orange + lime signature accent on dark/neutral ground (inference from imagery alt text + lime signature asset). Approx accent lime #D4FF3F (inference, not measured), papaya #FF8000 (inference). Grading: high-contrast sport photography, lime used sparingly as signature.
- **Type:** Bold condensed display for OFF/TRACK + year labels; grotesk body. Display scale not measured in this pass.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Scroll storytelling with Rive micro-motion per CSV tags; helmet 3D responds to pointer/drag in locked mode (*inference* — not frame-timed). Helmet cards use base/hover image pairs (seen in asset list) for hover swap.
- **3D / media:** One Three.js/WebGL helmet scene (Draco GLB per CSV) inside a Webflow page; Rive for micro-motion; WebP photography elsewhere. 3D is one chapter, not the whole site — keeps page crawlable.
- **Phone (recomposed / shrunk / swapped):** Shrunk/recomposed hybrid (*inference*): mobile text SVG variant seen in assets suggests deliberate phone art direction, not just shrink. 3D lock mode needs touch equivalent — not verified on device.
- **Sound:** None detected in text fetch.
- **Signature details:** Helmet Hall of Fame year archive; lime signature as graphic device; lock-to-inspect 3D mode.
- **Take (technique/structure only):** One 3D hero object inside an otherwise HTML story; base/hover paired imagery for archive grids; lock/inspect mode that hands control back to scroll.
- **Never take:** Helmet designs/photos, McLaren/Lando branding, copy, Rive/3D assets. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** threejs-3d-premium (single-object hero); motion-and-scroll-storytelling (scroll story + inspect mode); interactive-product-configurator (object inspection pattern).
- **Against our rules:** Webflow + WebGL weight unknown in this pass; reduced-motion handling not verified. Keep HTML-first so content survives without WebGL. fps/real-phone/real-GPU not verified.
