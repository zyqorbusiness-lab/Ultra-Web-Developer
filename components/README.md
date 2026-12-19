# Zyqor Components

20 reusable UI components, each with a live demo page that works the same on desktop and phone: plain HTML/CSS/JS (no framework, no build step), keyboard and touch support, `prefers-reduced-motion` handling and credits.

**Gallery:** [`gallery.html`](gallery.html) is the whole set in one page - every component's own demo in an iframe at desktop or phone width, its source with a copy button, its weight, its licence and the one line that installs it. It is generated from these folders by `node tools/gallery.mjs`, so it cannot describe a component that no longer exists. Run `npx serve components` and open `/gallery.html`, or open any component folder's `index.html` directly.

**Publishing it:** the page is static and needs no build step, so any static host serves it. Nothing here is deployed from this repo: publishing needs the owner's hosting account and is his call. What a publish would require, in full: upload the whole `components/` folder (the page reads `_shared/favicon.svg` and each component's `index.html`, CSS and JS by relative path), serve `index.html` as the directory index if `components/` becomes the site root, and keep `gallery.html` at the same level as the component folders. No server code, no environment variables, no API keys.

Every component is written from scratch; no code, layout or screenshots of another site are copied. Techniques are common interaction patterns; the five product-hero components (colourway morph, travelling product, giant type hero, orbit fan, exploded callouts) follow the patterns in [`skills/product-hero-system`](../skills/product-hero-system/SKILL.md). The effect-skinned UI parts (button, search, pricing, tabs, stat and more) live in [`skills/taste-skill/assets/components`](../skills/taste-skill/assets/components/index.html), not here.

| # | Component | What it does |
|---|---|---|
| 01 | [Colourway morph](colourway-morph/) | Variant switch floods stage, headline, CTA and product with the colourway colour; arrow-key swatches. |
| 02 | [Cursor follower](cursor-follower/) | Dot + lagging ring, label over work, sticky ring on links, hides over inputs, off on touch. |
| 03 | [Exploded callouts](exploded-callouts/) | Product layers separate with thin leader lines and numbered pill labels. |
| 04 | [Footer with wordmark](footer-wordmark/) | Giant per-letter rising wordmark, Gmail-on-desktop / mailto-on-phone, copy email, local time, legal links. |
| 05 | [Giant type hero](giant-type-hero/) | Viewport-wide condensed word behind the product; word + colour swap per variant. |
| 06 | [Image trail and hover reveal](image-trail/) | Pointer image trail and a hover-reveal project list that turns into a tap accordion on phones. |
| 07 | [Magnetic button](magnetic-button/) | Leans toward the pointer, fills from the entry point, rolls its label; tap ripple on phones. |
| 08 | [Marquee](marquee/) | Seamless loop, speeds up with scroll velocity, flips with scroll direction, drag with inertia. |
| 09 | [Mega menu](mega-menu/) | Desktop mega panels with hover intent + keyboard; phone full-screen accordion sheet with focus trap. |
| 10 | [Orbit fan](orbit-fan/) | Ring of items rotates the active one to front; buttons, dots, drag/swipe, grid fallback. |
| 11 | [Page transition](page-transition/) | Circle reveal from the click point between pages (native View Transitions + fallback) and for a theme switch. |
| 12 | [Preloader](preloader/) | Counts real bytes of the files it loads, never flashes on cached loads, panel-wipe exit. |
| 13 | [Quote carousel](quote-carousel/) | Native scroll-snap swipe, mouse drag with inertia, accessible autoplay with Pause; real quotes, no fake reviews. |
| 14 | [Split text reveal](split-text/) | Line-mask rise, letter flip and scroll-scrub reading highlight; re-measures lines, screen-reader safe. |
| 15 | [Sticky storytelling](sticky-story/) | Pinned media with chapter wipes, progress line, numbered rail; same on phone. |
| 16 | [Travelling product](travelling-product/) | One product pinned while hero/stats/collection/detail chapters rearrange around it; numbered rail. |
| 17 | [Bento feature grid](bento-feature-grid/) | Bento section, one focal cell, staggered reveal. |
| 18 | [Floating glass cards](floating-glass-cards/) | Glass stat/feature cards floating over the hero. |
| 19 | [Bottom nav](bottom-nav/) | Phone bottom navigation, thumb-first. |
| 20 | [Stat chips row](stat-chips-row/) | Social-proof stat chips, real numbers only. |

## Rules every component follows

- Same quality on a phone as on a laptop: one responsive page, nothing removed on small screens; hover-only effects get a touch equivalent (tap ripple, tap accordion, swipe).
- Keyboard: every control is a real button or link with a visible focus state; Esc closes what opens.
- `prefers-reduced-motion`: no movement that is not needed; the content is all there without it.
- Colour: three colours per demo, no black or purple backgrounds, no gradient palettes. Icons are inline SVG, no icon fonts, no emoji.
- No AI art: images are flat colour blocks (own code), Zyqor's own renders, or real CC0 files (credited next to the file)
- No fake testimonials or clients; demo brands are fictional and say so.
- QA: 0 console errors and no horizontal overflow at 1440x900, 390x844 and 360x740, plus a reduced-motion run.

## Use one

Copy the component folder, keep `<name>.js` and `<name>.css`, and follow its README. The demo pages also load `../_shared/base.css` (fonts and demo chrome), which a component does not need.

Weight: the demo pages share four font files (261 KB), so they are measured at the PREMIUM tier (4 files, 300 KB). `node skills/performance-desktop-max-and-mobile/scripts/budget-check.mjs <url> --tier premium` on 8 Dec 2026 gave BUDGET OK for magnetic-button, mega-menu and page-transition (own files 270-273 KB, fonts 261 KB, CLS under 0.01 after the font preload). A component you copy into a client page brings no fonts of its own.

## Credits

Each README names the technique and the assets it uses. Code: MIT, Zyqor Studio.

## Preview images

Sixteen components carry `preview.webp` next to their page, with a `.credit.json` sidecar the credit gate checks. The four components imported in the ecosystem round - `bento-feature-grid`, `bottom-nav`, `floating-glass-cards`, `stat-chips-row` - keep their previews on the `component-previews-2026-12-19` release instead, because this repository's pushes cannot carry binary files (R-91). Their cards in `index.html` point at those release URLs. Same provenance as the others: a screenshot of the component's own demo page at 1440x900, resized to 720x450 WebP, MIT, Zyqor Studio, not AI imagery. The credit gate only walks the filesystem, so it does not see a remote image - that is why the provenance is written here rather than in a sidecar with no asset beside it, which the gate would fail as an orphan.
