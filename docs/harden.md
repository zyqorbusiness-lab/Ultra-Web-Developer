# Harden: the edge-case pass

A WARN here is a question, not a verdict. When the answer is a deliberate design decision, record it where the decision lives with an allow comment: `/* harden-check: allow <rule> - <reason> */` in the CSS, or the same inside an HTML comment. The reason is required (a bare allow is ignored), the run then prints it as a NOTE so a reader can weigh it, and a FAIL can never be waived: a FAIL means the code offers no protection at all, not protection you chose not to take. Same shape as `slop-check: allow`.
One rule about the a11y checker's contrast pass: when text sits on a photograph, a video or a gradient, the checker cannot compute a ratio and answers "unknown" instead of a number. An unknown is not a pass. It prints the count in every run and in the verdict line ("N text blocks to check by eye"), and those blocks still have to be looked at, or measured against a scrim, before the page is called done. The same holds when a positioned element that is not resolved sits behind the text. Read the verdict with that in mind: a PASS means no measured failure, not that contrast was proven, so a page can pass with a hundred blocks nobody measured (the liquid-glass example leaves 133), and those are the page's open work, not its clearance.
Run this after the site looks done. The design is finished; this pass tries to break it. Items marked [lint] are checked by `node tools/finish-check.mjs <site>` or `node skills/pre-launch-checks/scripts/harden-check.mjs <folder>` (review prompts, WARN only); the rest are read by a person. Everything here also holds at 390 and 360 px wide, at 200% browser zoom, and with a slow connection. 17 items: 7 machine-checked [lint], 10 read by a person (4 finish-check, 3 harden-check).

## Long text

- Feed every heading, card, button and nav item the longest real text it could carry: a 40-character product name, a three-line testimonial, a surname with a hyphen. Nothing may overlap, clip or push a sibling. [lint: finish-clipped-text flags fixed-height hidden-overflow text blocks]
- Truncation is allowed only when the full text stays reachable (a title, an aria-label, or a detail view). [lint: finish-truncated-text]
- Long unbreakable strings (URLs, order numbers, email addresses) wrap or scroll their own box, never the page. [lint: harden-check long-text FAILs when no wrapping rule exists]

## Empty states

- Zero results, an empty cart, a first visit with no content: each gets a designed state that says what happened and what to do next. Never a blank area, never a bare spinner that stays.
- A filtered list that empties keeps its filter visible so the way back is obvious.

## Error states

- Every form fails visibly: field-level message, the entered values kept, focus moved to the first error. A failed submit never clears the form.
- A failed fetch shows a retry, not a frozen skeleton. The skeleton alone is not an error state.
- The 404 page is designed (navigation home, search or popular pages), not the host default.
- Images that fail to load leave their alt text and reserved space, not a broken-icon hole. [lint: finish-img-dimensions reserves the space]

## i18n and formats

- Dates, times, numbers and currencies go through `Intl` with a locale, never string-built (`${day}/${month}` is a bug).
- Text leaves room to grow: German and Finnish run about a third longer than English. Buttons and chips sized to their English label will clip.
- plural rules come from `Intl.PluralRules`, not `n === 1 ? '' : 's'`.
- If the site will ever be read right-to-left, layout uses logical properties (`margin-inline-start`, `inset-inline-end`) so `dir="rtl"` flips it without overrides. [lint: harden-check rtl warns when left/right declarations appear with no logical properties]

## Layout under stress

- 100vh heroes get an svh/dvh fallback so the mobile URL bar does not resize the first screen. [lint: finish-vh-fallback]
- Zoom to 200%: every control still reachable, no two-column text that becomes one-word-wide.
- Nothing that a visitor needs starts invisible: a reveal that hides content until a script runs also hides it when the script never runs. Hide only under a `.js` class the page sets itself, or add a `<noscript>` story. Content here means a heading, or a paragraph, list, table, quote or form with real text in it; a skeleton of empty divs is not content. [lint: harden-check script-gated-content warns when a heading, or a paragraph, list, table, quote or form with text, sits inside an opacity-0 or visibility-hidden block with no js gate, no no-js fallback for that class, and no sign the block is an overlay: state classes, panels, scrims, menus, dialogs and inline children are not read]
- Orientation change mid-session loses no state (open cart, form contents, scroll position).
