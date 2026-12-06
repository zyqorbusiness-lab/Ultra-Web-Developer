# Active Theory V6 — Awwwards SOTM coverage

- Awwwards page: https://www.awwwards.com/sites/active-theory-v6
- Live URL: https://activetheory.net/ (the Visit Site link is http://activetheory.net/, which redirects to https)
- Site of the Day: February 6, 2024 — score 7.95/10 (from the Awwwards page; sub-scores listed there: 8.1 / 7.29 / 8.68 / 7.88)
- Studio: Active Theory PRO (from the Awwwards page credits)
- Category tags: Design Agencies, Technology, Web & Interactive, Colorful, 3D, Filters and Effects
- Awwwards highlights: Project Info (Content), Contact Page (Contact), Home Navigation (Navigation), Particle Effect (Mouse Interaction)
- Awwwards description: "V6 brings new rendering techniques, AI chat and multiplayer to our growing portfolio. Founded in 2012, we blend story, art & technology as an in-house team of passionate makers."
- Awwwards color palette: none listed on the page
- Type: studio portfolio (WebGL, fixed canvas)
- Captured: December 6, 2026, my own cloud-browser session only (not an independent verification). Site loads slowly here: the first screenshot ~10 s after load showed the loader, the hero painted by ~25 s.

## Observed on the live site (own captures)

1. `loader-dim-orbit.png` — loader at ~10 s: near-black field with faint symmetrical teal curve shapes and a small circle in the center holding a hatched disc with ">>>" text.
2. `hero-glass-a-ribbon.png` — hero at ~25 s: dark teal-black gradient, a glassy ring around a faceted blue "a" mark, a looping ribbon curve beneath it, drifting yellow-green particles, a pixel-font "SCROLL DOWN" label above, and a rounded nav pill top right with three controls (DOM text: "Toggle Audio", "Work", "Contact"; rendered in a blocky pixel face).
3. `hero-audio-player-panel.png` — after one click on the left of the nav pill: a small player panel opened under the pill showing "<<  1. Hotham - To the Stars  >>" (DOM text "1. Hotham - To the Stars"). The "a" mark had turned bright blue/cyan in that frame. The click matched the "Toggle Audio" label by position; I did not confirm which control I hit, and did not hear any audio.

DOM facts read: one `<canvas>`, document height equals viewport (993 px), scrollY stays 0, only two anchors (`#` and a privacy page on notion.site). Synthetic wheel events (30) did not move the scroll position or change the scene.

## Patterns worth borrowing

- Loader that starts as a quiet abstract symmetric figure and resolves into the hero scene, so the logo mark is the destination of loading.
- A hero with one 3D mark (glass ring + faceted "a") and a single looping ribbon, with particles as ambient motion — minimal objects, rich materials.
- Nav as one compact pill with a glow and tiny pixel-type labels, with an audio control built into the nav.
- Pixel/blocky type used only for UI labels ("SCROLL DOWN", nav), keeping it separate from the 3D mark.
- Music as part of the site: a named track in a small player panel instead of a hidden toggle.

## Unverified / not covered

- Project Info, Contact Page, Home Navigation and Particle Effect highlights: not reached. The Work and Contact controls were not opened; one right-side click on the pill had no visible effect.
- Particle effect mouse interaction (stills only; no pointer-driven capture).
- Where "SCROLL DOWN" leads: the page did not scroll under synthetic input in this renderer, so the sections below the hero (project list, AI chat, multiplayer mentioned in the description) were not seen.
- Whether the audio actually plays and what the other tracks are; whether my click hit "Toggle Audio" or another control.
- Exact SOTM month (the Awwwards detail page shows only the SOTD date; not checked on the archive this pass).
- Sound design, mobile layout, reduced-motion fallbacks, all motion timing.
- Independent live verification: not done; captures are from my own session only.
