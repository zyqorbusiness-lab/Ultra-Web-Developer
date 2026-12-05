# Teardown: Abhishek Jha (https://abhishekjha.me)

- **Tier (Top-30 list):** Simple
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (99 lines)
- **Page title seen:** Abhishek Jha — Designer and Developer
- **Credit line if a technique is used:** "Technique studied from https://abhishekjha.me (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: portfolio;3d-hero;minimal. 'Restrained single 3D object hero with small type.'

## Judgment

- **Idea:** A designer as a benchmark: 'Don't settle for just another website. When you can be the benchmark.'
- **Structure / frames:** Oval-badge hero (name/role as SVG ovals) → marquee ('independent creative visual designer based in india' repeated) → About (video) → What I do → Philosophy → Playbook (type explorations) → benchmark closer with wave/shape SVGs. Named structure: badge hero + marquee + philosophy chapters.
- **Palette + grading (approx hex, inference unless cited):** Bold poster palette (*inference*; not measured); SVG motifs (asterisks, waves, ovals) as graphic system.
- **Type:** Oversized display with SVG badge type; marquee as type-motion; 'Crafting, Unforgettable, Digital, Experiences' comma-paced headline.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Marquee scroll + scroll reveals + hero video (MP4 in fetch); restrained single 3D object hero per CSV ('3d-hero' tag — not visible in text fetch, *inference*). No frame timing.
- **3D / media:** SVG system (ovals/infoboxes/motifs/waves) + MP4 video + photos; possible light 3D hero object (CSV) unverified in fetch.
- **Phone (recomposed / shrunk / swapped):** Separate mobile SVG variants seen in assets (oval_mobile, infobox_mobile, motif3mob) — deliberate phone art direction, recomposed not shrunk.
- **Sound:** None detected.
- **Signature details:** Oval name badges; asterisk motifs; 'Functionality is the foundation, the floor through which design cannot fall.'
- **Take (technique/structure only):** SVG badge/motif system; marquee identity line; philosophy chapter; separate mobile art-direction assets; benchmark closer.
- **Never take:** Copy, SVGs, photos/video, brand. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** typography-premium (badge type, marquee); layout-grid-spacing (philosophy chapters); responsive-phone-pc-parity (mobile asset variants); micro-interactions-and-cursor (motif system); components/marquee.
- **Against our rules:** SVG-led = light and crisp; video weight unknown. 3D hero claim (CSV) not verified in fetch. Reduced-motion for marquee not verified.
