# Orbit fan

Items on a ring rotate the active one to the front. Buttons, numbered dots, arrow keys and drag or swipe all move the ring.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/orbit-fan/](https://zyqor-concepts.sites.tab.bot/components/orbit-fan/) (desktop and phone)

## Files

- `index.html` (demo page)
- `orbit-fan.css`
- `orbit-fan.js`

To use it, copy `orbit-fan.js` and `orbit-fan.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="orbit-fan.css">
<div class="of" data-orbit-fan>
  <div class="of-stage">
    <div class="of-ring" aria-hidden="true"></div>
    <ul class="of-list">
      <li><button class="of-item" type="button" aria-pressed="true">
        <svg viewBox="0 0 100 100" aria-hidden="true">...</svg>
        <b>Meridian Ochre</b><span>Brushed case</span>
      </button></li>
      <!-- one item per product -->
    </ul>
  </div>
  <div class="of-controls">
    <button class="of-nav" type="button" data-of-prev>Previous</button>
    <div class="of-dots" role="group" aria-label="Choose"></div>
    <button class="of-nav" type="button" data-of-next>Next</button>
  </div>
  <p data-of-status aria-live="polite"></p>
</div>
<script type="module" src="orbit-fan.js"></script>

<!-- or by hand -->
<script type="module">
  import { orbitFan } from './orbit-fan.js';
  const ctl = orbitFan(document.querySelector('.of'), {
    onChange: (i, item) => { /* update price, details */ },
  });
  // ctl.next() / ctl.prev() / ctl.select(3) / ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `onChange` (JS) | none | Called with the index and item after every move. |
| `--of-step` | clamp(92px, 17vw, 168px) | Horizontal distance between neighbouring items. Smaller on phones so the fan fits. |
| `.of-stage height` | 400px (340px phone) | Ring height. Under reduced motion the stage grows to fit the grid. |
| Drag threshold (JS) | 40px | Pointer travel needed to step the ring. Taps below it still select. |

## States

| State | What you see | How |
|---|---|---|
| Front item | Large, straight, full opacity, ringed border | `aria-pressed="true"` plus `--of-off: 0` |
| Side items | Smaller, tilted, faded by distance | CSS variables from JS, 600ms wipe curve |
| Focus-visible | 2px deep outline offset 3px | `:focus-visible` in CSS |
| Pressed | Scale .96 to .98 | `:active` in CSS |
| Reduced motion | Plain grid list, no transforms | `prefers-reduced-motion` in CSS; selection still works |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Every item is a real `<button>` with `aria-pressed`; the front item is pressed, large and straight, the rest fan out behind it by circular distance.
- Prev and Next buttons and numbered dots move the ring one step or jump straight to an item. Dots carry `aria-current="true"` on the active item.
- Keyboard: Tab reaches every item and control; ArrowLeft, ArrowRight, Home and End move the front item.
- Drag and swipe: pointer events on the stage with a 40px threshold, so a tap still selects and a scroll still scrolls (`touch-action: pan-y`).
- prefers-reduced-motion: the fan becomes a static grid list with no transforms; selection and announcements still work.
- The status line is `aria-live="polite"`, so screen readers hear the new front item.

## Credits

- Pattern E (orbit and radial fans) from the study of [@ayzz.thedesigner](https://www.instagram.com/ayzz.thedesigner) in [docs/how-top-designers-build-unique-sites.md](../../docs/how-top-designers-build-unique-sites.md) section 9. Written from scratch; no code or assets copied.
- The demo items (Meridian, a fictional demo brand) are inline SVG drawings. No external assets.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
