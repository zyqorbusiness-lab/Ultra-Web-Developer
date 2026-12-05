# Bottom nav

A clean iOS-style bottom tab bar: five labelled tabs, inline SVG icons, filled active state, `aria-current`, safe-area padding and arrow-key support.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/bottom-nav/](https://zyqor-concepts.sites.tab.bot/components/bottom-nav/) (desktop and phone)

## Files

- `index.html` (demo page)
- `bottom-nav.css`
- `bottom-nav.js`

To use it, copy `bottom-nav.js` and `bottom-nav.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="bottom-nav.css">
<div class="bn" data-bottom-nav>
  <div class="bn-screen">
    <section class="bn-panel" id="bn-home">...</section>
    <section class="bn-panel" id="bn-search" hidden>...</section>
    <!-- one panel per tab -->
  </div>
  <nav class="bn-bar" aria-label="Primary">
    <a class="bn-tab" href="#bn-home" aria-current="page">
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path class="bn-fill" d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/></svg>
      <span>Home</span>
    </a>
    <a class="bn-tab" href="#bn-search">... Search ...</a>
    <a class="bn-tab" href="#bn-saved">... Saved ...<span class="bn-badge">3</span></a>
  </nav>
</div>
<script type="module" src="bottom-nav.js"></script>

<!-- or by hand -->
<script type="module">
  import { bottomNav } from './bottom-nav.js';
  const ctl = bottomNav(document.querySelector('.bn'), {
    onChange: (tab, i) => { /* track the screen change */ },
  });
  // ctl.activate(2) / ctl.destroy()
</script>
```

For a multi-page site, point each tab at its real URL and set `aria-current="page"` on the current one; the JS panel switching is only needed for single-page demos.

## Options

| Option | Default | What it does |
|---|---|---|
| `onChange` (JS) | none | Called with the activated tab and its index whenever the active tab changes. |
| `.bn-badge` | none | Small count pill on a tab icon. Hide it with the `hidden` attribute when the count is zero. |
| `--bn-bg / --bn-ink / --bn-acc` | from --bg / --ink / --acc | The three colours. No black, purple or neon backgrounds. |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Five tabs maximum, labels always visible. Active tab: accent colour, filled icon, `aria-current="page"`; inactive tabs are muted outlines.
- Tabs are real links. In the demo they switch panels in place; without JS they still jump to the panel anchors.
- Keyboard: Tab reaches every tab; Left/Right arrows, Home and End move between tabs and activate, like app tabs.
- Safe area: the bar pads its bottom with `env(safe-area-inset-bottom)`, so it clears the home indicator on phones.
- Bar material: solid background first, blurred translucent layer only where `backdrop-filter` is supported.
- Desktop: a 420px phone frame with its own scroll area. Phone (560px and under): full-width, page scrolls, the bar sticks to the viewport bottom.
- Touch: each tab is a full-height target (56px+) with a short press scale.
- prefers-reduced-motion: colour and fill changes are instant; no bounce.
- Demo data: Daybook is a fictional app; entries are samples.

## Credits

- Structure from the Beast app-pattern draft, Pattern 13 (Bottom Navigation), taste-matched to @uidesignmahsa app redesign summaries (post summaries, 2026-12-04; profile not directly read). Technique only; no designs, assets or copy reproduced.
- Tab bar conventions follow Apple Human Interface Guidelines (labelled tabs, safe areas) as cited in the pattern draft. Rebuilt from scratch; no code copied.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
