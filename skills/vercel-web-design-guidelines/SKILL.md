---
name: web-design-guidelines
description: Review UI code for Web Interface Guidelines compliance. Use when asked to "review my UI", "check accessibility", "audit design", "review UX", or "check my site against best practices".
metadata:
  author: vercel
  version: "1.1.0"
  argument-hint: <file-or-pattern>
---

# Web Interface Guidelines

Review files for compliance with Vercel's Web Interface Guidelines: a living,
mostly framework-agnostic list of small interface decisions (focus, hit
targets, loading states, animation, forms, performance). This skill carries
two layers: the **top-20 checklist below** (paraphrased in our own words, for
fast reviews and for building correctly the first time) and the **full
bundled rule set** in [references/command.md](references/command.md) (the
complete review command, pinned to an upstream commit).

## How it works

1. Read the bundled guidelines at [references/command.md](references/command.md)
2. Read the specified files (or prompt user for files/pattern)
3. Check against all rules in the guidelines
4. Output findings in the terse `file:line` format

For a quick pass, check the top-20 below first — they catch the failures
that most often make an AI-built page feel cheap — then run the full file
for the complete list.

## Top-20 checklist (paraphrased; full text in references/command.md)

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

## Guidelines source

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

## Usage

When a user provides a file or pattern argument:
1. Read [references/command.md](references/command.md)
2. Read the specified files
3. Apply all rules from the guidelines
4. Output findings using the format specified in the guidelines

If no files specified, ask the user which files to review.

## Worked example (terse output)

Reviewing a hypothetical `src/Card.tsx` + `src/Modal.tsx`:

```text
## src/Card.tsx

src/Card.tsx:42 - icon button missing aria-label
src/Card.tsx:18 - input lacks label
src/Card.tsx:55 - animation missing prefers-reduced-motion
src/Card.tsx:67 - transition: all → list properties

## src/Modal.tsx

src/Modal.tsx:12 - missing overscroll-behavior: contain
src/Modal.tsx:34 - "..." → "…"

## src/Button.tsx

✓ pass
```

Group by file, `file:line`, state the issue and the fix direction, skip
explanation unless the fix is non-obvious. No preamble.

## Updating the Guidelines

To update the snapshot to a newer upstream version:

1. Get the latest commit SHA: `gh api repos/vercel-labs/web-interface-guidelines/commits/main --jq .sha`
2. Download it: `curl -fsSL https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/<SHA>/command.md -o references/command.md`
3. Review the changes, then update the Source URL and SHA-256 above (`shasum -a 256 references/command.md`)
4. Regenerate `skills/web-design-guidelines.zip` so it matches the updated folder
5. Re-check the top-20 above against the new snapshot and note the date here.
