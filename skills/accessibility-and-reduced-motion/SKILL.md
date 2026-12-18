---
name: accessibility-and-reduced-motion
description: Accessibility for premium, motion-heavy websites without dumbing them down - WCAG 2.2 AA as numbers (contrast 4.5/3:1, focus, 24/44 px targets, reflow at 320 px), semantic structure and landmarks, keyboard paths and focus management for menus, dialogs, carousels and configurators, accessible 3D/canvas/video, alt text that says something, forms and errors, reduced motion that still tells the story, forced colours and high contrast, and an automated checker (contrast, names, alt, headings, landmarks, targets, focus ring) that runs at 1440 and 390.
when_to_use: "make it accessible", "WCAG", "screen reader", "keyboard navigation", "focus outline", "reduced motion", "alt text", "contrast", "accessibility audit", before shipping any page, whenever motion, 3D, drag or custom controls are added
license: MIT (text and code). Sources in CREDITS.md.
version: 1.0.0
---

Review appendix: the vendored interface checklist in vercel-web-design-guidelines is a second pair of eyes for review; where it disagrees with this skill's numbers, this skill wins.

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

## Files

`scripts/a11y-check.mjs` (contrast, alt, names, headings, landmarks, targets, focus ring, zoom block; 1440 + 390 + reduced motion; exit 1 on failure) and `examples/index.html` (skip link, dialog menu with focus trap, pausable carousel, accessible canvas, form errors, reduced motion and forced colours).

## Sources

- W3C WCAG 2.2, criterion names and levels checked 8 Dec 2026 (2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7, 3.3.8 confirmed on the page): https://www.w3.org/TR/WCAG22/ . Other criteria cited (1.4.3, 1.4.4, 1.4.10-12, 2.2.2, 2.3.1, 2.3.3 AAA, 2.4.7) are long-standing.
- WAI-ARIA Authoring Practices Guide (dialog, tabs, accordion, carousel); MDN (`prefers-reduced-motion`, `forced-colors`, `prefers-contrast`, `<dialog>`).
- Tested 9 Dec 2026: `a11y-check.mjs` on `examples/` (PASS, 1 contrast-over-media warn) and on `showcase/humdinger` (PASS, 0 warn at desktop and phone; the 36x36 tempo buttons and 26 px contact links the 8 Dec run flagged were since fixed to 44 px targets).
