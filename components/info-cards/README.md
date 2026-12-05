# Info cards

A delivery and info 3-card row: one idea per card, one emphasised card, expandable proof lines, stacks to rows on a phone.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/info-cards/](https://zyqor-concepts.sites.tab.bot/components/info-cards/) (desktop and phone)

## Files

- `index.html` (demo page)
- `info-cards.css`
- `info-cards.js`

To use it, copy `info-cards.js` and `info-cards.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="info-cards.css">
<div class="ic" data-info-cards>
  <p class="ic-label" id="ic-label">Delivery &amp; returns</p>
  <div class="ic-row" role="group" aria-labelledby="ic-label">
    <article class="ic-card is-emph">
      <span class="ic-chip">Fastest</span>
      <button class="ic-head" type="button" aria-expanded="true" aria-controls="m1">
        <span class="ic-icon"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true">...</svg></span>
        <span class="ic-title">Arrives Fri 12 Dec</span>
        <span class="ic-detail">Free over $50</span>
      </button>
      <div class="ic-more" id="m1"><ul><li>Proof line</li></ul></div>
    </article>
    <!-- two more .ic-card blocks, .ic-more hidden -->
  </div>
  <p class="ic-foot"><a href="/delivery">See all delivery options</a></p>
</div>
<script type="module" src="info-cards.js"></script>

<!-- or by hand -->
<script type="module">
  import { infoCards } from './info-cards.js';
  const ctl = infoCards(document.querySelector('.ic'), { singleOpen: true });
  // ctl.toggle(0) / ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `singleOpen` (JS) | true | Opening one card closes the others. Set false to let several proof lists stay open. |
| `.is-emph` | first card in demo | Accent ring + chip on the recommended card. Emphasis by ring and chip only, never by size. |
| `--ic-bg / --ic-ink / --ic-acc` | from --bg / --ink / --acc | The three colours. No black, purple or neon backgrounds. |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Three equal cards, one idea each: icon, short label, one-line detail. The emphasised card gets an accent ring and a small chip (for example "Fastest"), never a bigger size.
- Each card head is a real `<button>` with `aria-expanded` and `aria-controls`; expanding reveals a short proof list. One card open at a time by default.
- Keyboard: Tab reaches each card; arrow keys, Home and End move between card heads; Enter or Space toggles.
- Phone (680px and under): the row stacks into full-width rows with the icon leading; nothing is removed.
- Touch: the whole card head is the tap target, at least 44px tall, with a short press scale.
- prefers-reduced-motion: the chevron turn is instant; content is identical.
- Demo data: Harbour Supply is a fictional brand; dates and prices are samples.

## Credits

- Structure from the Beast app-pattern draft, Pattern 2 (Delivery / Info 3-Card Row), taste-matched to @uidesignmahsa app redesign summaries (post summaries, 2026-12-04; profile not directly read). Technique only; no designs, assets or copy reproduced.
- Card discipline (one idea per card, group with space) follows Apple Human Interface Guidelines and Material Design 3 card padding, as cited in the pattern draft. Rebuilt from scratch; no code copied.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
