# Liquid glass refraction

One glass material for pills, buttons, segmented controls, round buttons and cards, with real edge refraction on Chromium desktop: each element gets its own signed-distance displacement map so the rim bends what is behind it. Frosted blur everywhere else.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/liquid-glass-refraction/](https://zyqor-concepts.sites.tab.bot/components/liquid-glass-refraction/) (desktop and phone)

## Files

- `index.html` (demo page)
- `liquid-glass-refraction.css`
- `liquid-glass-refraction.js`

To use it, copy `liquid-glass-refraction.js` and `liquid-glass-refraction.css`, add the classes, and load the script once. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="liquid-glass-refraction.css">

<nav class="lgr lgr-pill lgr-rim">
  <span>Atelier</span>
  <a href="#work">Work</a>
  <a class="lgr lgr-btn lgr--accent" href="#start">Start</a>
</nav>

<button class="lgr lgr-btn lgr--accent" type="button">Get started</button>

<div class="lgr lgr-seg" role="group" aria-label="View">
  <button type="button" aria-pressed="true">Grid</button>
  <button type="button" aria-pressed="false">List</button>
</div>

<article class="lgr lgr-card">...</article>
<article class="lgr lgr-card lgr--dark">...</article>

<script src="liquid-glass-refraction.js"></script>
<script>
  // after adding glass dynamically:
  ZyqorGlassRefraction.refresh();
  // ZyqorGlassRefraction.refract tells you if this
  // browser got the lens edge or the frosted fallback.
</script>
```

## Options

| Token | Default | What it does |
|---|---|---|
| `--lgr-tint` | `--bg` | Surface colour mixed into the glass body. |
| `--lgr-ink` | `--ink` | Depth colour for inner shading and the segmented lens. |
| `--lgr-accent` | `--acc` | CTA tint for `lgr--accent` and the focus outline. |
| `--lgr-alpha` | 48% (per shape) | Tint strength. Pills and menus run higher, cards lower. |
| `--lgr-blur` / `--lgr-sat` | 14px / 175% | Backdrop blur and saturation. Cards and menus blur more. |
| `data-lgr-flat` | absent | On any ancestor: keeps that subtree flat (blur only, no lens edge). |

## States

| State | What you see | How |
|---|---|---|
| Refracting | Rim bends the backdrop like a lens edge | Chromium desktop, `--lgr-filter` set by JS |
| Frosted | Clean blur glass, same rim and sheen | Every other browser, and phones |
| Hover (pressable) | 1.5px lift, brighter specular | `:hover` on fine pointers |
| Pressed | Liquid squash to scale(.965,.94) | `:active` in CSS |
| Segment active | Brighter inner glass lens | `[aria-pressed="true"]` inside `.lgr-seg` |
| Focus-visible | 2px accent outline offset 3px | `:focus-visible` in CSS |
| Reduced transparency | Opaque surface, same shape and rim | `prefers-reduced-transparency` in CSS and JS |
| Reduced motion | No transitions, no pointer light, no refraction | `prefers-reduced-motion` in CSS and JS |

## Behaviour (desktop, phone, keyboard, reduced motion)

- One material, many shapes: `lgr-pill`, `lgr-btn`, `lgr-seg`, `lgr-round`, `lgr-card` and `lgr-menu` share the same background, rim and shadow recipe. Tints: `lgr--dark`, `lgr--accent`, `lgr--ink`, `lgr--clear`.
- Edge refraction: for each refracting element the script builds a displacement map from the signed distance to its rounded box (canvas, cached per size and radius) and feeds it to `backdrop-filter` through an SVG `feDisplacementMap`. The rim samples inward, so straight lines behind the edge bend like a lens. A `ResizeObserver` rebuilds the map when an element changes size.
- Pointer light: a specular highlight tracks the pointer across visible glass (intersection-gated, one rAF per move), and a conic rim gradient turns from 110deg to 180deg as the page scrolls.
- Pressable glass lifts on hover and squashes on press. The active segment of a switch gets a brighter inner lens.
- Gates: no refraction on coarse pointers or narrow screens, under reduced motion or reduced transparency, or when the browser signals Save-Data. Add `data-lgr-flat` to any ancestor to keep its glass flat on purpose.
- Fallbacks: no `backdrop-filter` support gives a solid premium surface; reduced transparency gives an opaque surface with the same shape; forced-colors mode draws a plain bordered box.

## Animation

- **What moves:** the specular highlight position and strength on each glass element, the angle of the conic rim gradient, and pressable elements (hover lift, press squash). The refraction itself is static per size: it only rebuilds when an element resizes.
- **How it moves:** pointer position maps to `--lgr-x` / `--lgr-y` percentages with a highlight strength that falls off with distance from the element (full strength inside, fading over 260px outside). Registered custom properties transition over 250 to 500ms, so the light glides instead of snapping. The rim angle `--lgr-a` is tied to overall page scroll progress, 110deg at the top to 180deg at the bottom. Presses use a springy cubic-bezier with a 120ms squash.
- **What triggers it:** pointer movement over visible glass (mouse or pen only), page scrolling (rim angle), hover and press on `.lgr-btn`, and element resize (refraction rebuild). Under reduced motion all transitions and the pointer light are off, and refraction is skipped entirely.

## Why this tech

CSS owns the material itself: backdrop blur, rims, tints and the specular gradient are pure CSS custom properties. JS only builds the per-size displacement maps and feeds pointer position into two custom properties, because an SDF edge map has to be computed per element size and CSS cannot generate it. Where the map cannot run, the CSS frosted fallback stands alone.

## Credits

- Material and technique adapted from `site/assets/glass/liquid-glass.css` and `liquid-glass.js` of the Zyqor Studio portfolio source (Sujon Hoque, MIT): the SDF edge map, per-size filter cache, pointer specular and scroll rim. Renamed to the `lgr-` namespace and retuned to this toolkit's shadow rules. No site files copied wholesale.
- Different from `liquid-glass-card` in this toolkit: that component is one draggable card with a single shared filter and a tilt. This one is the full material system with per-element maps and variants.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
