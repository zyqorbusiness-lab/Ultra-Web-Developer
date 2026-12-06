# Bruno's Portfolio - coverage

**Awwwards:** https://www.awwwards.com/sites/brunos-portfolio - Site of the Month Jan, 2026 (per the official Awwwards Sites of the Month archive: https://www.awwwards.com/websites/sites_of_the_month/ - the archive names the SOTM month; the detail page shows only the Site of the Day date, Jan 21, 2026, verified on its Awwwards page; SOTD score 8.11/10)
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
6. **Driving scene** (`screenshots/06-driving-across-letters.png`): a still showing the car positioned across the giant letters, with a "WATCH GRAVITY FALLS" sign and crates visible. A still shows a scene, not motion: movement, camera-follow and physics are not proven by this image. Observed-session note: during this session the agent sent keyboard driving input (arrow keys) and the scene changed between captures; no frame-by-frame motion was captured.
7. **Crash scene** (`screenshots/07-crash-bowling-physics.png`): a still showing the car upside-down next to a cartoon fireball explosion, scattered debris, a skull-and-shovel pile and a small diamond-shaped prompt marker near the car. The marker's text is not legible in this capture (unverified); per the Controls capture (item 9) the respawn key is R and ENTER is interact. Crash consequences (explosion, flip) are shown as a scene; the physics simulation itself is not proven by stills.
8. **Menu - Bruno's Home** (`screenshots/08-menu-brunos-home.png`): the hamburger opens a two-panel overlay - a diorama thumbnail of the start island plus "BRUNO'S HOME" intro text ("My name is Bruno Simon, and I'm a creative developer... Please drive around to learn more about me and discover the many secrets of this world. And don't break anything!"). A 7-tab icon bar (home, options, controls, achievements, circuit, whispers, help) + close button.
9. **Menu - Controls** (`screenshots/09-menu-controls.png`): input tabs (Mouse Keyboard / Mobile Tablet / Gamepad). Key list read from this capture: WASD or ARROWS move, SHIFT boost, CTRL LEFT or B brake, SPACE jump, ENTER interact, M map, L mute, T post a whisper, R respawn, NUM KEYS/NUM PAD activate hydraulics, LEFT CLICK (DRAG) move camera, H honk. All control mapping in this doc is attributed to this capture.
10. **Menu - Circuit leaderboard** (`screenshots/10-menu-circuit-leaderboard.png`): "CIRCUIT" time-trial leaderboard - top 10 lap times with country flags (best 00:25:958), "Resets in 5h 57m". Scope note: this panel, the "SERVER CONNECTED" toast and the "Server: Online" option are visible UI states. They do not by themselves establish actual shared/network behavior, a recurring reset, or score persistence; how times are submitted or stored is unverified.
11. **Menu - Options** (`screenshots/11-menu-options-renderer-webgl.png`): Audio toggle, Quality (High), "I'm stuck!" -> Respawn, Reset, Renderer ("WebGL" in this session), Server ("Online").
12. **Menu - Behind the Scene** (`screenshots/12-menu-behind-the-scene.png`): credits/stack panel - "Three.js is the library I'm using to render this 3D world. It was created by mr.doob ... one of which being Sunag ... who added TSL, enabling the use of both WebGL and WebGPU, making this portfolio possible." A "THREE.JS JOURNEY" section follows (panel scrolls; full contents not captured).
13. **World map** (`screenshots/13-world-map-overlay.png`): the map button (or M key per the Controls capture) opens a large centered illustrated top-down map overlay of the island, with the 3D world still visible around the panel: a racing circuit with red-white curbs loops the world, lakes, bridges, roughly 15 diamond POI markers (approximate count - some markers may be hidden behind the achievement toast), checkered start/finish straight. An achievement toast ("I'M GOING ON AN ADVENTURE! Get out of the landing area. 1/1") was captured while the map was open.

## Animation / motion inventory

No timing was instrumented in either pass: no exact or instrumented timing, delay or easing is claimed anywhere below. Cells either say "not measured (unverified)" or carry a rough visual estimate from capture cadence, explicitly marked approximate. Triggers are observed.

| Animation | Trigger (observed) | Delay | Duration | Movement / easing | Status |
| --- | --- | --- | --- | --- | --- |
| Ring loader draws over the dark grid | Page load | not measured | not measured (rough visual estimate only: tens of seconds on this connection; approximate, asset-dependent) | Ring arc fills progressively; easing not measured | Trigger observed; timing unverified |
| Car materializes inside the ring with energy glow | Loader completion | not measured | not measured | Fade/glow-in; easing not measured | Trigger observed; timing unverified |
| Gate: diorama dissolves in sparkle/glitch particles, camera dives to the car | Click on "CLICK TO START" | not measured | not measured (rough visual estimate only: a few seconds; approximate, from capture cadence) | Dissolve + camera move; easing not measured | Trigger observed; duration approximate |
| Car physics (acceleration, collisions, flip, explosion fireball on crash) | Keyboard input during play | n/a (continuous simulation) | n/a | Rigid-body physics; tuning not measured. Stills show scenes, not motion; see observed-session note on item 6 | Behavior claimed from scene stills + session input; parameters unverified |
| "SERVER CONNECTED" toast | World spawn | appears at spawn | still visible in a capture taken roughly 40 s later (approximate, from capture timestamps) | Static banner, no motion captured | Visible UI state observed |
| Menu overlay open/close | Click hamburger / X | not measured | not measured | Two-panel overlay; transition not captured frame-by-frame | Trigger observed; motion unverified |
| Map overlay open/close | Click map button (or M key per Controls capture) | not measured | not measured | Large centered overlay; transition not measured | Trigger observed; motion unverified |

## Design / UI / UX notes

Evidence vs interpretation is labeled per point.

- **The portfolio IS the game** (evidence: post-gate, navigation is literally driving - projects, about and contact are physical places; observed: scene stills of the car in the world, session keyboard input, the map POIs, and achievement toasts). Among the SOTM entries covered so far (17 at this pass) this is the clearest "make the medium the message" example; that ranking is a qualitative judgment across the covered set, not a scored comparison - no formal comparison method exists. The stronger claim that it "demonstrates the developer's skill by being the work" is interpretation.
- **Click-to-start gate** (evidence: the gate exists and one click enters the world, no sign-in needed). That it exists to satisfy Web Audio autoplay policies is interpretation - plausible (a speaker toggle sits in the gate) but sound itself is unverified (Audio toggle exists in Options; no audio was captured).
- **Hand-written UI on a 3D canvas** (evidence: gate text is hand-drawn; menu panels use a hand-drawn display face for headings).
- **Restrained chrome** (evidence: two small icon buttons top-right are the only persistent in-world UI).
- **Voxel/low-poly art direction with glow accents** (evidence: captures). Note the world renders in a warm sunset palette post-gate; the pre-gate void is dark synthwave - two distinct moods, one per phase.
- **Gamified retention** (evidence, mixed confidence): a circuit time-trial leaderboard with country flags is captured (item 10); an achievement toast is captured (item 13). Read during the session but NOT captured, so unverified: menu text indicating 38 achievements with car-skin rewards, and whispers as 30-character visitor messages. Save/sync mechanics not tested (unverified).
- **World map as navigation aid** (evidence: large centered illustrated map overlay with roughly 15 POI diamonds, approximate count; the circuit loops the island in the map art).

## Unverified

- Respawn prompt text in the crash capture: a diamond-shaped marker is visible but its text is not legible (unverified). Respawn key (R) and interact (ENTER) are attributed to the Controls capture only.
- Achievement count and rewards: "38 achievements" and car-skin rewards were read from session menu text, not captured - unverified. Whisper 30-character limit likewise read, not captured - unverified.
- Project-stop content: the map POIs (projects area, about, contact stations) were not driven to; these stops remain unvisited/unverified. "But can you fix the WiFi? Check every project in the projects area 0/8" was read during the session and suggests a projects area exists (not captured).
- Sound/music behaviour (Audio toggle exists; not listened to).
- Whisper posting flow (T key / whispers tab) - panel captured, posting not tested.
- Networked behavior behind the visible UI states ("SERVER CONNECTED", "Server: Online", leaderboard reset countdown): submission, storage and persistence of circuit times and achievements - unverified; no sign-in was used.
- The remaining Behind the Scene panel content below "THREE.JS JOURNEY".
- Mobile/tablet experience (a Mobile Tablet controls tab exists; not tested), performance budgets, reduced-motion handling.
