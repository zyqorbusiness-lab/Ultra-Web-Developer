# Cartier Watches & Wonders 2025 - coverage

**Awwwards:** https://www.awwwards.com/sites/cartier-watches-wonders-2025 - Site of the Month (its Site of the Day date is Aug 18, 2025, verified on its Awwwards page; SOTD score 7.64/10)
**Live site:** https://cartier-waw-0225.dev.60fps.fr/ (the URL the Awwwards "Visit Site" button points to - a development build on the agency 60fps's dev host, not a cartier.com domain)
**Covered on:** 6 Dec 2026, desktop 1920x993, Chrome (cloud browser)
**Credits:** Made by [Immersive Garden](https://www.awwwards.com/immersive-garden/), [60fps](https://www.awwwards.com/60fps/) and [mooders-musicandsoundesign](https://www.awwwards.com/mooders/) (all per the Awwwards listing). Awwwards highlights: Content Pages, 3D Universes, Products Interaction. Tags include Web & Interactive. Screenshots in `screenshots/` are of the live site, taken for study with credit.

## What it is

Cartier's digital pavilion for the Watches & Wonders 2025 fair: a French-language 3D walkthrough of a virtual Cartier gallery presenting the year's novelties. Fully canvas-rendered (no DOM content), with a soundscape (SON toggle) by mooders.

## Views captured

1. **Gallery hero** (`screenshots/01-gallery-hero.png`): a photoreal 3D boutique interior in warm beige - rounded arch niches, coffered ceiling, soft spot lighting and floating dust particles - with monumental extruded letters "WATCHES & WONDERS" standing in the middle of the room, each glyph a white tile with a fine gold inline drawing its outline. Chrome is minimal: "Cartier PRESENTE" script top-center, "SON" (sound) top-left, "DEFILER" (scroll) cue bottom-center.

## Animation / motion notes

- **Monument type as architecture**: the title is not overlaid text but physical letterforms standing in the 3D room - typography you walk around.
- **3D Universes** (Awwwards highlight): multiple 3D rooms/universes beyond the entry gallery - not reached (see Unverified).
- Ambient particle dust and light shimmer visible in stills; scroll-driven camera path unverified.

## Design / UI / UX notes

- **The boutique IS the site**: instead of photography of a pavilion, Cartier builds the pavilion in WebGL - luxury transposed by rebuilding its codes (arch, coffer, spotlight, beige stone) rather than pasting campaign imagery.
- **Near-zero chrome**: three micro-labels (SON, PRÉSENTE, DÉFILER) in French - the confidence of a brand that needs no menu in its lobby.
- **Sound as a first-class layer**: a dedicated sound-design credit (mooders) and a persistent SON toggle - the experience is scored like a film.

## Unverified

- Everything past the entry gallery: the experience did not advance in the cloud browser. Synthetic wheel events, native scroll (body is exactly viewport-height, fixed), the scroll action, drag gestures and clicking the DEFILER cue all left the hero unchanged - progression likely requires real user-gesture audio unlock or simply stalled in this environment. The renderer also crashed twice on first load (recovered on a fresh lease).
- Exact SOTM month name (archive position 15; SOTD Aug 18, 2025 verified). Content Pages and Products Interaction highlights, product views, English version, mobile, reduced-motion.
