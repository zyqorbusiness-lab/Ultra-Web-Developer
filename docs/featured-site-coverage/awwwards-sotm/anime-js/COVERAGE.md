# Anime.js — Awwwards SOTM coverage

- Awwwards page: https://www.awwwards.com/sites/anime-js
- Live URL: https://animejs.com/
- Site of the Day: May 6, 2025 — score 7.62/10 (from the Awwwards page)
- Studio: Julian Garnier (from the Awwwards page credits)
- Category tags: Technology, Web & Interactive, Animation, Scrolling, 3D
- Awwwards highlights: The complete animator's toolbox (Transition), Scroll scrubber (Pagination), Header animation (Hero Image), Start animating (Transition), Anime.js features (Gallery), Lightweight and modular (Animation)
- Awwwards color palette: `#252423` (near-black warm gray) + `#DAD5D0` (bone)
- Type: product site for the Anime.js JavaScript animation library
- Captured: December 6, 2026, cloud browser (own screenshots)
- Tech claim on the Awwwards page: not listed. Not verified beyond that.

## Verified on the live site (own captures)

1. `hero-instrument-cluster.png` — hero: "Animation engine for the web." + "Fast, versatile and lightweight JavaScript library to animate anything on the web." beside a large circular instrument cluster: concentric gauge rings with neon green/yellow/cyan/blue arcs, a red dotted triangle waveform and a dotted line graph, all live-animated (built with the library itself). Nav: EDITOR, LEARN, DOCS, search, account, ANIMATOR KIT CTA; `npm i animejs` chip + LEARN MORE; "PLATINUM SPONSORS / YOUR LOGO HERE" placeholder.
2. `animator-toolbox-editor.png` — "The complete animator toolbox.": a full mock editor UI (localhost:7345 chrome) with a timeline of named tracks ("Engine reveal", "Renderer out", "Scope in", "Vents spin", "Label lines draw"...), a parameters inspector (duration 1000, delay 0, ease curve editor, autoplay: onScroll, frameRate 240, composition: replace) and a sketched 3D engine in the viewport — the page sells the library by showing its own authoring tool.
3. `auto-layout-feature.png` — "Auto layout" feature section: the circular instrument now contains a live 3x3 card grid animating layout changes; copy "Animate CSS display, grid, flex and DOM order changes automatically with the Layout API" with a real code snippet (`createLayout('.cards', { duration: 900, ease: 'inOut(5)' })`) and feature list (CSS display animation, enter/leave states, staggered transitions).
4. `instrument-tower-bundle-size.png` — the hero instrument, exploded vertically into a mechanical tower by scroll (scroll-scrubbed 3D transformation), beside a "Bundle size 49.42 KB" modular treemap legend (Timer, Animatable, Scope, Text, Easings, Engine, Animation, Draggable, Scroll, Utils, Spring, Three.js, Timeline, Layout, SVG, Stagger, WAAPI) — the modularity claim made visible.
5. `docs-grid-getting-started-footer.png` — a docs-feature gallery grid (SVG attributes, Snap, SplitText "All-in-one text splitter", Ramps, Timeline, Ease linear/outElastic, createMotionPath, Add timers...), a "GETTING STARTED" card ("Install Anime.js with one command: npm i animejs", EXPLORE THE DOCS / LEARN ABOUT THE EDITOR), and the footer (Carbon ads slot, Platinum/Gold sponsor placeholders, SITE / ANIMATOR KIT / SOCIALS link columns: X, Bluesky, GitHub, CodePen).

## Patterns worth borrowing (developer-tool sites)

- Dogfood hero: the hero animation IS the product — an instrument cluster animated with the library, immediately proving capability without a single feature bullet.
- Product-as-content: the "toolbox" section shows the actual editor UI (timeline tracks, parameter inspector) instead of feature illustrations.
- Make the technical claim physical: "lightweight and modular" becomes an exploded 3D tower + a bundle-size treemap naming every module with its size contribution.
- Scroll-scrubbed 3D transformation of a single persistent hero object (cluster → tower) — one asset carries the whole page narrative (an Awwwards highlight: Scroll scrubber).
- Docs as a visual gallery: each feature gets a small live demo tile rather than a text list.
- Near-black warm palette `#252423` + `#DAD5D0` with neon accent arcs; monospace chips for install commands.

## Unverified / not covered

- All motion: easing curves, durations and scrub feel are not measurable from stills; nothing here is timing-verified.
- The EDITOR app itself (separate Animator Kit product), LEARN and DOCS pages, account flow.
- Scroll scrubber pagination behavior between sections (highlight) — sections were jumped to directly.
- Sponsor slots are placeholders ("YOUR LOGO HERE"); real sponsor content unverified. The Carbon ads slot shows a third-party ad (Nebius).
- Mobile layout, reduced-motion fallbacks.
- Exact SOTM month (not shown on the Awwwards detail page; not verified from another source).
