# Exploded callouts

A product diagram whose layers separate on toggle or scroll, with thin lines and pill labels pointing at each part.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/exploded-callouts/](https://zyqor-concepts.sites.tab.bot/components/exploded-callouts/) (desktop and phone)

## Files

- `index.html` (demo page)
- `exploded-callouts.css`
- `exploded-callouts.js`

To use it, copy `exploded-callouts.js` and `exploded-callouts.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="exploded-callouts.css">
<div class="ec" data-exploded-callouts>
  <div class="ec-head">
    <h3>Halo Table Lamp</h3>
    <button class="ec-toggle" type="button" aria-expanded="false">
      <span data-ec-label>Explode the view</span>
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
    </button>
  </div>
  <div class="ec-figure" role="group" aria-label="Lamp diagram">
    <svg class="ec-diagram" viewBox="0 0 360 430" role="img"
      aria-label="Shade, bulb, stem and base">
      <line class="ec-guide" x1="180" y1="18" x2="180" y2="412"/>
      <g class="ec-layer ec-layer-shade">...</g>
      <g class="ec-layer ec-layer-bulb">...</g>
      <g class="ec-layer ec-layer-stem">...</g>
      <g class="ec-layer ec-layer-base">...</g>
    </svg>
    <ul class="ec-pills">
      <li class="ec-pill ec-pill-shade"><b aria-hidden="true">1</b><span>Spun shade</span></li>
      <!-- one pill per part -->
    </ul>
  </div>
  <p data-ec-status aria-live="polite"></p>
</div>
<script type="module" src="exploded-callouts.js"></script>

<!-- or by hand -->
<script type="module">
  import { explodedCallouts } from './exploded-callouts.js';
  const ctl = explodedCallouts(document.querySelector('.ec'), {
    autoOnView: false, onToggle: (open) => { /* track it */ },
  });
  // ctl.explode() / ctl.assemble() / ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `autoOnView` (JS) | true | Explode once when the diagram first scrolls into view. Skipped under reduced motion or after manual use. |
| `onToggle` (JS) | none | Called with true or false after every explode or assemble. |
| `.ec-layer-*` transforms | shade -64, bulb -30, stem +8, base +44px | Travel distance per part. Set per product in CSS. |
| `.ec-pill` positions | one class per part | Where each label sits on desktop. On phones labels stack in list order. |

## States

| State | What you see | How |
|---|---|---|
| Assembled | Product whole, labels hidden (desktop) or dimmed (phone) | Default, `aria-expanded="false"` |
| Exploded | Layers separated on a dashed guide, labels shown with leader lines | `.is-exploded` on the root, `aria-expanded="true"` |
| Focus-visible | 2px deep outline offset 3px on the toggle | `:focus-visible` in CSS |
| Pressed | Scale .96 | `:active` in CSS |
| Reduced motion | Instant separation, no auto-open on scroll | `prefers-reduced-motion` in CSS and JS |

## Behaviour (desktop, phone, keyboard, reduced motion)

- The toggle is a real `<button>` with `aria-expanded` and `aria-controls`; pressing it separates the layers over 600ms with `cubic-bezier(.65,0,.35,1)` and fades in the pill labels.
- Labels are real HTML text in a list, each joined to its part by a thin line. On phones the lines drop away and the labels stack under the diagram in number order, so nothing is lost.
- The diagram explodes once when it first scrolls into view (IntersectionObserver), unless the user has already used the toggle.
- Keyboard: the toggle is the only control, so Tab and Enter or Space do everything.
- prefers-reduced-motion: separation is instant and nothing auto-opens on scroll.
- Layer travel is plain CSS transforms on SVG groups, so any product diagram works: give each part a class and a distance.
- The status line is `aria-live="polite"`, so screen readers hear the view change.

## Credits

- Pattern F (callouts and exploded views) from the study of [@ayzz.thedesigner](https://www.instagram.com/ayzz.thedesigner) in [docs/how-top-designers-build-unique-sites.md](../../docs/how-top-designers-build-unique-sites.md) section 9. Written from scratch; no code or assets copied.
- The demo diagram (Halo Table Lamp, a fictional demo brand) is an inline SVG drawn for this component. No external assets.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
