# GQ & AP The Extraordinary Lab - coverage

**Awwwards:** https://www.awwwards.com/sites/gq-ap-the-extraordinary-lab - Site of the Month (its Site of the Day date is Mar 26, 2026, verified on its Awwwards page; SOTD score 7.74/10)
**Live site:** https://www.gq.com/sponsored/story/the-extraordinary-lab - "The Extraordinary Lab", a GQ x Audemars Piguet sponsored story
**Covered on:** 6 Dec 2026, desktop 1920x993, Chrome (cloud browser)
**Credits:** Made by [Immersive Garden](https://www.awwwards.com/immersive-garden/) (INT) for GQ (Conde Nast) x Audemars Piguet (the RD Series watches). Awwwards lists Nuxt.js / Blender / WebGL / 3D / Gestures. Story told by Cam Wolf (GQ watch editor) and J Balvin (AP collector). Screenshots in `screenshots/` are of the live site, taken for study with credit. The renderer crashed once on first load (heavy WebGL); recovered on reload.

## What it is

A scroll-driven 3D film: a dark "extraordinary lab" that opens as a blueprint archive tunnel (AP's heritage: pocket watches, handwritten French ledgers, technical drawings) and transitions into bright product chapters for the RD Series concept watches, narrated as captions ("CAM WOLF GQ'S WATCH EXPERT: ...", "J BALVIN AP COLLECTOR: ..."). Sound-gated entry ("CLICK ANYWHERE TO ENABLE SOUND"); body is fixed (993px) - progress is driven entirely by wheel/gesture.

## Views captured (fixed-body experience, wheel-driven)

1. **Hero gate** (`screenshots/hero-gate.png`): black void with a curved wall of faint blueprint projections, chromatic-aberration glitch type "THE EXTRAORDINARY LAB", GQ x AP lockup, narrator credit, sound-gate button, headphone hint.
2. **Archive tunnel** (`screenshots/archive-tunnel.png`): inside the 3D blueprint space - wireframe tables, floating pocket-watch scan, handwritten archive documents pinned in perspective.
3. **Blueprint table** (`screenshots/blueprint-table.png`): dolly down to a lit table with watch-movement schematics; heritage documents (dated 1892) on the walls.
4. **Intro theater** (`screenshots/intro-theater.png`): a dawn-gradient curved projection wall over a dark reflective floor; "Let's go." narration and SKIP INTRO; GQ x AP header + SOUND control persist.
5. **White lab - the watch** (`screenshots/white-lab-watch.png`): chapter "I AUDEMARS PIGUET DNA" - white infinity void with black organic blobs (chromatic glitch edges), the steel RD watch on a black pedestal, floating blueprint cards, "+ CLICK TO EXPLORE" hotspot markers, caption "It pushes. What a concept watch can be."
6. **Design & User Experience chapter** (`screenshots/design-chapter.png`): chapter II - close product shot on a hexagonal plinth, J Balvin caption ("Not to mention how the new pusher feels,"), audio-waveform ribbon running along the floor (a live waveform of the narration), roman-numeral chapter nav bottom.
7. **Innovation chapter** (`screenshots/innovation-chapter.png`): chapter III - dark tunnel of neon arches, a floating x-ray hologram of the movement, "You can tell they spent five years developing this watch," - ends with "CONTINUE THE JOURNEY".

## Animation / motion notes

- **Wheel-driven dolly, no document scroll**: `scrollY` stays 0; the whole story is a camera path through 3D scenes, scrubbed by wheel events (verified by dispatching wheel events - the scene advances).
- **Gated entry with sound**: the sound gate is also the consent gesture for autoplay audio; narration is voiced (subtitles on screen) with a live audio waveform rendered in-scene.
- **Chapter structure**: roman-numeral chapters (I DNA, II Design & UX, III Innovation) in a persistent bottom nav, with "CONTINUE THE JOURNEY" transitions between worlds (archive -> theater -> white lab -> neon tunnel).
- **Hotspots**: "+ CLICK TO EXPLORE" markers hang in the 3D space (not exercised).
- **Chromatic-aberration/glitch treatment** on type and silhouette edges - the "lab" signature.

## Design / UI / UX notes

- **Sponsored content as cinema**: a GQ x AP advertorial that behaves like an immersive film - narration, chapters, sound design, skip-intro. The editorial credit (named journalists/talent) sits in the experience, not in a banner.
- **Heritage -> product arc**: blueprint archive (past) physically transitions into the bright lab (present RD Series) - the scroll path IS the brand story.
- **Restraint in chrome**: only GQ x AP lockup, SOUND toggle and chapter nav persist; everything else is the scene.
- **Honest friction**: sound gate, skip-intro, and BACK button - the immersive tropes done with the usual exits kept visible.

## Unverified

- Exact SOTM month name (archive position 8; SOTD Mar 26, 2026 verified).
- Hotspot ("CLICK TO EXPLORE") content, sound-on behaviour, waveform sync accuracy, gesture/touch navigation, end-of-journey destination beyond "CONTINUE THE JOURNEY", timings/easings.
- Mobile layout, reduced-motion handling, fallback for no-WebGL, performance on low-end devices (renderer crashed once on load in the cloud browser).
