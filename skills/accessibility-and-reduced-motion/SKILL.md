---
name: accessibility-and-reduced-motion
description: Accessibility for premium, motion-heavy websites without dumbing them down - WCAG 2.2 AA as numbers (contrast 4.5/3:1, focus, 24/44 px targets, reflow at 320 px), semantic structure and landmarks, keyboard paths and focus management for menus, dialogs, carousels and configurators, accessible 3D/canvas/video, alt text that says something, forms and errors, reduced motion that still tells the story, forced colours and high contrast, a vendored Web Interface Guidelines review appendix (top-20 checklist plus the full pinned rule set in references/command.md), and an automated checker (contrast, names, alt, headings, landmarks, targets, focus ring) that runs at 1440 and 390.
when_to_use: "make it accessible", "WCAG", "screen reader", "keyboard navigation", "focus outline", "reduced motion", "alt text", "contrast", "accessibility audit", before shipping any page, whenever motion, 3D, drag or custom controls are added, "review my UI", "check accessibility", "audit design", "review UX", "check my site against best practices"
license: MIT (text and code). Sources in CREDITS.md.
version: 1.0.0
---

Review appendix: the vendored Web Interface Guidelines checklist (appendix below, merged from vercel-web-design-guidelines in A595) is a second pair of eyes for review; where it disagrees with this skill's numbers, this skill wins.

# Accessibility and reduced motion

Premium and accessible are the same job: the motion stays, and every link, control and fact stays reachable by
keyboard, screen reader and zoom. The floor: body text 4.5:1, large text 3:1, visible keyboard focus, meaningful alt text, no colour-only meaning, and reduced motion that cuts scaling, travel and bounce, swaps elaborate transitions for fades or state changes, and never hides information behind animation.

```
semantics first (section 2) -> colour + type numbers (3) -> keyboard + focus (4) -> custom widgets (5)
   -> media, 3D, canvas (6) -> forms (7) -> reduced motion (8) -> forced colours (9) -> a11y-check + manual pass (10)
```


---

## 0. Keyboard, zoom and screen readers

Desktop visitors use keyboards, NVDA/JAWS/VoiceOver, 200% zoom and Windows High Contrast. Every pointer effect has a keyboard equivalent (focus-visible mirrors hover; drag has buttons). 200% zoom at 1440 reflows without loss. Focus is a 2 px accent ring with 3 px offset, never `outline:none` without a replacement. 3D and scroll stories have a text equivalent in the DOM. On phones: swipe order equals DOM order, targets 44 px, pinch zoom always allowed, text in rem. The general desktop-quality and phone-parity rule lives in `responsive-phone-pc-parity`.

---

## 1. The numbers (WCAG 2.2 AA)

| Check | Requirement | SC |
|---|---|---|
| Body text contrast | 4.5:1 | 1.4.3 |
| Large text (24 px+, or 18.66 px+ bold) | 3:1 | 1.4.3 |
| Icons, input borders, focus rings, chart lines | 3:1 against neighbours | 1.4.11 |
| Reflow | no horizontal scroll at 320 CSS px wide | 1.4.10 |
| Text spacing | survives line-height 1.5, letter 0.12em, word 0.16em, paragraph 2em | 1.4.12 |
| Target size | at least 24 x 24 px (we use 44) | 2.5.8 |
| Focus visible / not obscured | visible, not hidden under sticky bars | 2.4.7, 2.4.11 |
| Dragging | a single-pointer alternative for every drag | 2.5.7 |
| Motion from interaction | can be disabled (reduced motion) | 2.3.3 (AAA, we follow it) |
| Pause, stop, hide | anything moving > 5 s can be paused | 2.2.2 |
| Flashes | nothing flashes more than 3 times a second | 2.3.1 |
| Accessible authentication (login) | no cognitive test to log in; allow paste and password managers, keep `autocomplete` on | 3.3.8 (AA) |
| Redundant entry | do not ask again for what the user already entered in the same flow | 3.3.7 (A) |
| Consistent help | contact or help link in the same place on every page | 3.2.6 (A) |

---

## 2. Semantics and structure

```html
<a class="skip" href="#main">Skip to content</a>
<header>... <nav aria-label="Main">...</nav></header>
<main id="main"> <h1>One h1</h1> <section aria-labelledby="s1-h"><h2 id="s1-h">...</h2></section> </main>
<footer>...</footer>
```
- One `<h1>`; headings never skip levels (h2 -> h4 is a failure of structure, not of rules, but screen-reader users
  navigate by it).
- Landmarks: `header`, `nav` (labelled when there are several), `main`, `footer`; sections labelled by their heading.
- Real elements first: `<button>` for actions, `<a href>` for navigation, `<details>`, `<dialog>`, `<input type=range>`.
  ARIA only when no element exists (`aria-pressed`, `aria-expanded`, `aria-current`, `aria-live`).
- Language: `<html lang="en">`; parts in other languages get their own `lang` (`<span lang="hi">`).
- Decorative SVG/icons `aria-hidden="true"`; icon-only buttons get `aria-label`.

---

## 3. Colour and type

- Check every text/background pair of the palette (colour-systems skill `palette.mjs`); secondary text tokens are the
  usual failure (pick the grey from the canvas, then measure).
- Never colour alone for meaning: errors get an icon + words; links in text get an underline.
- Text over images/video: a scrim or a solid panel so the contrast holds over the brightest frame.
- Body text 16 px minimum, line-height 1.5-1.65, max 75 characters per line.
- Worked example: an ochre accent #8F6420 measured 4.49:1 as a label colour (fails by 0.01); #8C611C passes at 4.6:1 (colour-systems skill).

---

## 4. Keyboard and focus

```css
:focus-visible{outline:2px solid var(--c-accent);outline-offset:3px;border-radius:6px}
:focus:not(:focus-visible){outline:none}
.sticky-header ~ main :target, main :focus{scroll-margin-top:96px}   /* focus not hidden under the sticky bar (2.4.11) */
```
- Tab order follows reading order; no positive `tabindex`.
- Every custom control works with the keys its role expects (WAI-ARIA Authoring Practices): Enter/Space on buttons,
  arrows in tabs/radios/sliders/menus, Escape closes overlays.
- Smooth-scroll libraries (Lenis) must not break keyboard scrolling (Space, Page Down, arrows) or in-page anchors.
- Visible focus on pinned/scroll-driven sections: focusing a link inside a pinned chapter scrolls it into view.

---

## 5. Custom widgets, done right

| Widget | Must have |
|---|---|
| Menu (phone sheet) | `<dialog>` with `showModal()` (focus trapped, Escape closes, background inert), button with `aria-expanded`, focus returns to the button |
| Tabs / segmented control | `role=tablist/tab/tabpanel` or buttons with `aria-pressed`; arrows move between tabs |
| Accordion | `<button aria-expanded aria-controls>`; or `<details>` |
| Carousel / marquee | pause button, no auto-advance faster than 5 s, slides announced ("3 of 6"), stops on focus/hover |
| Custom cursor | decorative (`aria-hidden`), never replaces the native cursor's information |
| Drag configurator | buttons for every option (2.5.7), the result described in text (`aria-label` on the stage, a list) |
| Toasts | `aria-live="polite"`, stay 4+ s, pause on hover/focus |
| Scroll-told story | every fact also exists as text in the DOM; chapter headings are real headings |

---

## 6. Images, video, 3D, canvas

- **Alt text says what the image means here**: "Pizza marinara with garlic, from above" (product), `alt=""`
  (decorative), never "image of" or file names. No "AI" in alt text (house rule).
- **Video**: muted autoplay only, a visible pause control for anything over 5 s, captions for speech, no flashing.
- **3D / canvas**: `<canvas role="img" aria-label="Copper kettle turning slowly">`, or `aria-hidden` plus a text
  equivalent nearby; controls of the scene are real buttons; the WebGL poster has alt text.
- **Scroll-scrubbed video**: the chapter copy carries the meaning; the video is decorative to a screen reader.

---

## 7. Forms

- Visible `<label for>` on every field; placeholder is a hint, never the label.
- Required fields marked in text; errors in words next to the field, linked by `aria-describedby`, focus moved to
  the first invalid field, `aria-invalid="true"`.
- `autocomplete` tokens (name, email, tel, street-address) help everyone, especially motor-impaired users.
- Success and status messages in a live region (`role="status"`).

- Login and checkout: never block paste, keep `autocomplete="username"` / `current-password` / `one-time-code`, and prefill what the visitor already gave (3.3.7, 3.3.8).

---

## 8. Reduced motion that still tells the story

```css
@media (prefers-reduced-motion: reduce){
  *,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}
}
```
```js
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
if (reduce.matches) { /* no Lenis, no scrub, chapters jump to their resting frame, 3D shows a still pose */ }
reduce.addEventListener('change', () => location.reload());     // or re-init without motion
```

| Effect | Reduced version |
|---|---|
| Reveal on scroll (rise + fade) | content visible immediately |
| Pinned scroll scene / scrubbed video | static chapters with their key frame (poster) and the copy |
| Parallax, mouse tilt, magnetic | off |
| 3D auto-rotation / camera flights | still pose; drag-to-rotate still allowed (user-initiated) |
| Page transitions | instant or a 150 ms fade |
| Marquee | static row |
| Counters / odometers | final value shown |
| Bake / finish transition (configurator) | instant state change |

Never hide information behind motion (house rule). Do not use reduced motion as "no design": colours, type, layout
and interactions stay.

---

## 9. Forced colours and high contrast

```css
@media (forced-colors: active){
  .btn,.glass,.card{border:1px solid CanvasText}          /* backgrounds vanish: give shapes a border */
  :focus-visible{outline:2px solid Highlight}
  .icon{forced-color-adjust:auto}
}
@media (prefers-contrast: more){ :root{--c-muted:var(--c-ink)} .glass{backdrop-filter:none;background:var(--c-canvas)} }
```
Glass, gradients and box-shadows disappear in Windows High Contrast: borders keep the structure.

---

## 10. Testing

1. `node scripts/a11y-check.mjs <url>` (1440 and 390): fix every FAIL.
2. Keyboard-only pass: Tab through the whole page; every control reachable, visible, usable; Escape closes overlays.
3. Screen reader pass on the key flow (VoiceOver: Cmd+F5 on Mac; iOS triple-click; NVDA on Windows).
4. Zoom 200% at 1440 and 400% (reflow); text spacing bookmarklet.
5. Reduced motion (DevTools > Rendering > Emulate prefers-reduced-motion) at 1440 and 390.
6. Forced colours (DevTools > Rendering > Emulate forced-colors).

Run the script on a built folder or an http URL, not a file URL (a bare file URL gave false "no lang/main/h1" failures). No manual VoiceOver or TalkBack pass was done while writing this skill: the owner should spot-check the key flow on a real phone.

---

## 11. Pre-ship checklist

- [ ] `a11y-check.mjs` passes at 1440 and 390.
- [ ] Skip link, landmarks, one h1, no heading jumps.
- [ ] Keyboard: everything reachable and visible; Escape closes overlays; focus returns.
- [ ] Contrast: text 4.5:1 / 3:1, UI 3:1; text over media has a scrim.
- [ ] Alt text meaningful; decorative images `alt=""`; no "AI" wording.
- [ ] Drag/hover/scroll effects have equivalents; carousels pausable.
- [ ] Forms: labels, errors in words, live status.
- [ ] Reduced motion designed per scene; forced colours keep structure.
- [ ] Zoom 200% and 320 px reflow without loss.


## Appendix. Web Interface Guidelines review (vendored from Vercel, merged A595)

Second pair of eyes for review: the top-20 below overlaps this skill's numbers by design. Where the appendix and this skill disagree, **this skill wins** and the conflict is reported, not silently resolved. Provenance: `ATTRIBUTION.md` in this folder (upstream licence record included); inclusion does not imply Vercel endorses this repository or any site built with it.

Review files for compliance with Vercel's Web Interface Guidelines: a living,
mostly framework-agnostic list of small interface decisions (focus, hit
targets, loading states, animation, forms, performance). This skill carries
two layers: the **top-20 checklist below** (paraphrased in our own words, for
fast reviews and for building correctly the first time) and the **full
bundled rule set** in [references/command.md](references/command.md) (the
complete review command, pinned to an upstream commit).

### How it works

1. Read the bundled guidelines at [references/command.md](references/command.md)
2. Read the specified files (or prompt user for files/pattern)
3. Check against all rules in the guidelines
4. Output findings in the terse `file:line` format

For a quick pass, check the top-20 below first — they catch the failures
that most often make an AI-built page feel cheap — then run the full file
for the complete list.

### Top-20 checklist (paraphrased; full text in references/command.md)

**Keyboard, focus, targets**

1. **Keyboard operates everything.** Every flow works from the keyboard and
   follows the WAI-ARIA Authoring Patterns. A `<div onClick>` with no key
   handler fails this.
2. **Visible focus, never hidden.** Every focusable element shows a clear,
   unobscured focus ring. Prefer `:focus-visible` (ring for keyboard, not
   for mouse clicks) and `:focus-within` for grouped controls. Never
   `outline: none` without a replacement ring. Sticky headers, footers and
   overlays must not cover the focused element — give anchored headings
   `scroll-margin-top`.
3. **Hit targets match what looks tappable.** If the visual target is under
   24 px, grow the hit area to at least 24 px; on mobile the minimum is
   44 px. If part of a control looks interactive, it must be interactive —
   no dead zones (checkbox label + box share one generous target).
4. **Mobile inputs at 16 px.** `<input>` font size ≥ 16 px on mobile, or iOS
   Safari zooms/pans on focus. Never disable browser zoom
   (`user-scalable=no` / `maximum-scale=1` is an anti-pattern).
5. **Real links for navigation.** Navigation uses `<a>`/`<Link>` so
   Cmd/Ctrl+click, middle-click and open-in-new-tab work. Buttons do
   actions; links go places. Never a `<div>`/`<span>` with a click handler
   where a `<button>` or `<a>` belongs.

**Forms**

6. **Every control is labelled.** `<label>` or `aria-label` on every form
   control; clicking the label focuses the control. Icon-only buttons carry
   an `aria-label`; decorative icons are `aria-hidden="true"`.
7. **Correct input types and autofill.** Right `type` (`email`, `tel`,
   `url`, `number`) + `inputmode`, meaningful `name`, and `autocomplete`.
   Disable spellcheck on emails, codes and usernames. Non-auth fields get
   `autocomplete="off"` so password managers don't trigger on search boxes.
8. **Never block paste or typing.** No `onPaste` + `preventDefault`, no
   keystroke filtering that silently swallows input. Accept the input,
   then validate and explain.
9. **Errors next to fields, focus the first.** Inline error beside its
   field, and on submit move focus to the first error. Submit stays enabled
   until the request starts (so validation can surface), then shows a
   spinner during the request and keeps its label.
10. **Warn before losing work.** Unsaved changes trigger a `beforeunload`
    or router guard before navigation.

**Motion**

11. **Reduced motion is a design, not an off-switch.** Honour
    `prefers-reduced-motion` with a reduced variant (calmer or static),
    not a broken page. Muted decorative loops stop under it; autoplay
    motion longer than 5 s next to other content gets pause/stop/hide
    controls.
12. **Animate compositor-friendly properties only.** `transform` and
    `opacity`; avoid animating layout properties (`width`, `top`, …).
    Never `transition: all` — list the properties. Set `transform-origin`
    where the motion physically starts; SVG transforms go on a `<g>`
    wrapper with `transform-box: fill-box; transform-origin: center`.
13. **Interruptible, input-driven motion.** Animations respond to user
    input mid-flight instead of queueing. Prefer CSS over main-thread JS
    animation where possible.

**Content, images, performance**

14. **Images carry dimensions.** Explicit `width`/`height` on every `<img>`
    (no layout shift); below-fold images `loading="lazy"`, above-fold
    critical images `priority`/`fetchpriority="high"`. Every image has
    `alt` (or `alt=""` when decorative).
15. **Text survives real content.** Containers handle long strings
    (`truncate`, `line-clamp`, `break-words`; flex children `min-w-0`).
    Empty states are designed, not broken. `text-wrap: balance`/`pretty`
    on headings; `font-variant-numeric: tabular-nums` where numbers are
    compared.
16. **No layout thrash.** No layout reads (`getBoundingClientRect`,
    `offsetHeight`, …) during render; batch DOM reads/writes. Large lists
    (> 50 items) virtualise or use `content-visibility: auto`.
17. **Video beats animated GIF.** Short loops use
    `<video autoplay muted loop playsinline>` with a still alternative and
    a reduced-motion gate. Preconnect to asset/CDN origins; preload
    critical fonts with `font-display: swap`.

**State, touch, polish**

18. **URL reflects state.** Filters, tabs, pagination and expanded panels
    live in the URL so share/refresh/Back work. Destructive actions need a
    confirmation or an undo window — never immediate.
19. **Touch details set on purpose.** `touch-action: manipulation` (no
    double-tap zoom delay), an intentional `-webkit-tap-highlight-color`,
    `overscroll-behavior: contain` inside modals/drawers/sheets. Drag,
    swipe and pinch always have a tap/click + keyboard alternative unless
    the gesture itself is the point. `autoFocus` is desktop-only, single
    primary input, and rare.
20. **Copy and locale are correct.** Active voice, specific labels
    ("Save API Key", not "Continue"), errors that say the fix, numerals
    for counts, `…` not `...`, curly quotes, non-breaking spaces in units
    (`10&nbsp;MB`). Dates/numbers via `Intl.DateTimeFormat` /
    `Intl.NumberFormat`, language from `Accept-Language` /
    `navigator.languages` (never IP), brand/code tokens wrapped in
    `translate="no"`. Dark themes set `color-scheme: dark` and a matching
    `<meta name="theme-color">`; native `<select>` gets explicit colours
    for Windows dark mode.

Anti-patterns the full list flags on sight: `transition: all`,
`outline-none` without a focus replacement, click-handler `<div>`s,
unlabelled inputs, icon buttons without `aria-label`, images without
dimensions, hardcoded date/number formats, gesture-only actions, animated
GIF where compressed video fits.

### Guidelines source

The full rules are bundled with this skill in the [references/command.md](references/command.md) file. Read that file before each review. Do not fetch rules from the network.

The snapshot is pinned to a specific upstream commit:

Source: https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/command.md

SHA-256: `d246b026f4f29b5823a9cc857f9edf3d2507002e055e32040cadeaf3b38e0234`

The file contains all the rules and output format instructions.
Where it says `$ARGUMENTS`, use the files or pattern the user asked to review.

Freshness check (2026-12-05; snapshot re-compared 2026-12-08: upstream `main` `command.md` has the same SHA-256 as the bundled file): the public guidelines page at
https://vercel.com/design/guidelines was read and compared against the
bundled snapshot. The live page covers the same ground (keyboard, focus,
hit targets, forms, motion, performance, design polish) in a slightly
different order and with a few newer wordings (e.g. minimum loading-state
duration, layered shadows, APCA contrast preference). The top-20 above is
paraphrased from the bundled snapshot + that live page; the bundled
`command.md` stays the authority for a full review until the snapshot is
updated (below). The guidelines are Vercel's product choices, not a web
standard: where they conflict with this repo's own rules (house rules,
tier budgets, `accessibility-and-reduced-motion`), the repo rules win and
the conflict is reported, not silently resolved.

### Usage

When a user provides a file or pattern argument:
1. Read [references/command.md](references/command.md)
2. Read the specified files
3. Apply all rules from the guidelines
4. Output findings using the format specified in the guidelines

If no files specified, ask the user which files to review.

### Worked example (terse output)

Reviewing a hypothetical `src/Card.tsx` + `src/Modal.tsx`:

```text
### src/Card.tsx

src/Card.tsx:42 - icon button missing aria-label
src/Card.tsx:18 - input lacks label
src/Card.tsx:55 - animation missing prefers-reduced-motion
src/Card.tsx:67 - transition: all → list properties

### src/Modal.tsx

src/Modal.tsx:12 - missing overscroll-behavior: contain
src/Modal.tsx:34 - "..." → "…"

### src/Button.tsx

✓ pass
```

Group by file, `file:line`, state the issue and the fix direction, skip
explanation unless the fix is non-obvious. No preamble.

### Updating the Guidelines

To update the snapshot to a newer upstream version:

1. Get the latest commit SHA: `gh api repos/vercel-labs/web-interface-guidelines/commits/main --jq .sha`
2. Download it: `curl -fsSL https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/<SHA>/command.md -o references/command.md`
3. Review the changes, then update the Source URL and SHA-256 above (`shasum -a 256 references/command.md`)
4. Re-check the top-20 above against the new snapshot and note the date here.

## Files

`references/command.md` (vendored Web Interface Guidelines, byte for byte, SHA-256 pinned in the appendix), `ATTRIBUTION.md` (Vercel provenance and upstream licence record), `scripts/a11y-check.mjs` (contrast, alt, names, headings, landmarks, targets, focus ring, zoom block; 1440 + 390 + reduced motion; exit 1 on failure) and `examples/index.html` (skip link, dialog menu with focus trap, pausable carousel, accessible canvas, form errors, reduced motion and forced colours).

## Sources

- W3C WCAG 2.2, criterion names and levels checked 8 Dec 2026 (2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7, 3.3.8 confirmed on the page): https://www.w3.org/TR/WCAG22/ . Other criteria cited (1.4.3, 1.4.4, 1.4.10-12, 2.2.2, 2.3.1, 2.3.3 AAA, 2.4.7) are long-standing.
- WAI-ARIA Authoring Practices Guide (dialog, tabs, accordion, carousel); MDN (`prefers-reduced-motion`, `forced-colors`, `prefers-contrast`, `<dialog>`).
- Tested 9 Dec 2026: `a11y-check.mjs` on `examples/` (PASS, 1 contrast-over-media warn) and on `showcase/humdinger` (PASS, 0 warn at desktop and phone; the 36x36 tempo buttons and 26 px contact links the 8 Dec run flagged were since fixed to 44 px targets).
