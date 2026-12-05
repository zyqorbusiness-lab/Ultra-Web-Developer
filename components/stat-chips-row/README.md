# Stat chips row

A social-proof and numbers row: 3 to 4 stat chips with hairline dividers and an initial-circle avatar cluster. Numbers count up when scrolled into view; reduced motion shows final values at once.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/stat-chips-row/](https://zyqor-concepts.sites.tab.bot/components/stat-chips-row/) (desktop and phone)

## Files

- `index.html` (demo page)
- `stat-chips-row.css`
- `stat-chips-row.js`

To use it, copy `stat-chips-row.js` and `stat-chips-row.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="stat-chips-row.css">
<div class="scr" data-stat-chips-row>
  <div class="scr-cluster">
    <div class="scr-avatars" role="img" aria-label="Example avatar cluster made of initials only">
      <span class="scr-avatar" aria-hidden="true">AK</span>
      <span class="scr-avatar" aria-hidden="true">JM</span>
      <span class="scr-avatar is-more" aria-hidden="true">+9</span>
    </div>
    <p class="scr-cluster-text"><b>Example initials</b> only.</p>
  </div>
  <ul class="scr-list">
    <li class="scr-chip" data-value="12400">
      <span class="scr-vis" aria-hidden="true"><span class="scr-num">12,400</span><span class="scr-label">Lessons booked</span></span>
      <span class="scr-sr">12,400 lessons booked</span>
    </li>
    <li class="scr-chip" data-value="96" data-suffix="%">...</li>
  </ul>
</div>
<script type="module" src="stat-chips-row.js"></script>

<!-- or by hand -->
<script type="module">
  import { statChipsRow } from './stat-chips-row.js';
  const ctl = statChipsRow(document.querySelector('.scr'), { duration: 1200 });
  // ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `duration` (JS) | 1200 | Milliseconds for one number to count from 0 to its final value. |
| `stagger` (JS) | 90 | Milliseconds between one chip (or avatar circle) starting and the next. |
| `threshold` (JS) | 0.3 | How much of the row must be visible before the count starts. Runs once. |
| `data-value / data-prefix / data-suffix / data-decimals` | per chip | The final number and how to format it. Grouping uses commas. |
| `--scr-bg / --scr-ink / --scr-acc` | from --bg / --ink / --acc | The three colours. No black, purple or neon backgrounds. |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Three or four chips in a row, each a big number over a small label, split by hairline dividers. An optional cluster of initial circles sits beside them; circles use initials only, never photos, and the demo labels them as example initials.
- Each chip carries its final value in `data-value` (plus optional `data-prefix`, `data-suffix`, `data-decimals`). The visible number in the HTML is the final value, so the row is correct with JS off or failed.
- Accessibility: the animated number and label are wrapped in `aria-hidden`; a visually hidden `.scr-sr` span holds the final value as plain text, so screen readers hear the finished number, never the count.
- Keyboard and touch: nothing interactive, nothing to tap.
- prefers-reduced-transparency: dividers and avatar rings become fully solid (no alpha-blended hairlines), so the row reads the same on any background.
- Phone (680px and under): chips form a two by two grid with hairlines on top; the cluster wraps above them.
- Demo data: Brightpath Tutoring is a fictional brand and every number in the demo is example data, not a real claim.

## Why this tech

JS counts the numbers (`requestAnimationFrame` + ease-out cubic) because text content cannot be animated by CSS; CSS does the layout, dividers and avatar pop. The final values live in the HTML, so the row is correct even with JS off.

## Animation

- Count-up (trigger: scroll, via IntersectionObserver at 30 percent visibility, runs once): each number counts from 0 to its final value over 1200ms with an ease-out cubic curve (`1 - (1 - t)^3`, driven by `requestAnimationFrame`), staggered by 90ms per chip, so four chips finish in about 1470ms. Numbers use tabular figures so the width does not jitter while counting.
- Avatar cluster (same trigger): each initial circle scales from 0.8 to 1 and fades in over 450ms ease-out, staggered by 90ms per circle.
- prefers-reduced-motion: no count and no pop; final values and circles are simply there from the start.

## Credits

- Numbers-row layout technique (big figure, small label, hairline dividers, initial-circle cluster) rebuilt from scratch. Layout idea only; no designs, assets or copy reproduced.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
