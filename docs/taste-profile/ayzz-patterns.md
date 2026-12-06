# ayzz patterns — build notes (2026-12-04)

Source: the owner's @ayzz.thedesigner study (Oct 27 2026, 499 public posts). The full study doc was removed on 6 Dec 2026 at the owner's request; this file keeps the patterns.
§9 (499 posts studied Oct 27 2026) + recent reel themes from social search
2026-12-04 (car dealership redesign, Indigo, Prime Swing 3D golf ball,
AMRYA skincare, Taurus Arena). Profile not directly read this round.
Techniques only; nothing of his copied. Build method:
[product-hero-system](../../skills/product-hero-system/SKILL.md).

| # | Pattern (§9) | Build move in Beast | Carrier |
|---|---|---|---|
| A | Colourway morph — variant switch floods background/headline/buttons | CSS custom properties per colourway; 600ms `cubic-bezier(.65,0,.35,1)`; instant under reduced motion; per-colourway WCAG check via palette.mjs | [colourway-morph](../../components/colourway-morph/) |
| B | Giant type behind product — viewport-wide condensed word, swaps per variant | `clamp()` condensed display type, `aria-hidden` decorative word, product SVG/GLB in front | [giant-type-hero](../../components/giant-type-hero/) |
| C | Travelling hero object — product stays, layout rearranges | Sticky product + IntersectionObserver chapters + numbered rail | [travelling-product](../../components/travelling-product/) |
| D | Physical reveals — tear, organic mask, stepped wipes | clip-path/mask transitions between chapters; reduced-motion = instant swap | product-hero-system §D (no dedicated component yet) |
| E | Orbit and radial fans — ring rotates active to front | CSS-var ring positions, buttons/dots/drag, grid fallback | [orbit-fan](../../components/orbit-fan/) |
| F | Callouts and exploded views — thin lines + pill labels | SVG layers separate on toggle, real HTML pill labels | [exploded-callouts](../../components/exploded-callouts/) |
| G | Kinetic editorial type — word-by-word, giant footer wordmark | split-text + footer-wordmark (existing) | [split-text](../../components/split-text/), [footer-wordmark](../../components/footer-wordmark/) |
| H | Product in a world — island, podium, depth layers | Blender podium scene, saturated flood backdrop | [product_podium.py](../../skills/motion-graphics-blender/scripts/product_podium.py) |
| I | Micro UI — rolling numbers, liquid-glass lens, bento | pricing-table odometer, liquid-glass-card (existing) | [pricing-table](../../components/pricing-table/), [liquid-glass-card](../../components/liquid-glass-card/) |
| J | Process as content — brief → moodboard → wireframe → final | Pre-build map as page content | [PRE-BUILD-MAP.md](../../skills/build-spec-and-storyboard/PRE-BUILD-MAP.md) |
| K | Physics and 3D scroll — product turns with scroll | scroll-3d-stage (existing) + Blender turntable/GLB | [scroll-3d-stage](../../components/scroll-3d-stage/) |

## Rules that come with the patterns

- One saturated colour per screen; the product sets it. Every colourway
  still passes the 3-colour rule and WCAG (colour-systems R1–R3, R12).
- Pill buttons, numbered dots, one primary action per screen.
- Phone gets the same product and the same quality (Zyqor parity rule);
  motion reduces, content never disappears.
- "Clean website = good website": if a pattern adds clutter without a job,
  cut it.
