# Bento feature grid

An asymmetric bento grid of feature cards: mixed cell spans, one accent-filled card, inline SVG illustrations, scroll-in stagger reveal, stacks to one column on a phone.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/bento-feature-grid/](https://zyqor-concepts.sites.tab.bot/components/bento-feature-grid/) (desktop and phone)

## Files

- `index.html` (demo page)
- `bento-feature-grid.css`
- `bento-feature-grid.js`

To use it, copy `bento-feature-grid.js` and `bento-feature-grid.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="bento-feature-grid.css">
<div class="bfg" data-bento-feature-grid>
  <p class="bfg-label" id="bfg-label">What it does</p>
  <div class="bfg-grid" role="group" aria-labelledby="bfg-label">
    <a class="bfg-card is-hero" href="/pages">
      <p class="bfg-kicker">Shared pages</p>
      <h3 class="bfg-title">One page for the whole team</h3>
      <p class="bfg-text">Short feature text.</p>
      <div class="bfg-art" aria-hidden="true"><svg viewBox="0 0 320 120">...</svg></div>
      <span class="bfg-more">See shared pages</span>
    </a>
    <a class="bfg-card is-wide is-accent" href="/offline">...</a>
    <article class="bfg-card">...</article>
    <article class="bfg-card is-tall">...</article>
    <article class="bfg-card">...</article>
    <a class="bfg-card is-wide" href="/templates">...</a>
  </div>
</div>
<script type="module" src="bento-feature-grid.js"></script>

<!-- or by hand -->
<script type="module">
  import { bentoFeatureGrid } from './bento-feature-grid.js';
  const ctl = bentoFeatureGrid(document.querySelector('.bfg'), { stagger: 70 });
  // ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `stagger` (JS) | 70 | Milliseconds between one card reveal and the next. Stored per card as `--bfg-i` times this value in CSS. |
| `threshold` (JS) | 0.15 | How much of a card must be visible before it reveals. |
| `.is-hero / .is-wide / .is-tall` | demo layout | Cell spans in the 4-column grid (2 by 2, 2 by 1, 1 by 2). All spans collapse to one column at 680px and under. |
| `.is-accent` | one card in demo | Filled accent background with paper-coloured text. |
| `--bfg-bg / --bfg-ink / --bfg-acc` | from --bg / --ink / --acc | The three colours. No black, purple or neon backgrounds. |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Four-column grid with mixed spans: hero (2 by 2), wide (2 by 1), tall (1 by 2) and plain cells. Hairline borders, rounded corners, a subtle top highlight instead of a drop shadow.
- Linked cards are real `<a>` elements with a "more" row; plain cards use `<article>`. Illustrations are inline SVG in `.bfg-art` and are decorative (`aria-hidden`).
- Keyboard: Tab reaches linked cards in order; Enter follows the link. There is no custom key handling.
- Phone (680px and under): the grid stacks to a single column; nothing is removed. At 900px and under it uses two columns.
- Touch: the whole linked card is the tap target; the "more" row keeps a 44px minimum height.
- prefers-reduced-transparency: cards become fully solid (opaque surface, solid hairline, no translucent top highlight), so text contrast never depends on what sits behind the grid.
- Demo data: Loopwise is a fictional brand; the copy is sample content.

## Why this tech

CSS grid does the layout (mixed spans, responsive collapse) and CSS transitions do the reveal; JS is only an IntersectionObserver adding one class. No JS layout or animation loop — the grid is the best tool for a grid.

## Animation

- Scroll-in reveal (trigger: scroll, via IntersectionObserver at 15 percent visibility): each card rises 14px (`translateY(14px)` to none) and fades from opacity 0 to 1 over 500ms with the house ease-out curve `cubic-bezier(.16,1,.3,1)`. Cards are staggered by 70ms each (per-card delay `--bfg-i * 70ms`), so six cards finish in about 850ms. The hidden start state only exists under the JS-added `.bfg-js` class, so with JS off or failed every card is simply visible.
- Hover (trigger: hover, fine pointers only): the illustration inside the card lifts 4px over 350ms ease-out; the card frame never scales or moves. The arrow in linked cards nudges 2px right over 250ms.
- prefers-reduced-motion: JS marks every card visible immediately and CSS removes the transitions, so cards sit in their final place with no movement. Hover movement is also removed.

## Credits

- Bento layout technique (mixed cell spans, hairline cells, one filled accent cell) rebuilt from scratch in plain CSS grid. Layout idea only; no designs, assets or copy reproduced.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
