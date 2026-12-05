# Floating UI carousel

Dashboard cards in a CSS 3D row: centre card flat, side cards angled, with buttons, dots, arrow keys and swipe. No WebGL; reduced motion repositions instantly.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/floating-ui-carousel/](https://zyqor-concepts.sites.tab.bot/components/floating-ui-carousel/) (desktop and phone)

## Files

- `index.html` (demo page)
- `floating-ui-carousel.css`
- `floating-ui-carousel.js`

To use it, copy `floating-ui-carousel.js` and `floating-ui-carousel.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="floating-ui-carousel.css">
<div class="fuc" data-floating-ui-carousel>
  <div class="fuc-stage" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Example dashboard cards">
    <div class="fuc-track">
      <article class="fuc-card" data-title="Weekly signups">
        <div class="fuc-card-head">
          <span class="fuc-dots-win" aria-hidden="true"><i></i><i></i><i></i></span>
          <h3 class="fuc-card-title">Weekly signups</h3>
          <span class="fuc-tag">Example</span>
        </div>
        <div class="fuc-chart" aria-hidden="true"><svg viewBox="0 0 340 150">...</svg></div>
        <div class="fuc-foot"><span>Signups this week</span><b>1,284</b></div>
      </article>
      <!-- more .fuc-card blocks -->
    </div>
  </div>
  <div class="fuc-controls">
    <button class="fuc-btn fuc-prev" type="button" aria-label="Previous card">...</button>
    <div class="fuc-dots" role="group" aria-label="Choose a card"></div>
    <button class="fuc-btn fuc-next" type="button" aria-label="Next card">...</button>
  </div>
  <p class="fuc-live fuc-sr" aria-live="polite"></p>
</div>
<script type="module" src="floating-ui-carousel.js"></script>

<!-- or by hand -->
<script type="module">
  import { floatingUiCarousel } from './floating-ui-carousel.js';
  const ctl = floatingUiCarousel(document.querySelector('.fuc'), { loop: true });
  // ctl.next() / ctl.prev() / ctl.goTo(2) / ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `start` (JS) | 0 | Index of the card centred on load. |
| `loop` (JS) | true | Wrap from last card to first. When false, the end buttons disable at the ends. |
| `onChange` (JS) | null | Called with the new index after every change. |
| `data-title` | card title text | Name used in dot labels and the live announcement. |
| `--fuc-bg / --fuc-ink / --fuc-acc` | from --bg / --ink / --acc | The three colours. No black, purple or neon backgrounds. |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Cards sit on a perspective stage (1200px): the centre card is flat and full size, neighbours are scaled down (0.86, then 0.72) and turned with `rotateY` (26deg, then 36deg). JS only assigns each card a `data-pos` offset from -2 to 2; CSS does the geometry. Cards beyond two steps away are hidden.
- Controls: previous and next buttons (44px), dot buttons (44px hit area), ArrowLeft and ArrowRight plus Home and End while the stage is focused, pointer swipe or drag on the stage (40px threshold), and clicking a side card to centre it. Loops by default.
- Accessibility: a visually hidden `aria-live="polite"` region announces "Card N of M: title" on every change. Off-centre cards are `aria-hidden="true"` and any focusable children are taken out of the tab order (`tabindex="-1"`, restored when the card centres); they stay clickable for pointer users who want to centre them.
- Without JS the cards are a plain scroll-snap row and the controls stay hidden, so nothing is unreachable.
- Phone (680px and under): the row flattens (900px perspective, 14deg and 20deg turns, centre card 82 percent wide) and stays swipeable with no page overflow.
- Demo data: Petal Metrics is a fictional brand; every number on the cards is example data and each card carries an "Example" tag.

## Why this tech

CSS 3D transforms do the geometry (perspective, rotateY, scale per `data-pos` slot) and the 520ms glide; JS only assigns offsets and handles input/accessibility. WebGL would add a render loop and break text selection and focus for zero visual gain at this depth.

## Animation

- Card change (trigger: button, dot, key, swipe or side-card click): every card glides to its new slot over 520ms with the house ease-out curve `cubic-bezier(.16,1,.3,1)`, moving with translateX, rotateY and scale together, so the row visibly turns in 3D. Opacity fades on the same 520ms timing. Centre slot: no transform; one step out: translateX 64 percent, rotateY 26deg, scale 0.86; two steps out: translateX 116 percent, rotateY 36deg, scale 0.72 (phone values are flatter, see Behaviour).
- Active dot (same trigger): grows to 1.3 times its size and takes the accent colour over 250ms ease-out.
- There is no idle drift or autoplay; the row only moves when someone asks it to.
- prefers-reduced-motion: the card transition is removed, so cards reposition instantly; every control still works.

## Credits

- 3D card row technique (perspective stage, rotateY offsets, centre card flat) rebuilt from scratch in plain CSS transforms. Technique only; no designs, assets or copy reproduced. Charts are original inline SVG.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
