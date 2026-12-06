# Lusion v3 — Awwwards SOTM coverage

- Awwwards page: https://www.awwwards.com/sites/lusion-v3
- Live URL: https://lusion.co/ (the studio's own site; the Awwwards entry documents the 2023 "v3" build — the live site today shows 2024-dated work, e.g. a "DDD Fall 2024" project card, so what is captured below is the current live site, not confirmed to be the exact awarded build)
- Site of the Month: November 2023 (from the official Awwwards SOTM archive: https://www.awwwards.com/websites/sites_of_the_month/ — listed under "Site Of The Month Nov, 2023" on archive page 2)
- Site of the Day: October 2, 2023 — score 8.25/10 (from the Awwwards page; sub-scores listed there: 8.26 / 7.95 / 8.65 / 8.26)
- Studio: Lusion PRO (from the Awwwards page credits)
- Category tags: Design Agencies, Promotional, Web & Interactive, Animation, Clean, 3D, About Page
- Awwwards highlights: Project Page (Products), Home Page (Content), About Page (About Us), Reactive cursor interaction (Mouse Interaction), Scroll animation (Animation)
- Awwwards color palette: `#1a2ffb` + `#f0f1fa`
- Awwwards description: "Our 3rd version of our portfolio featuring some of our latest work, experiments and thought process."
- Type: 3D/interactive studio portfolio (WebGL canvases throughout; transform-based smooth scroll — the document stays one viewport tall, content moves by transforms, a DOM observation)
- Captured: December 6, 2026, cloud browser (own screenshots, own-session observation only; not an independent live verification). Routes visited: /, /projects, /projects/atlas_motion, /about. All screenshot files are genuine PNG (8-bit RGB, 1920x993, `.png` extension matches content; magic bytes verified locally on 6 Dec 2026).

## Verified on the live site (own captures)

1. `hero-3d-module-canvas.png` — homepage: LUSION wordmark top left on the `#f0f1fa` ground, and a rounded-rectangle WebGL canvas holding glossy interlocking pipe-cross modules in white, black and `#1a2ffb` blue on a dark field.
2. `hero-canvas-zoomed-nav-pills.png` — after wheel input: the camera has zoomed into the module cluster, and the header reveals a pill cluster top right (a minus "–" circle, "LET'S TALK", "MENU"); crosshair "+" markers and "SCROLL TO EXPLORE" sit at the canvas's bottom edge, a custom scrollbar at the right. Capture-state: scroll position mid-journey.
3. `route-loader-pixel-l.png` — route-transition loader: black field, a white pixel-block "L" mark center, a large percent counter bottom left (captured at 100 before the reveal — a capture-state value).
4. `projects-header-count.png` — /projects: giant grotesque "PROJECTS" with a superscript-style "19" count and a down-right arrow, above a 2-column card grid (a workspace still-life card and a painterly cloud "ATLAS" card).
5. `projects-grid-logotypes.png` — /projects scrolled: cards with the tag row "WEB • DESIGN • DEVELOPMENT • 3D" and custom logotype titles ("Synthetic Human…", "DDD '2024"); a chrome 3D blob drifts over the gutter between cards (consistent with the Reactive cursor highlight, but cursor reactivity itself was not verified — synthetic events only).
6. `project-page-transition-wipe.png` — /projects/atlas_motion mid-transition: a diagonal-wipe overlay (dark triangles, a pink logo fragment) dissolving over the incoming project header. Captured mid-state; the wipe's timing/easing unverified.
7. `project-atlas-motion.png` — /projects/atlas_motion settled: dark theme with a pink accent (wordmark, SERVICES label, "SCROLL TO EXPLORE »"), giant "Atlas Motion" title, a description paragraph, a SERVICES list (Concept, Web Design, Web Development, 3D Design, WebGL, Animation), a "LAUNCH PROJECT" pill, a "BACK" pill, and a right video panel with its own circular loader.
8. `about-particle-whale.png` — /about: dark page with a giant greyscale particle sea-creature sculpture (glowing blue eyes) swimming over a huge outlined "LUSION" wordmark at the bottom edge, crosshair "+" markers across the field.

## Patterns worth borrowing

- 3D scene as the page frame: the hero is a rounded-rectangle WebGL canvas set into a light page, and scrolling drives the camera through the module field — the scroll journey is the site tour.
- Loader with identity: a pixel "L" plus a big percent counter on black turns route changes into brand moments.
- Custom logotypes per project: each grid card gets its own drawn wordmark instead of one text face, with a flat "WEB • DESIGN • DEVELOPMENT • 3D" tag row for discipline.
- Per-project accent color: the Atlas project page shifts the accent from blue to pink (wordmark, labels, links) while the layout system stays fixed.
- Giant section type with a count ("PROJECTS 19" + arrow): scale and inventory in one gesture.
- Pill-only header controls (minus, LET'S TALK, MENU) that appear once the journey starts, keeping the landing hero almost bare.

## Unverified / not covered

- Reactive cursor interaction highlight: a chrome blob and crosshair markers are captured, but cursor-driven behavior was not exercised (synthetic events only) — trigger unverified.
- Scroll animation highlight: wheel bursts moved the scene, but the full scroll journey (timing, sections between the 3D field and the content) was not traversed end-to-end.
- The homepage content sections past the 3D journey ("Bold Ideas, Brought to Life", PLAY REEL Vimeo embed, newsletter form) — read in the DOM, not reached visually.
- 18 of the 19 project pages (only atlas_motion visited), labs.lusion.co, the menu overlay, the contact flow.
- All motion timing, sound, mobile layout, reduced-motion fallbacks.
- Whether the live site is still the awarded v3 build (2024-dated project cards suggest at least partial updates).
- Independent live verification: not done — all captures are my own browser-session observations.
