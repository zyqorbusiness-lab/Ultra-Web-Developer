# Image trail and hover reveal

Pointer image trail and a hover-reveal project list that turns into a tap accordion on phones.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/image-trail/](https://zyqor-concepts.sites.tab.bot/components/image-trail/) (desktop and phone)

## Files

- `image-trail.css`
- `image-trail.js`
- `index.html` (demo page)

To use it, copy `image-trail.js` and `image-trail.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="image-trail.css">

<div class="it" data-image-trail data-images='["a.webp","b.webp","c.webp"]'>...</div>

<ul class="hr" data-hover-reveal>
  <li class="hr-row" data-img="tapehead.webp" data-alt="Tapehead page">
    <button class="hr-toggle" type="button" aria-expanded="false">
      <span class="hr-n">01</span><span class="hr-t">Tapehead Hi-Fi</span><span class="hr-m">Premium</span>
    </button>
    <div class="hr-pane"><div></div></div>
  </li>
</ul>
<script type="module" src="image-trail.js"></script>

<!-- or by hand -->
<script type="module">
  import { imageTrail, hoverReveal } from './image-trail.js';
  const trail = imageTrail(document.querySelector('.it'));
  const list = hoverReveal(document.querySelector('.hr'));
  // trail.destroy() / list.destroy() remove every listener they added
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `data-images` | [] | JSON list of image URLs for the trail (preloaded once). |
| `data-step` | 90 | Pointer (or keyboard marker) travel in px between two images. |
| `life / max (JS)` | 900 / 9 | How long an image stays (ms) and how many can be on screen. |
| `keyStep (JS)` | 28 | Arrow-key travel per press in px (Shift moves 2.5x). |
| `--it-w` | clamp(140px,16vw,240px) | Trail image width. |
| `data-img (row)` |   | Image for that list row. |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Trail images are preloaded once and cloned, so the first pass never flashes empty boxes.
- Keyboard (trail): the area is focusable (Tab, with a visible focus outline and an `aria-label` explaining the keys). Arrow keys move a small reticle across the area and leave the same trail as the pointer; Enter or Space drops an image at the reticle; Home recentres it. The reticle only shows while the area holds keyboard focus.
- Keyboard (list): tabbing to a row parks the floating image beside that row and reveals its picture, with the same title shift as hover — the reveal is never hover-only.
- Hover list: the floating image eases after the pointer and leans with its speed; the images wipe between rows.
- Touch and reduced motion: the list becomes an accordion (tap a row to open its image inline, one open at a time); the trail area shows one still image instead of the effect under reduced motion.
- Rows are real buttons with aria-expanded; floating images are decorative and aria-hidden.
- Both `imageTrail()` and `hoverReveal()` return `{ destroy() }` that removes every listener and spawned element.

## Why this tech

JS spawns and retires DOM `<img>` clones (real images keep decoding, lazy-loading and accessibility for free, unlike a canvas); CSS transitions do the rise/fall. A canvas trail would be lighter on DOM nodes but worse for image quality and screen readers, so DOM wins here.

## Animation

- Trail spawn (trigger: pointer travel of 90px, touch drag, or arrow-key travel): each image scales from 0.55 to 1 and fades in over 0.7s with the house ease-out curve `cubic-bezier(.16,1,.3,1)`, arriving from the direction of travel with a random tilt of up to 5 degrees. After 900ms it falls 40px, shrinks to 0.85 and fades out over 0.7s. At most 9 images are live at once; the oldest is retired early when the cap is hit.
- Keyboard reticle (trigger: focus): fades and scales in over 0.3s; it tracks the arrow keys instantly (no lag), so the trail spacing matches the pointer behaviour.
- Hover float (trigger: pointer over a row, or keyboard focus on a row): the image eases after the pointer with a 0.14 lerp, leaning up to 12 degrees with pointer speed; switching rows wipes the new image in with a 0.55s clip-path reveal. The hovered or focused row title slides 14px right while the others dim to 30 percent.
- Accordion (touch / reduced motion): the inline image pane opens over 0.5s ease-out; the plus icon rotates 45 degrees.
- prefers-reduced-motion: no trail at all (one still image instead), no float, no wipe; the accordion opens instantly.

## Credits

- Hover-reveal project lists are a signature of studio portfolios such as [Brandon Yasin](https://brandonyasin.com) (Awwwards SOTD Oct 24 2026) and [G. Colombel](https://guillaumecolombel.fr/) (SOTD Oct 28 2026); image trails are a long-running award-site motif. Written from scratch.
- Images are Zyqor's own concept renders (models credited on each concept page).

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
