# Price odometer

Digits roll like a mechanical counter, staggered left to right, with currency prefix, suffix, decimals and thousands grouping. Optional count-up on scroll into view. Screen readers hear one clean number. Reduced motion sets values instantly.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/price-odometer/](https://zyqor-concepts.sites.tab.bot/components/price-odometer/) (desktop and phone)

## Files

- `index.html` (demo page)
- `price-odometer.css`
- `price-odometer.js`

To use it, copy `price-odometer.js` and `price-odometer.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="price-odometer.css">

<span class="po po--big" data-price-odometer
      data-value="300" data-prefix="$" data-suffix=" fixed"
      data-count="true">
  <span class="po-pre" aria-hidden="true">$</span>
</span>

<span class="po po--mid" data-price-odometer
      data-value="4.9" data-decimals="1" data-count="true"></span>

<script src="price-odometer.js"></script>

<!-- or by hand -->
<script>
  var price = ZyqorComponents.priceOdometer(
    document.querySelector('.po'),
    { value: 300, prefix: '$', count: true });
  price.set(1000);  // rolls (and counts) to the new value
  price.get();      // 1000
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `value` / `data-value` | 0 | The number to show. Decimals follow the `decimals` option. |
| `prefix` / `suffix` | empty | Part of the accessible name, for example `$` and ` fixed`. Add matching `.po-pre` / `.po-suf` spans for the visual side. |
| `decimals` | 0 | Fraction digits to show. |
| `count` / `data-count` | false | Animate the number itself (ease-out cubic) while digits roll. Counts from zero on first view. |
| `duration` / `stagger` | 1200 / 90 | Count duration in ms, and per-digit roll delay in ms. |
| `.po--big` / `.po--mid` | inherit | Size presets. Or set any font-size on `.po`; digits scale with it. |

## States

| State | What you see | How |
|---|---|---|
| At rest | Digits settled on the value | Columns translated to their digit |
| Rolling | Digits travel through 0 to 9 to the new value | 1.1s transform per column, staggered |
| Counting | Value eases while digits roll through intermediates | `data-count="true"`, ease-out cubic |
| Reduced motion | Value appears instantly | `prefers-reduced-motion` in CSS and JS |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Each digit is a column of 0 to 9 inside a 1em window. Setting a value translates every column by its digit times 10%, with a 90ms stagger left to right, on a 1.1s wipe curve. The roll is pure CSS transform, so it stays on the compositor.
- Formatting: thousands grouping with commas, optional decimals, and a prefix and suffix that are part of the accessible name (write them as `.po-pre` and `.po-suf` spans for the visual side).
- Count-up mode (`data-count="true"`): the number itself eases from the old value to the new one over 1.2s while the digits roll through every intermediate value. On first view it counts from zero, once.
- Accessibility: the element carries `role="text"` and an `aria-label` with the full formatted value; a visually hidden node mirrors it. The digit columns are `aria-hidden`.
- Digit columns are rebuilt only when the shape changes (digit count or separators), so a running count reuses the same columns and never flickers.
- prefers-reduced-motion: no roll and no count. Values set instantly.

## Animation

- **What moves:** each digit column rolls vertically through 0 to 9 to land on its new digit. In count mode the underlying number also travels, so columns roll continuously through intermediate values.
- **How it moves:** a column is a 10-digit strip translated by digit times 10% of its height, over 1.1s on `cubic-bezier(.76,0,.24,1)` with a 90ms delay per position, left to right. The count runs on an ease-out cubic over 1.2s, fast at first and settling into the final value. Because both run together, big jumps look like a slot machine settling; small changes look like a single click of a counter.
- **What triggers it:** calling `set(value)`, clicking a control wired to it (the demo plan buttons), or the element scrolling into view for the first time in count mode. Under reduced motion nothing moves: the final value renders immediately.

## Why this tech

CSS transitions do the rolling: each digit column is a strip translated by transform, so the motion runs on the compositor. JS builds the columns, formats grouping and decimals, and runs the count-up, because splitting a number into digits and easing a count are data work, not styling work.

## Credits

- Technique adapted from the odometer counters in `site/lab/nook/app.js` (the collection counter) and `site/lab/volt/app.js` (the stat odometers) of the Zyqor Studio portfolio source (Sujon Hoque, MIT): digit columns, per-digit delay, translateY by digit. Extended with grouping, decimals, count-up and a clean accessible name. No site files copied.
- No external assets.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
