# Floating glass cards

Hero overlay stat and feature cards in frosted glass: gentle float, optional pointer parallax, stack below the stage on a phone.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/floating-glass-cards/](https://zyqor-concepts.sites.tab.bot/components/floating-glass-cards/) (desktop and phone)

## Files

- `index.html` (demo page)
- `floating-glass-cards.css`
- `floating-glass-cards.js`

To use it, copy `floating-glass-cards.js` and `floating-glass-cards.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="floating-glass-cards.css">
<div class="fgc" data-floating-glass-cards>
  <div class="fgc-stage">
    <!-- your hero scene and headline here -->
    <div class="fgc-cards">
      <article class="fgc-card" data-pos="tr" data-depth="0.7">
        <p class="fgc-kicker">Typical build window</p>
        <p class="fgc-value">14 <small>days</small></p>
        <p class="fgc-text">Replace with your own measured number.</p>
      </article>
      <a class="fgc-card" data-pos="br" href="/book">
        <span class="fgc-title">Book a visit</span>
      </a>
    </div>
  </div>
</div>
<script type="module" src="floating-glass-cards.js"></script>

<!-- or by hand -->
<script type="module">
  import { floatingGlassCards } from './floating-glass-cards.js';
  const ctl = floatingGlassCards(document.querySelector('.fgc'), { maxShift: 6 });
  // ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `parallax` (JS) | true | Pointer parallax on fine pointers. Set false to keep the cards still. |
| `maxShift` (JS) | 6 | Maximum parallax travel in pixels, before the per-card depth multiplier. |
| `data-pos` | none | Corner placement on desktop: `tl`, `tr`, `bl` or `br`. Ignored on a phone, where cards stack. |
| `data-depth` | 1 | Parallax multiplier per card, for example 0.7 for a far card and 1.3 for a near one. |
| `--fgc-delay` | 0s | Entrance stagger per card, set inline. The demo uses 0s, 0.07s and 0.14s. |
| `--fgc-bg / --fgc-ink / --fgc-acc` | from --bg / --ink / --acc | The three colours. No black, purple or neon backgrounds. |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Two to four glass cards sit at the corners of a hero stage. The glass uses `backdrop-filter` blur and saturate, with a solid `color-mix` fallback where backdrop filter is unsupported or reduced transparency is requested (`prefers-reduced-transparency: reduce` removes the blur and uses the solid surface for the card, its icon chip and its shadow).
- Cards can be plain `<article>` elements or real links. Link cards get a visible focus outline and a 44px minimum height.
- Keyboard: Tab reaches link cards; Enter follows the link. Plain article cards are not focusable, by design.
- Phone (680px and under): the cards leave the stage and stack in normal flow below it, in reading order. Nothing overlaps.
- Touch: parallax is off on coarse pointers; the entrance still runs once on load.
- Demo data: Fernline Gardens is a fictional brand; every figure in the demo is example data.

## Why this tech

CSS does the glass (`backdrop-filter`), entrance and float loop — all compositor work; JS adds only optional pointer parallax via two CSS variables. WebGL would be heavier and blurrier for frosted cards, so native backdrop blur wins.

## Animation

- Entrance (load): each card rises 14px and fades from opacity 0 to 1 over 0.6s with the house ease-out curve `cubic-bezier(.16,1,.3,1)`, staggered by `--fgc-delay` per card (70ms apart in the demo: 0s, 0.07s, 0.14s). Pure CSS keyframes with `animation-fill-mode: backwards`, so the cards are fully visible if JS fails or never runs.
- Float loop (after entrance): each card drifts 4px up and 4px down on a 7s ease-in-out alternate loop, starting 0.6s after its entrance delay. The loop animates the CSS `translate` property, so it composes with the parallax `transform` instead of fighting it.
- Pointer parallax (hover, fine pointers only): moving the pointer over the stage shifts each card up to 6px (`maxShift`) times its `data-depth`, tracked with `requestAnimationFrame`; leaving the stage eases the cards back to 0. No transition on the shift itself, so the cards follow the pointer directly.
- Link card hover: border colour warms toward the accent over 0.2s. The frame does not scale.
- Reduced motion (`prefers-reduced-motion: reduce`): entrance, float and parallax are all off. Cards render in place, fully visible, with no movement.

## Credits

- Pattern from the Beast taste-board round 2 brief (floating glass stat cards over a hero), rebuilt from scratch. Technique only; no designs, assets or copy reproduced.
- Glass fallback approach follows the repo liquid-glass-card component conventions (backdrop filter with a solid fallback, reduced transparency respected).

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
