# Side icon nav

A slim vertical icon rail with a sliding active indicator, tooltips on hover and focus, roving tabindex, and a bottom bar on a phone.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/side-icon-nav/](https://zyqor-concepts.sites.tab.bot/components/side-icon-nav/) (desktop and phone)

## Files

- `index.html` (demo page)
- `side-icon-nav.css`
- `side-icon-nav.js`

To use it, copy `side-icon-nav.js` and `side-icon-nav.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="side-icon-nav.css">
<div class="sin" data-side-icon-nav>
  <nav class="sin-rail" aria-label="App">
    <span class="sin-ind" aria-hidden="true"></span>
    <button class="sin-btn" type="button" aria-current="page"
      aria-controls="panel-home" aria-label="Home">
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">...</svg>
      <span class="sin-tip" aria-hidden="true">Home</span>
      <span class="sin-label">Home</span>
    </button>
    <!-- more .sin-btn items -->
  </nav>
  <div class="sin-main">
    <section class="sin-panel" id="panel-home">...</section>
    <!-- more .sin-panel sections, hidden -->
  </div>
</div>
<script type="module" src="side-icon-nav.js"></script>

<!-- or by hand -->
<script type="module">
  import { sideIconNav } from './side-icon-nav.js';
  const ctl = sideIconNav(document.querySelector('.sin'), {
    onChange: (btn, i) => console.log(i),
  });
  // ctl.activate(2) / ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `onChange` (JS) | null | Called with (button, index) after each switch. |
| `aria-controls` | required | Each button names the panel it shows. Panels hide with the `hidden` attribute. |
| `.sin-ind` | created if missing | The sliding active indicator. JS sizes and moves it to the active button. |
| `--sin-bg / --sin-ink / --sin-acc` | from --bg / --ink / --acc | The three colours. No black, purple or neon backgrounds. |

## Behaviour (desktop, phone, keyboard, reduced motion)

- A slim left rail of icon buttons (inline SVG) switches a content panel. The active item carries `aria-current="page"` and a sliding indicator pill behind it.
- Labels: every button has an `aria-label`, a tooltip that fades in on hover and on focus, and a visible text label in the phone bar.
- Keyboard: roving tabindex, so Tab lands on the active item only. ArrowUp and ArrowDown (ArrowLeft and ArrowRight in the phone bar), Home and End move and activate. Enter and Space activate the focused item.
- Phone (680px and under): the rail becomes a bottom bar. A bottom bar keeps all six targets at least 44px wide in thumb reach and leaves the panel above it untouched, which is why it wins over a top row here.
- Touch: every item is at least 44px, with a short press scale and safe-area padding in the phone bar.
- Demo data: Fernline is a fictional brand; all panel content is example data.

## Why this tech

CSS transitions slide the indicator and fade panels (one transform, compositor-run); JS only measures the active button and manages roving tabindex/panel state. A JS animation loop would be strictly heavier for a single sliding pill.

## Animation

- Active indicator (click, tap or arrow key): a pill behind the active button slides to the newly active item over 0.32s with the house ease-out curve `cubic-bezier(.16,1,.3,1)`. JS measures the target button (`offsetLeft` / `offsetTop` / size) and sets one `transform: translate(...)`, so the same code slides vertically in the rail and horizontally in the phone bar. On load and on window resize the indicator is placed instantly, with no slide.
- Panel switch: the incoming panel fades from opacity 0 to 1 and rises 6px over 0.3s with the same ease-out curve (CSS keyframes, backwards fill). The outgoing panel hides at once; there is no cross-fade overlap.
- Tooltip (hover or focus): the label fades in and slides 4px toward the rail over 0.18s ease-out. Desktop rail only; the phone bar shows permanent labels instead.
- Button press: a 0.09s scale to 0.96 while pressed, plus a 0.2s colour change on hover and activation.
- Reduced motion (`prefers-reduced-motion: reduce`): the indicator jumps instantly, panels switch with no fade, tooltips appear without sliding, and the press scale is off.

## Credits

- Pattern from the Beast taste-board round 2 brief (vertical icon rail inside a rounded browser card), rebuilt from scratch. Technique only; no designs, assets or copy reproduced.
- Roving tabindex and arrow key behaviour follow the WAI-ARIA Authoring Practices toolbar pattern.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
