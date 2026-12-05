# Search expand

An icon button that expands into a search field: focus moves in on open, Esc closes and returns focus, `aria-expanded` on the toggle, instant under reduced motion.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/search-expand/](https://zyqor-concepts.sites.tab.bot/components/search-expand/) (desktop and phone)

## Files

- `index.html` (demo page)
- `search-expand.css`
- `search-expand.js`

To use it, copy `search-expand.js` and `search-expand.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="search-expand.css">
<form class="se" role="search" data-search-expand>
  <button class="se-toggle" type="button" aria-label="Search">
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg>
  </button>
  <span class="se-field">
    <label class="sr-only" for="q">Search</label>
    <input class="se-input" id="q" type="search" name="q" placeholder="Search">
    <button class="se-clear" type="button" aria-label="Clear search" hidden>
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
  </span>
</form>
<script type="module" src="search-expand.js"></script>

<!-- or by hand -->
<script type="module">
  import { searchExpand } from './search-expand.js';
  const ctl = searchExpand(document.querySelector('.se'), {
    onSearch: (q) => { /* run the search */ },
  });
  // ctl.open() / ctl.close() / ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `onSearch` (JS) | none | Called with the trimmed query on submit; the form submit is prevented when set. Without it the form submits normally. |
| `closeOnBlur` (JS) | true | Close when focus leaves an empty field. A field with text stays open. |
| `--se-open` | min(340px, 72vw) | Expanded width. Set per instance in CSS. |
| `--se-bg / --se-ink / --se-acc` | from --bg / --ink / --acc | The three colours. No black, purple or neon backgrounds. |

## Behaviour (desktop, phone, keyboard, reduced motion)

- The toggle is a real `<button>` with `aria-expanded` and `aria-controls`; opening moves focus into the input.
- Esc closes the field and returns focus to the toggle. Focus leaving an empty field closes it too.
- While closed, the input and clear button are out of the tab order (`tabindex="-1"`), so keyboard users never land on an invisible field.
- Touch: the toggle is a 52px target with a short press (scale .96); nothing depends on hover.
- prefers-reduced-motion: the width change is instant; focus behaviour is unchanged.
- The clear button appears only when there is text, and keeps focus in the input after clearing.
- The input keeps a real `<label>` (visually hidden in the demo); the placeholder is never the only label.

## Credits

- Pattern from the expanding search in compact nav bars on award sites, rebuilt from scratch; no code copied.
- Focus and Esc behaviour follows the WAI-ARIA disclosure pattern and the button-states system in the [micro-interactions skill](../../skills/micro-interactions-and-cursor/SKILL.md).

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
