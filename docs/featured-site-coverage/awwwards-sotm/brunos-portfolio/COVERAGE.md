# Bruno's Portfolio - coverage

**Awwwards:** https://www.awwwards.com/sites/brunos-portfolio - Site of the Month (its Site of the Day date is Jan 21, 2026, verified on its Awwwards page; SOTD score 8.11/10)
**Live site:** https://bruno-simon.com/
**Covered on:** 6 Dec 2026, desktop 1920x993, Chrome (cloud browser). Second pass same day added post-gate gameplay and menu/map captures.
**Credits:** Made by [Bruno Simon](https://www.awwwards.com/brunosimon/) (per the Awwwards listing: development and design, Bruno Simon). Tags on the listing: Games, WebGL, GSAP, Three.js. Screenshots in `screenshots/` are of the live site, taken for study with credit.

## What it is

Bruno Simon's portfolio is a playable WebGL driving game: you drive a small off-road car around a low-poly 3D world where the portfolio content (projects, about, contact) lives as physical places you drive to. This iteration opens on a dark synthwave-flavoured void with a glowing diorama "park" island, and a click-to-start gate before the game begins. Per the site's own Behind the Scene panel, the world is rendered with Three.js (TSL, supporting both WebGL and WebGPU); this session ran with the renderer set to "WebGL" (visible in the Options panel).

## Views captured

Pre-gate (first pass):

1. **Loader - dark grid + glowing ring** (`screenshots/01-loader-grid-ring.png`): near-black blue field with a faint perspective grid of small cross marks; a glowing ring loader at center. No percentage text visible in capture.
2. **Car materializing** (`screenshots/02-car-materializing.png`): the off-road car fades into existence inside the ring with a purple/blue energy glow - the loading sequence ends by materializing the player's car, not by cutting to a menu.
3. **Start gate - diorama island** (`screenshots/03-start-gate-diorama.png`): the loaded state. A circular diorama floats on the dark grid: warm orange ground, a red voxel-style off-road car under a cherry-pink tree, wooden bench, lamppost, low-poly pines and rocks. Handwritten white text "CLICK TO START" with a hand-drawn arrow and a small speaker icon (sound toggle). Top-right corner has two small red-bordered square buttons (menu and map icons).
4. **Start gate - closeup** (`screenshots/04-start-gate-closeup.png`): same state, tighter view of the diorama and the handwritten gate text.

Post-gate (second pass, no sign-in needed - clicking the gate is enough):

5. **World spawn** (`screenshots/05-world-spawn-bruno-simon-letters.png`): after the gate, the diorama dissolves in a sparkle effect and the camera drops into a warm sunset park. Giant extruded "BRUNO SIMON" letterforms stand on the plaza; the car spawns by a bench with a "FUN WEBSITE!" sign, a map kiosk, lantern posts, wheat-grass beds, cherry trees, water with a wooden dock. A "SERVER CONNECTED" toast sits top-center; menu + map buttons top-right.
6. **Driving** (`screenshots/06-driving-across-letters.png`): the car driving across the giant letters (keyboard input), camera following; a "WATCH GRAVITY FALLS" sign and crates visible - the world is a physics playground with destructible/movable objects.
7. **Crash physics** (`screenshots/07-crash-bowling-physics.png`): the car flipped on its roof after crashing through a giant bowling-pin setup, with a cartoon fireball explosion, scattered pins, a skull-and-shovel pile and a diamond "RESPAWN" prompt (Enter). Crashing has slapstick consequences, matching the site's "please don't break anything!" tagline.
8. **Menu - Bruno's Home** (`screenshots/08-menu-brunos-home.png`): the hamburger opens a two-panel overlay - a diorama thumbnail of the start island plus "BRUNO'S HOME" intro text ("My name is Bruno Simon, and I'm a creative developer... Please drive around to learn more about me and discover the many secrets of this world. And don't break anything!"). A 7-tab icon bar (home, options, controls, achievements, circuit, whispers, help) + close button.
9. **Menu - Controls** (`screenshots/09-menu-controls.png`): input tabs (Mouse Keyboard / Mobile Tablet / Gamepad). Observed key list: WASD or ARROWS move, SHIFT boost, CTRL LEFT or B brake, SPACE jump, ENTER interact, M map, L mute, T post a whisper, R respawn, NUM KEYS/NUM PAD activate hydraulics, LEFT CLICK (DRAG) move camera, H honk.
10. **Menu - Circuit leaderboard** (`screenshots/10-menu-circuit-leaderboard.png`): "CIRCUIT" time-trial leaderboard - top 10 lap times with country flags (best 00:25:958), "Resets in 5h 57m". Combined with the "SERVER CONNECTED" toast and the "Server: Online" option, this confirms networked/shared features exist; how times are submitted or stored was not tested.
11. **Menu - Options** (`screenshots/11-menu-options-renderer-webgl.png`): Audio toggle, Quality (High), "I'm stuck!" -> Respawn, Reset, Renderer ("WebGL" in this session), Server ("Online").
12. **Menu - Behind the Scene** (`screenshots/12-menu-behind-the-scene.png`): credits/stack panel - "Three.js is the library I'm using to render this 3D world. It was created by mr.doob ... one of which being Sunag ... who added TSL, enabling the use of both WebGL and WebGPU, making this portfolio possible." A "THREE.JS JOURNEY" section follows (panel scrolls; full contents not captured).
13. **World map** (`screenshots/13-world-map-overlay.png`): the map button (or M key) opens a full illustrated top-down map of the island: a racing circuit with red-white curbs loops the whole world, lakes, bridges, ~15 diamond POI markers, checkered start/finish straight. An achievement toast ("I'M GOING ON AN ADVENTURE! Get out of the landing area. 1/1") appeared while the map was open.

## Animation / motion inventory

Timing values (delay, duration, easing) were not instrumented in either pass; every such field is marked "not measured (unverified)" rather than estimated. Triggers below are observed.

| Animation | Trigger (observed) | Delay | Duration | Movement / easing | Status |
| --- | --- | --- | --- | --- | --- |
| Ring loader draws over the dark grid | Page load | not measured | not measured (tens of seconds on a slow connection; asset-dependent) | Ring arc fills progressively; easing not measured | Trigger observed; timing unverified |
| Car materializes inside the ring with energy glow | Loader completion | not measured | not measured | Fade/glow-in; easing not measured | Trigger observed; timing unverified |
| Gate: diorama dissolves in sparkle/glitch particles, camera dives to the car | Click on "CLICK TO START" | not measured | a few seconds (approximate, from capture cadence; not instrumented) | Dissolve + camera move; easing not measured | Trigger observed; duration approximate |
| Car physics (acceleration, collisions, flip, explosion fireball on crash) | Keyboard input during play | n/a (continuous simulation) | n/a | Rigid-body physics; tuning not measured | Behavior observed; parameters unverified |
| "SERVER CONNECTED" toast | World spawn | appears at spawn | still visible ~40 s later in later captures | Static banner, no motion captured | Observed |
| Menu overlay open/close | Click hamburger / X | not measured | not measured | Two-panel overlay; transition not captured frame-by-frame | Trigger observed; motion unverified |
| Map overlay open/close | Click map button (or M key per controls list) | not measured | not measured | Full-screen overlay; transition not measured | Trigger observed; motion unverified |

## Design / UI / UX notes

Evidence vs interpretation is labeled per point.

- **The portfolio IS the game** (evidence: post-gate, navigation is literally driving - projects, about and contact are physical places; observed driving, crash physics, map POIs and the "Traveler: visit every area 2/13" achievement). Among the SOTM entries covered so far (17 at this pass) this is the clearest "make the medium the message" example; that ranking is a qualitative judgment across the covered set, not a scored comparison - no formal comparison method exists. The stronger claim that it "demonstrates the developer's skill by being the work" is interpretation.
- **Click-to-start gate** (evidence: the gate exists and one click enters the world, no sign-in needed). That it exists to satisfy Web Audio autoplay policies is interpretation - plausible (a speaker toggle sits in the gate) but sound itself is unverified (Audio toggle exists in Options; no audio was captured).
- **Hand-written UI on a 3D canvas** (evidence: gate text is hand-drawn; menu panels use a hand-drawn display face for headings).
- **Restrained chrome** (evidence: two small icon buttons top-right are the only persistent in-world UI).
- **Voxel/low-poly art direction with glow accents** (evidence: captures). Note the world renders in a warm sunset palette post-gate; the pre-gate void is dark synthwave - two distinct moods, one per phase.
- **Gamified retention** (evidence: 38 achievements with car-skin rewards, a circuit time-trial leaderboard with country flags that resets periodically, whispers - 30-character visitor messages with a flag). These are observed to exist; their save/sync mechanics were not tested (unverified).
- **World map as navigation aid** (evidence: full-island illustrated map with ~15 POI diamonds; the circuit loops the whole island).

## Unverified

- Exact SOTM month name. Verification attempted 6 Dec 2026: the Awwwards SOTM archive grid (https://www.awwwards.com/websites/sites_of_the_month/) shows no month labels in its text; the site's Awwwards detail page shows only "Site of the Day - Jan 21, 2026"; a web search surfaced the 2019 "Site of the Month November" article for the previous version of this portfolio and the March 11, 2026 Bruno's Portfolio case study, but no source naming this listing's SOTM month. Kept unverified rather than inferred from the SOTD date or archive position.
- Project-stop content: the ~15 map POIs (projects area, about, contact stations) were not driven to; "But can you fix the WiFi? Check every project in the projects area 0/8" confirms a projects area exists.
- Sound/music behaviour (Audio toggle exists; not listened to).
- Whisper posting flow (T key / whispers tab) - panel captured, posting not tested.
- How circuit times are submitted/stored; achievement persistence (localStorage vs account) - no sign-in was used.
- The remaining Behind the Scene panel content below "THREE.JS JOURNEY".
- Mobile/tablet experience (a Mobile Tablet controls tab exists; not tested), performance budgets, reduced-motion handling.
