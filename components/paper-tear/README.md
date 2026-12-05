# Paper tear

A paper layer tears open on scroll to reveal the content beneath. The tear line is a seeded jagged path with pale fibre edges, the halves slide and rotate apart, and a button scrolls through the tear for keyboard users. Reduced motion shows the content directly.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/paper-tear/](https://zyqor-concepts.sites.tab.bot/components/paper-tear/) (desktop and phone)

## Files

- `index.html` (demo page)
- `paper-tear.css`
- `paper-tear.js`

To use it, copy `paper-tear.js` and `paper-tear.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="paper-tear.css">
<div class="pt" data-paper-tear>
  <div class="pt-stage">
    <div class="pt-content">
      <h3>Fresh off the roast.</h3>
      <p>What the tear reveals.</p>
      <a class="pt-cta" href="#order">Order</a>
    </div>
    <div class="pt-tear" aria-hidden="true">
      <div class="pt-tw pt-tw-l">
        <div class="pt-half">
          <div class="pt-paper">
            <div class="pt-paper-in">
              <b>Ember &amp; Oak</b>
              <span>Sealed for freshness</span>
            </div>
          </div>
        </div>
        <svg class="pt-fib" aria-hidden="true"></svg>
      </div>
      <div class="pt-tw pt-tw-r">...same paper...</div>
    </div>
    <div class="pt-cue" aria-hidden="true">
      <span>Scroll to tear it open</span>
    </div>
    <button class="pt-open" type="button" data-pt-open>
      Tear it open
    </button>
  </div>
</div>
<script src="paper-tear.js"></script>

<!-- or by hand -->
<script>
  var ctl = ZyqorComponents.paperTear(document.querySelector('.pt'), {
    seed: 23, onOpen: function () { /* fully torn */ }
  });
  // ctl.open() / ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `seed` (JS) | 23 | Seed for the tear line. Same seed, same rip, every load. |
| `onOpen` (JS) | none | Called once when the tear first reaches 100%. |
| `.pt` height | 300vh | Scroll length of the tear. Taller means a slower, more deliberate rip. |
| `--pt-paper` | #6B3E2E | Paper face colour. The fibre edge colours are set in JS. |

## States

| State | What you see | How |
|---|---|---|
| Sealed | Paper covers the stage, cue visible | Progress 0, halves at rest |
| Tearing | Halves slide and rotate apart, fibre edges ride the rip | Scroll progress through the section |
| Open | Content revealed, tear layer hidden | `.is-open` at 100% progress |
| Focus-visible | 2px ink outline offset 3px | `:focus-visible` in CSS |
| Reduced motion | Content only, no paper | `prefers-reduced-motion` in CSS and JS |

## Behaviour (desktop, phone, keyboard, reduced motion)

- The tear line is a seeded jagged path: a sine base with per-step random offsets, rebuilt on resize. Height-only resizes on touch devices (the URL bar sliding) are ignored, so the line never jumps mid-scroll.
- Each half is clipped to its side of the line with `clip-path: path()`. The fibre edge is an SVG ribbon along the line, roughened with an `feTurbulence` displacement filter, in the pale colour of torn paper core.
- Scroll progress drives the tear with a resist-then-give ease: the first 12% of scroll barely moves the paper, then the halves slide out and rotate from their outer edges. The content beneath fades and settles in as the tear passes 30%.
- At 100% the tear layer hides itself (`visibility: hidden`), so it never intercepts clicks. Scrolling back up re-seals the paper, because the whole effect is a pure function of scroll position.
- The Tear it open button smooth-scrolls through the section, which is the keyboard path to the same reveal. The tear layer itself is `aria-hidden`; the content underneath is always in the accessibility tree.
- prefers-reduced-motion: no paper, no pin. The content shows directly and the button hides.

## Animation

- **What moves:** the two paper halves (translate and rotate), the fibre ribbons riding with them, the scroll cue (fade), and the revealed content (fade, rise, slight scale).
- **How it moves:** scroll progress is remapped with a resist-then-give curve: the first 12% of travel produces only 2.5% of opening, then a cubic ease-in-out runs the rest. The left half travels 64vw left, 7vh down and rotates 9 degrees from its left edge; the right half mirrors it. Content opacity and transform follow a smoothstep from 30% to 95% of the tear, so it is still settling as the last paper leaves.
- **What triggers it:** scrolling through the 300vh section (primary), or the Tear it open button, which smooth-scrolls to the end of the section and plays the same motion. Scrolling back up reverses everything. Under reduced motion nothing animates: the paper layer is removed and the content is static.

## Why this tech

CSS owns the tear look: clip-path halves, the fibre ribbons and the drop shadow. JS generates the jagged path once (seeded, so both halves match) and maps scroll to tear progress, because the path has to be random-looking yet identical on both sides, and the resist-then-give ease is a scroll calculation.

## Credits

- Technique adapted from the roast-paper tear in `site/lab/ember/app.js` and `style.css` of the Zyqor Studio portfolio source (Sujon Hoque, MIT): the seeded jagged path, clip-path halves, fibre ribbons with turbulence displacement, and the resist-then-give easing. The original tears a fixed full-page layer; this component keeps the same machinery inside a section with a sticky stage. No site files copied.
- The demo cup is an inline SVG drawing. No external assets.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
