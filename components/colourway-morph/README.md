# Colourway morph

A variant switcher where picking a colourway floods the background, headline, buttons and product with that colour in one 600ms morph.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/colourway-morph/](https://zyqor-concepts.sites.tab.bot/components/colourway-morph/) (desktop and phone)

## Files

- `index.html` (demo page)
- `colourway-morph.css`
- `colourway-morph.js`

To use it, copy `colourway-morph.js` and `colourway-morph.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="colourway-morph.css">
<div class="cm" data-colourway-morph>
  <div class="cm-stage">
    <h2 class="cm-title">Vela Court <span data-cm-name>Clay</span></h2>
    <p data-cm-blurb>A court runner in fired clay.</p>
    <div class="cm-swatches" role="group" aria-label="Colourway">
      <button class="cm-swatch" type="button" aria-pressed="true"
        style="--sw:#C6532F" data-accent="#C6532F" data-strong="#8A3418"
        data-tint="#F3E2D6" data-label="Clay" data-name="Clay"
        data-blurb="A court runner in fired clay.">
        <span class="cm-dot" aria-hidden="true"></span>Clay
      </button>
      <!-- one button per colourway -->
    </div>
    <p data-cm-status aria-live="polite"></p>
  </div>
</div>
<script type="module" src="colourway-morph.js"></script>

<!-- or by hand -->
<script type="module">
  import { colourwayMorph } from './colourway-morph.js';
  const ctl = colourwayMorph(document.querySelector('.cm'), {
    onChange: (i, btn) => { /* update price, gallery, cart */ },
  });
  // ctl.select(2) / ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `data-accent / data-strong / data-tint` | required per swatch | The variant hue in three steps: solid for the product, strong for text and buttons, tint for the stage background. |
| `data-label / data-name / data-blurb` | button text | Announced label, headline suffix and blurb swapped on select. |
| `onChange` (JS) | none | Called with the index and button after every selection. |
| `--cm-dur / --cm-ease` | .6s / cubic-bezier(.65,0,.35,1) | Morph timing. Keep the wipe curve so every colour lands together. |

## States

| State | What you see | How |
|---|---|---|
| Selected | Swatch ringed in the strong step, stage flooded with the variant | `aria-pressed="true"` plus the three CSS variables on the root |
| Hover (pointer: fine) | Swatch border deepens | Border colour only; no movement on hover |
| Focus-visible | 2px strong outline offset 3px | `:focus-visible` in CSS |
| Pressed | Scale .96 | `:active` in CSS (works without JS) |
| Reduced motion | Colour change is instant | `prefers-reduced-motion` in CSS; selection behaviour unchanged |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Each swatch is a real `<button>` with `aria-pressed`; only one is pressed at a time.
- Selecting a variant sets `--cm-accent`, `--cm-strong` and `--cm-tint` on the root, so the stage, headline, buttons and product fill morph together over 600ms with `cubic-bezier(.65,0,.35,1)`.
- Keyboard: Tab reaches every swatch; ArrowLeft, ArrowRight, Home and End move the selection inside the group.
- Touch: swatches are 48px targets with a short press (scale .96); nothing depends on hover.
- prefers-reduced-motion: the colour change is instant; selection behaviour is unchanged.
- Three colours on screen at once: the ink, a cream, and one variant hue in three steps. Text always sits on the strong step, so contrast holds for every variant.
- The status line is `aria-live="polite"`, so screen readers hear the new colourway.

## Credits

- Pattern A (colourway morph) from the study of [@ayzz.thedesigner](https://www.instagram.com/ayzz.thedesigner) in [docs/how-top-designers-build-unique-sites.md](../../docs/how-top-designers-build-unique-sites.md) section 9. Written from scratch; no code or assets copied.
- The demo product (Vela Court, a fictional demo brand) is an inline SVG drawn for this component. No external assets.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
