# Flavour flood

Switching flavour floods the stage with the new colour from the product outward, the ink swaps mid-flood, the name rolls and the product spins. Dots, buttons, arrow keys and drag all switch. Reduced motion swaps instantly.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/flavour-flood/](https://zyqor-concepts.sites.tab.bot/components/flavour-flood/) (desktop and phone)

## Files

- `index.html` (demo page)
- `flavour-flood.css`
- `flavour-flood.js`

To use it, copy `flavour-flood.js` and `flavour-flood.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="flavour-flood.css">
<div class="ff" data-flavour-flood>
  <div class="ff-flood" aria-hidden="true"></div>
  <div class="ff-ghost" aria-hidden="true">
    <span class="ff-ghost-t">Lime Bolt</span>
  </div>
  <div class="ff-stage" role="group"
       aria-roledescription="carousel"
       aria-label="Flavours. Use the arrow keys or buttons.">
    <svg class="ff-can" viewBox="0 0 180 300">
      <path class="ff-canbody" d="..."/>
    </svg>
  </div>
  <div class="ff-ui">
    <div>
      <p class="ff-idx"><b class="ff-num">01</b> / 03</p>
      <h2 class="ff-name"><span class="ff-name-t">Lime Bolt</span></h2>
      <p class="ff-notes">Tasting notes.</p>
      <ul class="ff-chips"><li>Citrus</li></ul>
    </div>
    <div class="ff-ctl">
      <div class="ff-dots" role="tablist" aria-label="Choose a flavour">
        <button class="ff-dot" type="button" role="tab"
          aria-label="Lime Bolt" aria-selected="true"
          data-ff-name="Lime Bolt" data-ff-bg="#5A7A1E"
          data-ff-ink="#F4F7E8" data-ff-acc="#F2B33D"
          data-ff-can="#7FA32E"
          data-ff-notes="Key lime, yuzu zest and ginger."
          data-ff-chips="Citrus|Ginger|Ice cold">
          <i aria-hidden="true"></i>
        </button>
        <!-- one dot per flavour -->
      </div>
      <div class="ff-arrows">
        <button class="ff-arrow" type="button" data-ff-prev
                aria-label="Previous flavour">...</button>
        <button class="ff-arrow" type="button" data-ff-next
                aria-label="Next flavour">...</button>
      </div>
    </div>
  </div>
  <p class="sr-only" data-ff-status aria-live="polite"></p>
</div>
<script src="flavour-flood.js"></script>

<!-- or by hand -->
<script>
  var ctl = ZyqorComponents.flavourFlood(
    document.querySelector('.ff'),
    { onChange: function (i, f) {} });
  // ctl.select(1) / ctl.next() / ctl.prev()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `onChange` (JS) | none | Called with the index and flavour data after every switch. |
| `data-ff-bg` / `ink` / `acc` / `can` | per dot | Flavour colours: stage background, text ink, accent, product body. Keep ink on bg at AA contrast. |
| `data-ff-notes` / `chips` | per dot | Tasting notes line, and chips separated by `\|`. |
| Flood duration (JS) | 1050ms | Circle growth time. The ink swap happens at 32% of it. |
| Drag threshold (JS) | 160px (70px touch) | Drag distance that switches flavour. A fast flick also switches. |

## States

| State | What you see | How |
|---|---|---|
| Flooding | New colour grows from the product | Circle `clip-path` overlay, 1050ms |
| Ink swap | Text colour flips mid-flood | At 32% of the flood, JS sets the variables |
| Active dot | Dot stretched into a pill | `[aria-selected="true"]` |
| Dragging | Product rotates with the pointer | Pointer move on the stage |
| Focus-visible | 2px ink outline offset 3px | `:focus-visible` in CSS |
| Reduced motion | Instant colour and text swap | `prefers-reduced-motion` in CSS and JS |

## Behaviour (desktop, phone, keyboard, reduced motion)

- The flood is a circle `clip-path` on an overlay in the new background colour, grown from the product centre over 1050ms on a cubic ease. At 32% the ink, accent and product colours swap, so text is never read against the wrong background. When the flood completes, the stage background takes the colour and the overlay resets.
- The product spins a full turn in the switch direction and recolours with the flood. Dragging it rotates it live; a long drag (160px, 70px on touch) or a fast flick switches flavour.
- The flavour name and the ghost word roll: out in the switch direction over 380ms, text swaps, then back in on an expo ease. Notes and chips swap at the same beat.
- Dots are a real `tablist` with `aria-selected`; the active dot stretches into a pill. ArrowLeft and ArrowRight on a dot move and focus. Prev and Next buttons step one flavour. A screen-reader status announces each switch.
- Flavour data lives on the dot buttons (`data-ff-bg`, `data-ff-ink`, `data-ff-acc`, `data-ff-can`, `data-ff-notes`, `data-ff-chips`), so adding a flavour is one more button.
- prefers-reduced-motion: instant swap. No flood, no spin, no roll.

## Animation

- **What moves:** the flood circle, the product (spin and colour), the flavour name and ghost word (roll), the notes and chips (swap at the roll beat), and the active dot (stretch).
- **How it moves:** the flood grows from 0% to 150% circle radius over 1050ms on a cubic ease-in-out, centred on the product, so the new colour visibly pours out of the can. The product rotates 360 degrees in the switch direction over 900ms on an expo ease while its body colour crossfades. The name exits at 110% in the switch direction over 380ms, swaps, and re-enters from the opposite side over 800ms. The dot stretch runs 500ms.
- **What triggers it:** clicking a dot, the prev and next buttons, arrow keys on a focused dot, or dragging the product past the threshold (or flicking it). Rapid switches cancel the running flood and start from the product again. Under reduced motion none of this animates: colours and text swap instantly.

## Why this tech

CSS owns the flood shape (a circle clip-path) and every colour swap. JS runs the timing: it starts the flood from the can position, swaps the ink partway through, and reads drag distance and flick velocity, because the choreography depends on where the pointer is and how fast it moved.

## Credits

- Choreography adapted from the flavour carousel in `site/lab/volt/app.js` and `style.css` of the Zyqor Studio portfolio source (Sujon Hoque, MIT): the circle flood from the can, the mid-flood ink swap, the name roll, the ghost word, drag to switch and the dot tablist. The original spins a 3D can with GSAP; this component spins an inline SVG with CSS and drives the flood with rAF, and uses calmer AA-safe colours. No site files copied.
- The demo can is an inline SVG drawing. No external assets.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
