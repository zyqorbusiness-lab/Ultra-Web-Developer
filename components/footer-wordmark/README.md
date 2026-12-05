# Footer with wordmark

Giant per-letter rising wordmark, Gmail-on-desktop / mailto-on-phone, copy email, local time, legal links.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/footer-wordmark/](https://zyqor-concepts.sites.tab.bot/components/footer-wordmark/) (desktop and phone)

## Files

- `footer-wordmark.css`
- `footer-wordmark.js`
- `index.html` (demo page)

To use it, copy `footer-wordmark.js` and `footer-wordmark.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="footer-wordmark.css">
<footer class="fw" data-footer-wordmark>
  <div class="fw-top">
    <div><p class="fw-big">Have a site in mind?</p>
      <a class="fw-btn fw-main" href="mailto:you@studio.com" data-email="you@studio.com">Email</a>
      <button class="fw-btn" type="button" data-copy="you@studio.com"><span>Copy email</span></button></div>
    <div><h3>Local time</h3><b data-tz="Asia/Kolkata"></b></div>
  </div>
  <div class="fw-mark">STUDIO</div>
  <div class="fw-base">... <button class="fw-up" type="button" data-top="#main">Back to top</button></div>
</footer>
<script type="module" src="footer-wordmark.js"></script>

<!-- or by hand -->
<script type="module">
  import { footerWordmark } from './footer-wordmark.js';
  const ctl = footerWordmark(document.querySelector('.fw'));
  // ctl.destroy() removes every listener, the observer, the clock interval
  // and any pending copy-feedback timeout
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `.fw-mark` |   | The wordmark text; split into letters by JS (screen readers read the word once). |
| `data-email` |   | Gmail compose on desktop, mailto: on phones. |
| `data-copy` |   | Text to copy; the button says "Copied" for 1.4 s. |
| `data-tz` |   | IANA time zone for the live clock. |
| `data-top` | #main | Element that gets focus after Back to top. |
| `--fw-ink / --fw-bg / --fw-acc` | from --ink / --bg / --acc | Footer background, text and accent colours. Set these (or the page tokens) to recolour; the component rules contain no hard-coded colours. |
| `--fw-r` | 18px | Top corner radius of the footer block. |
| `--fw-size` | clamp(80px,27vw,440px) | Wordmark font size. |
| `--fw-pad` | from --pad, else 32px | Horizontal padding. |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Wordmark letters rise in a stagger when the footer is a quarter visible, and the whole mark drifts up slightly with scroll.
- Email opens Gmail compose on a desktop and the phone's mail app on touch (Sujon's contact rule).
- Copy feedback is short and quiet; if the clipboard is blocked, the address is shown instead.
- Real Privacy and Terms links (his avoid list says a site without them is a mistake).
- Buttons and links get a visible accent focus outline (`:focus-visible`).
- `footerWordmark(root)` returns `{ destroy() }`: the scroll listener, IntersectionObserver, clock interval, copy timeouts and click handlers are all removed, so the footer unmounts cleanly. The auto-init stores the controller on the element (`el.__fw`).
- prefers-reduced-motion: the wordmark is simply there, no rise, no drift.

## Why this tech

CSS does the motion (letter rise, drift, underlines are transforms and transitions the compositor runs for free); JS only observes visibility, writes one progress variable, and handles clipboard/time — no animation library, because nothing here needs physics or a timeline.

## Animation

- Letter rise (trigger: scroll, IntersectionObserver at 25 percent visibility): each letter moves from `translateY(105%)` to none over 1.1s with the house ease-out curve `cubic-bezier(.16,1,.3,1)`, staggered 55ms per letter (`--i * 55ms`). Scrolling the footer back out reverses it.
- Scroll drift (trigger: scroll): the whole wordmark eases up by up to 8 percent of its height as the footer enters the viewport, driven by the `--fw-p` progress variable the JS writes on scroll (throttled with `requestAnimationFrame`).
- Button press: 0.97 scale over 0.2s; link underlines sweep in over 0.4s ease-out.
- Copy feedback: the label swaps to "Copied" (or the address, if the clipboard is blocked) for 1.4s, then restores.
- prefers-reduced-motion: no rise, no drift, no transitions — the wordmark sits in place.

## Credits

- Per-letter footer wordmarks: [Emotion Agency](https://emotion-agency.com/) (Awwwards SOTD Oct 22 2026, "Emotion Agency Footer" element) and [Mana Yerba Mate](https://en.manayerbamate.com/) (SOTY 2023, Footer Design). Also pattern G in the @ayzz.thedesigner study. Written from scratch.
- Contact details are Zyqor Studio's real ones.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
