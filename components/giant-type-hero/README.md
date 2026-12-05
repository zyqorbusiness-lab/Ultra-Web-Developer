# Giant type hero

A viewport-wide condensed word behind the product. The word and its colour swap per variant.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/giant-type-hero/](https://zyqor-concepts.sites.tab.bot/components/giant-type-hero/) (desktop and phone)

## Files

- `index.html` (demo page)
- `giant-type-hero.css`
- `giant-type-hero.js`

To use it, copy `giant-type-hero.js` and `giant-type-hero.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="giant-type-hero.css">
<div class="gth" data-giant-type-hero>
  <div class="gth-stage">
    <p class="gth-word" data-gth-word aria-hidden="true">Bass</p>
    <div class="gth-inner">
      <h2 class="gth-title">Aria One <span data-gth-name>Bass</span></h2>
      <svg class="gth-product" viewBox="0 0 420 300" role="img"
        aria-label="Aria One headphones">...</svg>
      <p data-gth-blurb>Low end you feel in your ribs.</p>
      <div role="group" aria-label="Variant">
        <button class="gth-variant" type="button" aria-pressed="true"
          style="--sw:#C6532F" data-accent="#C6532F" data-strong="#8A3418"
          data-tint="#F3E2D6" data-word="Bass" data-label="Bass"
          data-name="Bass" data-blurb="Low end you feel in your ribs.">
          <span class="gth-dot" aria-hidden="true"></span>Bass
        </button>
        <!-- one button per variant -->
      </div>
      <p data-gth-status aria-live="polite"></p>
    </div>
  </div>
</div>
<script type="module" src="giant-type-hero.js"></script>

<!-- or by hand -->
<script type="module">
  import { giantTypeHero } from './giant-type-hero.js';
  const ctl = giantTypeHero(document.querySelector('.gth'), {
    onChange: (i, btn) => { /* swap audio preset, price */ },
  });
  // ctl.select(2) / ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `data-word` | required per variant | The giant background word for that variant. Keep it short (one word, under 8 letters) so it fits the stage. |
| `data-accent / data-strong / data-tint` | required per variant | The variant hue in three steps: solid for the product, strong for text and buttons, tint for the stage. |
| `data-label / data-name / data-blurb` | button text | Announced label, headline suffix and blurb swapped on select. |
| `onChange` (JS) | none | Called with the index and button after every selection. |

## States

| State | What you see | How |
|---|---|---|
| Selected | Variant button ringed in the strong step, word and colours swapped | `aria-pressed="true"` plus the three CSS variables on the root |
| Hover (pointer: fine) | Variant border deepens | Border colour only; no movement on hover |
| Focus-visible | 2px strong outline offset 3px | `:focus-visible` in CSS |
| Pressed | Scale .96 | `:active` in CSS (works without JS) |
| Reduced motion | Word and colour change instantly | `prefers-reduced-motion` in CSS; selection behaviour unchanged |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Each variant is a real `<button>` with `aria-pressed`; selecting one swaps the giant word, headline suffix, blurb and colours together over 600ms with `cubic-bezier(.65,0,.35,1)`.
- The giant word uses the condensed end of the display font (`font-stretch: 66%`) at viewport width, clipped by the stage so it never causes horizontal overflow.
- The word is `aria-hidden` decoration; the real heading and a polite status line announce the variant.
- Keyboard: Tab reaches every variant; ArrowLeft, ArrowRight, Home and End move the selection inside the group.
- Touch: variant buttons are 48px targets with a short press (scale .96); nothing depends on hover.
- prefers-reduced-motion: word and colour change instantly; selection behaviour is unchanged.
- Three colours on screen at once: the ink, a cream, and one variant hue in three steps.

## Credits

- Pattern B (giant type behind the product) from the study of [@ayzz.thedesigner](https://www.instagram.com/ayzz.thedesigner) in [docs/how-top-designers-build-unique-sites.md](../../docs/how-top-designers-build-unique-sites.md) section 9. Written from scratch; no code or assets copied.
- The demo product (Aria One, a fictional demo brand) is an inline SVG drawn for this component. No external assets.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
