# Travelling product

One product stays pinned while hero, stats, collection and detail chapters scroll past and rearrange around it.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/travelling-product/](https://zyqor-concepts.sites.tab.bot/components/travelling-product/) (desktop and phone)

## Files

- `index.html` (demo page)
- `travelling-product.css`
- `travelling-product.js`

To use it, copy `travelling-product.js` and `travelling-product.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="travelling-product.css">
<div class="tp" data-travelling-product data-chapter="0">
  <div class="tp-layout">
    <div class="tp-stagewrap">
      <div class="tp-stage">
        <svg class="tp-product" viewBox="0 0 300 340" role="img"
          aria-label="Trail Pack">...</svg>
        <p data-tp-status aria-live="polite"></p>
        <nav class="tp-rail" aria-label="Chapters"></nav>
      </div>
    </div>
    <div class="tp-chapters">
      <article class="tp-chapter"><h3>Hero</h3><p>...</p></article>
      <article class="tp-chapter"><h3>Stats</h3><p>...</p></article>
    </div>
  </div>
</div>
<script type="module" src="travelling-product.js"></script>

<!-- or by hand -->
<script type="module">
  import { travellingProduct } from './travelling-product.js';
  const ctl = travellingProduct(document.querySelector('.tp'), {
    onChapter: (i) => { /* swap caption, play a frame */ },
  });
  // ctl.goTo(2) / ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `data-chapter` | 0 | Written by JS as chapters pass the middle of the screen. Pose each chapter in CSS with `.tp[data-chapter="1"] .tp-product`. |
| `onChapter` (JS) | none | Called with the index and chapter element on every change. |
| `.tp-rail` | optional | Numbered buttons that scroll to each chapter. Built by JS, one per chapter. |
| `.tp-chapter min-height` | 72vh (52vh phone) | Scroll distance per chapter. Keep at least half a screen so poses read clearly. |

## States

| State | What you see | How |
|---|---|---|
| Chapter active | Product pose for that chapter, rail button filled | `data-chapter` on the root plus `aria-current="step"` |
| Focus-visible | 2px deep outline offset 3px on rail buttons | `:focus-visible` in CSS |
| Pressed | Rail button scale .96 | `:active` in CSS |
| Reduced motion | Stage unpinned, chapters stacked, no poses | `prefers-reduced-motion` in CSS; instant rail jumps in JS |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Pinning is pure CSS `position: sticky`; JavaScript only decides which chapter is active (IntersectionObserver at the middle of the screen) and writes `data-chapter` on the root.
- Each chapter gets its own product pose in CSS (scale and rotate), so the layout rearranges around one object that never leaves.
- Phone: the product pins under the top bar at a smaller size and the chapters stack beneath it, with the same poses.
- Rail buttons are real buttons with labels and `aria-current="step"`; the chapter counter is announced politely.
- prefers-reduced-motion: the stage unpins, poses are removed, chapters stack as static text, and rail jumps are instant.
- Without JavaScript every chapter and the product are still readable in order.

## Credits

- Pattern C (travelling hero object) from the study of [@ayzz.thedesigner](https://www.instagram.com/ayzz.thedesigner) in [docs/how-top-designers-build-unique-sites.md](../../docs/how-top-designers-build-unique-sites.md) section 9. Written from scratch; no code or assets copied.
- The demo product (Northline Trail Pack, a fictional demo brand) is an inline SVG drawn for this component. No external assets.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
