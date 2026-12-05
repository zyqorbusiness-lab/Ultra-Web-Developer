# App product page

A mobile product detail hierarchy: media, title, rating, price, variant pills, key facts and a sticky CTA bar. Phone-width frame centred on desktop, full-width on a phone.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/app-product-page/](https://zyqor-concepts.sites.tab.bot/components/app-product-page/) (desktop and phone)

## Files

- `index.html` (demo page)
- `app-product-page.css`
- `app-product-page.js`

To use it, copy `app-product-page.js` and `app-product-page.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="app-product-page.css">
<div class="pp" data-app-product-page>
  <div class="pp-scroll">
    <div class="pp-top">... back / brand / share / save / bag ...</div>
    <div class="pp-media">
      <div class="pp-view" data-view-label="Front"><img src="front.jpg" alt="..."></div>
      <div class="pp-view" data-view-label="Detail" hidden>...</div>
      <button class="pp-media-nav pp-media-prev" type="button" aria-label="Previous view">...</button>
      <button class="pp-media-nav pp-media-next" type="button" aria-label="Next view">...</button>
      <div class="pp-dots"><button class="pp-dot" type="button" aria-current="true"></button>...</div>
    </div>
    <div class="pp-body">
      <h2 class="pp-title">Product name</h2>
      <p class="pp-price-row"><span class="pp-price" data-pp-price>$148</span></p>
      <div class="pp-swatches" role="radiogroup" aria-label="Colour" data-pp-colours>
        <button class="pp-swatch" type="button" role="radio" aria-checked="true"
          aria-label="Forest" data-name="Forest" data-colour="#2E5E46" style="--pp-swatch:#2E5E46"></button>
      </div>
      <div class="pp-pills" role="radiogroup" aria-label="Size" data-pp-sizes>
        <button class="pp-pill" type="button" role="radio" aria-checked="true" data-price="$148">M</button>
      </div>
      <ul class="pp-facts">... delivery / returns / warranty ...</ul>
      <p class="pp-desc">Short description.</p>
      <p class="pp-desc pp-desc-more" hidden>The rest.</p>
      <button class="pp-more" type="button"><span data-pp-more-text>Read more</span></button>
      <p class="pp-status" aria-live="polite"></p>
    </div>
  </div>
  <div class="pp-bar">
    <span class="pp-bar-price"><b data-pp-price>$148</b><span>incl. taxes</span></span>
    <button class="pp-cta" type="button">Add to bag</button>
  </div>
</div>
<script type="module" src="app-product-page.js"></script>

<!-- or by hand -->
<script type="module">
  import { appProductPage } from './app-product-page.js';
  const ctl = appProductPage(document.querySelector('.pp'), {
    onAdd: ({ count, size, colour }) => { /* add to the real bag */ },
  });
  // ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `onAdd` (JS) | none | Called on Add to bag with the running count and the selected size and colour. The demo badge and status line update either way. |
| `data-price` |  | Price text for that size; written into every `[data-pp-price]` element. |
| `data-colour` |  | CSS colour for the garment illustration (`--pp-garment`). With photos, swap the view images instead. |
| `--pp-bg / --pp-ink / --pp-acc` | from --bg / --ink / --acc | The three colours. No black, purple or neon backgrounds. |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Hierarchy top to bottom: media, title, rating, price, variants, key facts, description, sticky bar. One primary action: the filled button in the bar.
- Colour swatches and size pills are real radiogroups: arrow keys, Home and End move and select; only the checked option is in the tab order.
- Size carries `data-price`; every `[data-pp-price]` element updates together, so the bar never shows a different number from the page.
- Media views switch with dots or prev/next buttons; the view label and `aria-current` stay in sync. Swap the SVG views for real photos in production.
- Read more is a disclosure with `aria-expanded`; Save is a toggle with `aria-pressed`; Share copies the URL when the clipboard allows it.
- Desktop: a 420px phone frame with its own scroll area. Phone (560px and under): full-width, page scrolls, the CTA bar sticks to the viewport bottom with safe-area padding.
- Touch: every control is at least 44px with a short press scale; nothing depends on hover.
- prefers-reduced-motion: colour and chevron changes are instant; focus behaviour is unchanged.
- Demo data: Fjord & Field is a fictional brand; the product, price and rating are samples, and the jacket is a drawn illustration, not a photograph.

## Credits

- Structure from the Beast app-pattern draft, Pattern 1 (Product Detail Hierarchy) and Pattern 14 (Sticky CTA Bar), taste-matched to @uidesignmahsa app redesign summaries (post summaries, 2026-12-04; profile not directly read). Technique only; no designs, assets or copy reproduced.
- Layout discipline follows Apple Human Interface Guidelines (order by importance, progressive disclosure) and Material Design 3 spacing, as cited in the pattern draft. Rebuilt from scratch; no code copied.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
