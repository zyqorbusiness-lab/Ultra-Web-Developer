# Cursor follower

Dot + lagging ring, label over work, sticky ring on links, hides over inputs, off on touch.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/cursor-follower/](https://zyqor-concepts.sites.tab.bot/components/cursor-follower/) (desktop and phone)

## Files

- `cursor-follower.css`
- `cursor-follower.js`
- `index.html` (demo page)

To use it, copy `cursor-follower.js` and `cursor-follower.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="cursor-follower.css">

<a href="/work/tapehead" data-cursor="View">...</a>
<a href="/studio" data-cursor-stick>Studio</a>
<video data-cursor-hide ...></video>

<script type="module">
  import { cursorFollower } from './cursor-follower.js';
  cursorFollower({ lerp: 0.16 }); // returns null on touch devices; native cursor stays visible
  // cursorFollower({ hideNative: true }) replaces the system cursor instead
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `lerp` | 0.16 | Ring lag: 1 = no lag, 0.08 = very floaty. Forced to 1 under reduced motion. |
| `hideNative` | false | Keep the system cursor visible and let the ring accent it. Set true to hide the system cursor (text fields always keep the caret). |
| `data-cursor="Word"` |   | Grow into a filled circle that shows the word. |
| `data-cursor-stick` |   | Ring wraps the element and leans with the pointer. |
| `data-cursor-color` | ink | Ring colour for that element. |
| `data-cursor-hide` |   | Hide the follower over this element. |
| `--cf-c / --cf-a` | from --ink / --acc | Ring colour and accent (dot) colour. |
| `--cf-size / --cf-dot-size` | 40px / 6px | Resting ring diameter and dot size. |
| `--cf-z` | 9999 | Stacking order of the follower layer. |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Runs only with hover:hover and pointer:fine; on touch it returns null and adds nothing to the page.
- The native cursor stays visible by default (`hideNative: false`): the ring reads as an accent around the real pointer, which keeps click targets unambiguous. Pass `hideNative: true` only when the design truly replaces the cursor.
- Over text fields the follower hides and the normal caret shows.
- The loop stops when the ring has caught up (no idle animation frames).
- `destroy()` removes every listener (pointermove, pointerover, pointerdown/up, window leave, scroll), cancels the animation frame and removes the layer.
- prefers-reduced-motion: no lag, the ring sits exactly on the pointer.
- Decorative only: aria-hidden, never moves focus.

## Why this tech

JS with `requestAnimationFrame` does the following (lerp, sticky wrap, context states need per-frame maths CSS cannot express); CSS only styles the ring/dot states. No library — a spring engine would be heavier than the 0.16 lerp this needs.

## Animation

- Follow (trigger: pointer move): the dot sits exactly on the pointer; the ring eases toward it with a 0.16 lerp per frame (`requestAnimationFrame`), so it trails with a soft lag and settles without overshoot. The loop stops once the ring is within 0.3px of its target.
- Context states (trigger: hover over marked elements): over `data-cursor="Word"` the ring grows to fit the word (min 88px), fills with the ring colour and fades the label in over 0.25s; over links and buttons it grows to 60px with an accent tint; over `data-cursor-stick` it wraps the element (element size + 14px, corner radius 12px) and leans 12 percent toward the pointer; over inputs and `data-cursor-hide` it fades out. Size and colour changes ease over 0.3s.
- Press (trigger: pointer down): the ring scales to 0.85 over 0.25s ease-out, then back on release.
- prefers-reduced-motion: lerp is forced to 1, so the ring tracks the pointer exactly with no trailing.

## Credits

- Spec from Sujon's Drive guide (MA 6.4: dot exact, ring lerp 0.16, context labels, off on touch).
- Seen on award sites such as [A24 by Ravi Klaassens](https://a24.raviklaassens.com/) (Awwwards SOTD Oct 26 2026) and [Lusion](https://lusion.co/). Written from scratch.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
