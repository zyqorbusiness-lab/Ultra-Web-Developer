# Worlds sequence

A pinned multi-chapter scroll sequence: chapters crossfade while a product travels between poses and the background colour follows. HUD, chapter rail and jump buttons included. No WebGL, and reduced motion stacks the chapters.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/worlds-sequence/](https://zyqor-concepts.sites.tab.bot/components/worlds-sequence/) (desktop and phone)

## Files

- `index.html` (demo page)
- `worlds-sequence.css`
- `worlds-sequence.js`

To use it, copy `worlds-sequence.js` and `worlds-sequence.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="worlds-sequence.css">
<div class="ws" data-worlds-sequence>
  <div class="ws-pin">
    <div class="ws-back" aria-hidden="true"></div>
    <div class="ws-word" aria-hidden="true">FLASK</div>
    <div class="ws-prod" aria-hidden="true">
      <svg viewBox="0 0 200 260">...</svg>
    </div>
    <section class="ws-ch" data-ws-ch data-ws-name="Colourway"
      data-ws-bg="#E1EAEF" data-ws-acc="#1E7FB8"
      data-ws-x="14" data-ws-y="0" data-ws-s="1" data-ws-r="-6">
      <p class="ws-k">(01) Colourway morph</p>
      <div class="ws-copy">
        <h3>The page follows the product.</h3>
        <p>One short line per world.</p>
      </div>
    </section>
    <!-- one section per chapter -->
    <div class="ws-rail" role="group" aria-label="Chapters"></div>
    <div class="ws-hud" aria-hidden="true">
      <b>01 / 05</b><span>Colourway</span><em><i></i></em>
    </div>
    <p class="sr-only" data-ws-status aria-live="polite"></p>
  </div>
</div>
<script src="worlds-sequence.js"></script>

<!-- or by hand -->
<script>
  var ctl = ZyqorComponents.worldsSequence(document.querySelector('.ws'), {
    onChapter: function (i, ch) { /* chapter changed */ }
  });
  // ctl.goTo(2) / ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `onChapter` (JS) | none | Called with the index and chapter data when the active chapter changes. |
| `data-ws-bg` / `data-ws-acc` | #EFE8D8 / #C27236 | Chapter background and accent colours. Backgrounds lerp near each seam. |
| `data-ws-x` / `y` / `s` / `r` | 0 / 0 / 1 / 0 | Product pose per chapter: x and y in viewport units, scale, rotation in degrees. |
| Chapter height (CSS) | 140vh each | Scroll length per chapter, set by `--ws-n` and the `.ws` height rule. |

## States

| State | What you see | How |
|---|---|---|
| Active chapter | Copy at full opacity, product at its pose | Smoothstep window per chapter |
| Seam | Two chapters crossfade, product mid-journey | Overlapping windows, pose blend in the last part of a chapter |
| Rail current | Numbered button filled | `aria-current="true"` on the active chapter |
| Focus-visible | 2px ink outline offset 3px | `:focus-visible` in CSS |
| Reduced motion | Chapters stacked, no pin, no transforms | `prefers-reduced-motion` in CSS; JS sets progress directly |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Scroll progress is smoothed with an exponential damp, so chapter fades and the product glide instead of tracking the scrollbar one to one.
- Each chapter fades in and out with smoothstep windows and drifts a few viewport units vertically, so copy peaks mid-chapter where the product pose settles.
- The background colour holds for most of a chapter, then lerps to the next chapter colour near the seam. The accent variable follows the active chapter.
- The product blends between per-chapter poses (x, y, scale, rotation) in the last part of each chapter, with a gentle idle bob on top.
- Rail buttons are real buttons with `aria-current`; clicking one smooth-scrolls to that chapter. The HUD shows the chapter number, name and overall progress, and a screen-reader status announces chapter changes.
- prefers-reduced-motion: the stage unpins, the giant word and chrome hide, and chapters stack in reading order with no transforms.

## Animation

- **What moves:** chapter copy (opacity and a small vertical drift), the product (position, scale, rotation, idle bob), the background colour, the HUD progress bar, and the rail current state.
- **How it moves:** raw scroll progress is damped with `1 - exp(-8dt)` per frame, then mapped through smoothstep windows. Copy opacity peaks mid-chapter and reaches zero at the seams. The background holds, then lerps over the last fifth of a chapter. The product pose blends over the second half of each chapter, so at every seam it is visibly travelling, and a sine bob keeps it alive while a chapter rests.
- **What triggers it:** scrolling through the pinned section (primary), or clicking a rail button, which smooth-scrolls to the chapter centre and lets the same choreography play. The render loop only runs while the section is on screen. Under reduced motion there is no pin and no motion: chapters stack statically.

## Why this tech

CSS owns the sticky pin, the chapter layout and the product poses (each chapter declares its pose in data attributes). JS only interpolates between those poses and lerps the background colour, because blending two poses per scroll frame is maths CSS cannot express across elements. No WebGL: flat chapters keep this cheap on phones.

## Credits

- Structure adapted from the five-world pinned sequence in `site/js/worlds.js` and `site/worlds.css` of the Zyqor Studio portfolio source (Sujon Hoque, MIT): chapter windows, background lerp, HUD, rail jumps and per-chapter poses. The original drives a three.js canvas; this component keeps the same choreography in CSS and JS so it drops into any page. No site files copied.
- The demo product (Field Flask, a fictional demo brand) is an inline SVG drawing. No external assets.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
