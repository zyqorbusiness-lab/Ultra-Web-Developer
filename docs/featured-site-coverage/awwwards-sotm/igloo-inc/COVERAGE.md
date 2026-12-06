# Igloo Inc — Awwwards SOTM coverage

- Awwwards page: https://www.awwwards.com/sites/igloo-inc
- Live URL: https://www.igloo.inc/
- Site of the Day: July 23, 2024 — score 7.92/10 (from the Awwwards page)
- Studio: abeto + Bureaux (from the Awwwards page credits)
- Category tags: Web & Interactive, Animation, Infinite Scroll, Transitions, 3D
- Awwwards highlights: Content Page (Content), Links (Footer)
- Awwwards color palette: `#b6bac5`, `#383e4e`
- Awwwards description: "Introducing Igloo Inc, the parent company to Pudgy Penguins and OverpassIP. Our mission is to create the largest onchain community, driving the consumer crypto revolution."
- On the SOTM archive listing the entry shows AH / DEV / SOTY badges (observed on the archive page).
- Type: single-scene WebGL teaser site (fixed canvas, no scrollable document)
- Captured: December 6, 2026, cloud browser (own screenshots). Site live and rendering.

## Verified on the live site (own captures)

1. `loader-connect-the-dots-igloo.png` — loader: gray field with the igloo drawn as a wireframe of numbered connect-the-dots points, assembling piece by piece.
2. `hero-assembling-bricks.png` — hero mid-build: a 3D igloo of glowing ice bricks in a misty arctic mountain field, with some bricks still showing their numbered points and connecting lines. Custom "IGLOO" logotype top left; HUD-style white UI chips in all four corners (labels illegible at capture scale).
3. `hero-completed-igloo.png` — hero completed: the fully assembled igloo dome glowing white, numbered points gone. A "PRESS AND HOLD" prompt is visible bottom left.

Interaction findings (this session): the page is a fixed canvas — document height equals the viewport height and scrollY stays 0; there are no anchor links in the DOM at all (`#app` holds only two divs and a style tag, no text nodes). Synthetic wheel events advance the brick-by-brick build animation, which then loops (assemble/disassemble). A 9-second press-and-hold (real mouse events) and a click on the top-right HUD chip produced no route change in this session. All HUD text appears to be canvas-rendered — no DOM text exists to read, so chip labels are unverifiable from captures.

## Patterns worth borrowing

- Connect-the-dots loader that becomes the hero: the loading state (numbered points, blueprint lines) is the same object as the final 3D scene, so loading never feels like waiting.
- Single-scene storytelling on a fixed canvas: one 3D vignette with a wheel-driven build animation instead of page sections — the whole site is one memorable object.
- HUD framing: monospace blueprint-style chips in the corners give a cinematic 3D scene a lab/instrument aesthetic that matches the connect-the-dots loader.
- Monochrome ice palette (`#b6bac5` / `#383e4e` family) carried through logotype, scene and UI — one material idea (glowing ice) everywhere.
- Custom logotype drawn in the same glowing-ice visual language as the 3D bricks.

## Unverified / not covered

- Content Page highlight and Footer Links highlight: no content page or footer was reachable in this session — the site rendered as a single looping scene with no DOM routes; both highlights unverified, not captured.
- HUD chip labels and the top-right chip's function (canvas-rendered text, illegible at capture scale; click produced no change).
- Where the "PRESS AND HOLD" prompt leads — a 9-second hold did not transition in this renderer; possibly requires a real pointer on touch/hold or longer.
- Whether the looping build/disassemble is the full intended experience or this renderer missed further scenes.
- Exact SOTM month (the Awwwards detail page shows only the SOTD date; the archive listing does not display a month label for this entry in our reads).
- Sound design (no sound tags listed; not tested).
- All motion timing (stills only; wheel-driven build observed but not timed).
- Mobile layout, reduced-motion fallbacks.
