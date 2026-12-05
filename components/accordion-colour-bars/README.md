# Accordion colour bars

A row of colour bars where the active bar grows and the rest narrow to spines. Click, hover, arrow keys and prev or next buttons switch, and the stage tint, product colour, name and counter follow. Reduced motion switches instantly.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/accordion-colour-bars/](https://zyqor-concepts.sites.tab.bot/components/accordion-colour-bars/) (desktop and phone)

## Files

- `index.html` (demo page)
- `accordion-colour-bars.css`
- `accordion-colour-bars.js`

To use it, copy `accordion-colour-bars.js` and `accordion-colour-bars.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="accordion-colour-bars.css">
<div class="acb" data-accordion-colour-bars>
  <div class="acb-grid">
    <div class="acb-stage">
      <svg class="acb-prod" viewBox="0 0 240 200">
        <path class="acb-fab" d="..."/>
      </svg>
      <p class="acb-tag"><b data-acb-name>Olive Grove</b></p>
      <div class="acb-counter">
        <span class="acb-odo" data-acb-odo aria-label="01">01</span>
        <span class="acb-of">/ 05</span>
        <div class="acb-arrows">
          <button class="acb-arr" type="button" data-acb-prev
                  aria-label="Previous colour">...</button>
          <button class="acb-arr" type="button" data-acb-next
                  aria-label="Next colour">...</button>
        </div>
      </div>
    </div>
    <div class="acb-acc" role="group"
         aria-label="Choose a colour collection">
      <button class="acb-bar on" type="button" aria-pressed="true"
              style="--bc:#6B7440" data-acb-col="#6B7440"
              data-acb-title="Olive Grove">
        <span class="acb-n">01</span><span class="acb-v">Olive</span>
        <span class="acb-body">
          <span class="acb-k">Collection 01</span>
          <span class="acb-t">Olive Grove</span>
          <span class="acb-p">One or two lines.</span>
        </span>
      </button>
      <!-- one button per colour -->
    </div>
  </div>
  <p data-acb-status aria-live="polite"></p>
</div>
<script src="accordion-colour-bars.js"></script>

<!-- or by hand -->
<script>
  var ctl = ZyqorComponents.accordionColourBars(
    document.querySelector('.acb'),
    { onChange: function (i, bar) {} });
  // ctl.select(2) / ctl.next() / ctl.prev()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `onChange` (JS) | none | Called with the index and bar after every switch. |
| `hoverDelay` (JS) | 170 | Milliseconds of hover before a bar activates itself. Fine pointers only. |
| `--bc` (per bar) | required | Bar background colour. Match it with `data-acb-col` for the stage tint. |
| `.acb-bar.on` flex-grow | 9 | How much wider the active bar is than a spine. Raise it for a bolder accordion. |

## States

| State | What you see | How |
|---|---|---|
| Active bar | Wide, body copy visible, number top-left | `.on` plus `aria-pressed="true"` |
| Spine | Narrow, vertical name, number centred | Default bar state |
| Hover (spine) | Slight brighten | `filter: brightness(1.07)` |
| Focus-visible | 2px ink outline offset 3px | `:focus-visible` in CSS |
| Pressed (arrows) | Scale .96 | `:active` in CSS |
| Reduced motion | Instant switches, no rolls | `prefers-reduced-motion` in CSS and JS |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Every bar is a real `<button>` with `aria-pressed`. The active bar grows with `flex-grow` over 850ms on a wipe curve; inactive bars keep a vertical name spine and brighten slightly on hover.
- Hover intent: on fine pointers, resting on a bar for 170ms switches to it, so sweeping across the row does not strobe through every colour. Touch and reduced motion skip hover entirely.
- Keyboard: Tab reaches every bar; ArrowRight, ArrowDown, ArrowLeft, ArrowUp, Home and End move and focus. Prev and Next buttons step one collection.
- Everything follows the switch: the stage background mixes 13% toward the bar colour, the product fill and the `--acb-cur` variable take the colour, the collection name rolls out and in, and the odometer counter rolls its digits with a 90ms stagger.
- Phones: the bars stack into a column, labels turn horizontal, and the active bar grows downward instead.
- prefers-reduced-motion: all transitions off, switches are instant, hover delay disabled.

## Animation

- **What moves:** the bars (width via flex-grow), the active bar's body copy (fade and rise), the vertical spine labels (fade), the stage background colour, the product fabric colour, the collection name (roll), and the counter digits (roll).
- **How it moves:** bars resize over 850ms on `cubic-bezier(.65,0,.15,1)`, a wipe curve that starts and ends decisively. Body copy waits 300 to 350ms, then fades in over 600ms while rising 16px, so text lands after the bar has room for it. Colour changes (stage tint, fabric) crossfade over 900ms. The name fades and lifts out over 220ms, swaps text, and returns. Counter digits roll over 1.1s on `cubic-bezier(.76,0,.24,1)` with a 90ms per-digit stagger.
- **What triggers it:** clicking a bar, hovering one for 170ms (fine pointers only), arrow keys, Home and End, or the prev and next buttons. Under reduced motion nothing animates: the new state applies instantly.

## Why this tech

CSS flex-grow does the expanding: the open bar grows to nine parts and the transition animates it, so the layout motion is declarative. JS handles intent (hover delay, arrow keys), the page tint mix and the counter roll, because those depend on which bar is active and on colour maths CSS cannot compute from a data attribute.

## Credits

- Pattern adapted from the Nook concept in `site/lab/nook/app.js`, `style.css` and `index.html` of the Zyqor Studio portfolio source (Sujon Hoque, MIT): the flex-grow accordion bars, hover intent, arrow keys, odometer counter and page tint that follows the colour. The original drives a 3D chair; this component recolours an inline SVG instead. No site files copied.
- The demo chair is an inline SVG drawing. No external assets.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
