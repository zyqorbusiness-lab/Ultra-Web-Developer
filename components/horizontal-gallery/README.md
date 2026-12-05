# Horizontal gallery

A pinned horizontal scroll gallery on wide screens: vertical scroll travels the track sideways with per-card parallax, drag, buttons, progress and a counter. On phones and under reduced motion it becomes a native scroll-snap row.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/horizontal-gallery/](https://zyqor-concepts.sites.tab.bot/components/horizontal-gallery/) (desktop and phone)

## Files

- `index.html` (demo page)
- `horizontal-gallery.css`
- `horizontal-gallery.js`

To use it, copy `horizontal-gallery.js` and `horizontal-gallery.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="horizontal-gallery.css">
<div class="hg" data-horizontal-gallery role="region"
     aria-label="Selected work gallery">
  <div class="hg-pin">
    <div class="hg-track">
      <article class="hg-card">
        <div class="hg-shot">
          <div class="hg-art"><svg>...</svg><b>01</b></div>
        </div>
        <div class="hg-meta">
          <h3>Project name</h3>
          <p>One or two lines about the work.</p>
          <ul class="hg-tags"><li>Concept</li></ul>
        </div>
      </article>
      <!-- one article per card -->
    </div>
    <div class="hg-bar">
      <span data-hg-count aria-live="polite">01 / 05</span>
      <div class="hg-prog" aria-hidden="true">
        <span class="hg-fill"></span>
      </div>
      <button class="hg-nav" type="button" data-hg-prev>Previous</button>
      <button class="hg-nav" type="button" data-hg-next>Next</button>
    </div>
  </div>
</div>
<script src="horizontal-gallery.js"></script>

<!-- or by hand -->
<script>
  var ctl = ZyqorComponents.horizontalGallery(
    document.querySelector('.hg'),
    { breakpoint: 860, onCard: function (i, card) {} });
  // ctl.goTo(2) / ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `breakpoint` (JS) | 860 | Viewport width in px above which the gallery pins. Below it, the scroll-snap row is used. |
| `onCard` (JS) | none | Called with the index and card when the current card changes. |
| `.hg-card` width | min(62vw, 680px) pinned | Card size in pinned mode. The scroll length follows automatically. |
| Drag factor (JS) | 1.4 | How much page scroll one pixel of mouse drag produces. |

## States

| State | What you see | How |
|---|---|---|
| Pinned | Track travels sideways as you scroll down | `.is-pinned`, CSS sticky pin, JS transform |
| Dragging | Grabbing cursor, card links paused | `.is-dragging` after 6px of mouse travel |
| Current card | Counter and progress track it | `aria-live` count, `.is-active` on the card |
| Row mode | Swipeable scroll-snap row | Below the breakpoint, or reduced motion |
| Focus-visible | 2px deep outline offset 3px | `:focus-visible` in CSS |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Wide screens: the section gets the scroll length as its own height and the pin sticks inside it with CSS `position: sticky`. No fixed positioning swap, so no layout shift when the pin starts or ends, and the browser keeps the pin on the compositor.
- Vertical scroll becomes horizontal travel with an exponential damp, so the track glides and settles instead of locking to the scrollbar. Artwork inside each card drifts against the travel for a parallax read.
- Drag to scroll with the mouse: the drag moves the page scroll at 1.4x, and a click after a real drag is swallowed so card links do not fire by accident.
- Previous and Next buttons scroll to card positions. The counter announces the current card with `aria-live="polite"`, and the progress bar tracks overall travel.
- Narrow screens (860px and below) and `prefers-reduced-motion`: no pin and no transforms. The track is a native horizontal scroll-snap row, the buttons scroll cards into view, and the bar follows `scrollLeft`.

## Animation

- **What moves:** the whole track sideways, the artwork inside each card (a smaller counter-drift, scaled 1.12 so edges never show), the progress fill, and the counter.
- **How it moves:** scroll progress is damped with `1 - exp(-9dt)` per frame, so the track eases toward the scroll position and settles softly. Each card's artwork shifts up to 14px against the travel based on where the card sits in the viewport, which reads as depth. The loop stops as soon as the track has caught up.
- **What triggers it:** vertical scrolling through the pinned section (primary), mouse drag on the track (which drives the same page scroll), or the Previous and Next buttons (smooth scroll to a card position). In row mode the only motion is native scroll-snap. Under reduced motion there is no pin, no damp and no parallax.

## Why this tech

CSS owns the sticky pin and the phone layout (a native scroll-snap row). JS owns the desktop track transform with exponential damping, because the track has to follow vertical scroll with smoothing and per-card parallax, which needs a per-frame calculation. Drag uses pointer events in JS; the snap row needs no JS at all.

## Credits

- Technique adapted from the pinned project gallery in `site/fx.js` and `site/fx.css` of the Zyqor Studio portfolio source (Sujon Hoque, MIT): sticky pin instead of a scripted pin, scroll-length section, drag to scroll, per-card media parallax, progress bar and counter. Rebuilt without GSAP so it has no dependencies. No site files copied.
- The demo artwork is inline SVG. No external assets.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
