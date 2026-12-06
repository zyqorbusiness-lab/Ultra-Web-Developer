# Bruno's Portfolio - coverage

**Awwwards:** https://www.awwwards.com/sites/brunos-portfolio - Site of the Month (its Site of the Day date is Jan 21, 2026, verified on its Awwwards page; SOTD score 8.11/10)
**Live site:** https://bruno-simon.com/
**Covered on:** 6 Dec 2026, desktop 1920x993, Chrome (cloud browser)
**Credits:** Made by [Bruno Simon](https://www.awwwards.com/brunosimon/) (per the Awwwards listing: development and design, Bruno Simon). Tags on the listing: Games, WebGL, GSAP, Three.js. Screenshots in `screenshots/` are of the live site, taken for study with credit.

## What it is

Bruno Simon's portfolio is a playable WebGL driving game: you drive a small off-road car around a low-poly 3D world where the portfolio content (projects, about, contact) lives as physical places you drive to. This iteration opens on a dark synthwave-flavoured void with a glowing diorama "park" island, and a click-to-start gate before the game begins.

## Views captured

1. **Loader - dark grid + glowing ring** (`screenshots/01-loader-grid-ring.png`): near-black blue field with a faint perspective grid of small cross marks; a glowing ring loader at center. No percentage text visible in capture.
2. **Car materializing** (`screenshots/02-car-materializing.png`): the off-road car fades into existence inside the ring with a purple/blue energy glow - the loading sequence ends by materializing the player's car, not by cutting to a menu.
3. **Start gate - diorama island** (`screenshots/03-start-gate-diorama.png`): the loaded state. A circular diorama floats on the dark grid: warm orange ground, a red voxel-style off-road car under a cherry-pink tree, wooden bench, lamppost, low-poly pines and rocks. Handwritten white text "CLICK TO START" with a hand-drawn arrow and a small speaker icon (sound toggle). A constellation sparkle sits top-right. Top-right corner has two small red-bordered square buttons (menu and profile/info icons).
4. **Start gate - closeup** (`screenshots/04-start-gate-closeup.png`): same state, tighter view of the diorama and the handwritten gate text.

## Animation / motion notes

- **Loader-as-summoning**: the loader is a glowing ring that summons the car with an energy-glow materialization - the loading screen is already the game's world, so there is no seam between "loading" and "playing".
- **Diorama-on-a-void**: the start screen is a tiny staged island on an infinite dark grid. The infinite grid signals "there is a big world here" while the island keeps the opening composition tight.
- **Click-to-start gate**: required for Web Audio autoplay policies; the handwritten text + drawn speaker icon turns a browser constraint into part of the hand-made art direction.
- In-world driving physics, project stops and UI after the start gate: not captured this pass (gate clicked but the in-game state was not screenshotted before coverage closed).

## Design / UI / UX notes

- **The portfolio IS the game**: navigation is driving. This is the strongest "make the medium the message" pattern in the SOTM set - the site demonstrates the developer's skill (WebGL/Three.js game work) by being the work.
- **Hand-written UI on a 3D canvas**: the only text on the start screen is a hand-drawn "CLICK TO START" - no HTML overlay UI, which keeps the world feeling authored rather than templated.
- **Restrained chrome**: two small icon buttons top-right are the only persistent UI - everything else waits until you're inside the game.
- **Voxel/low-poly art direction with glow accents**: the pink tree and orange diorama against the dark blue grid is a high-contrast, instantly recognizable palette.

## Unverified

- Exact SOTM month name (archive position 10; SOTD Jan 21, 2026 verified).
- Post-gate gameplay: driving controls, project-station layout, menu/profile button contents, sound behaviour.
- Mobile experience, performance budgets, reduced-motion handling.
