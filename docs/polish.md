# Polish: the final pass

The last pass before a site is called done, after harden. Read each screen slowly at 1440 and 390. Most items are judgement; [lint] marks where a checker already watches. 17 items: 6 machine-checked [lint], 11 read by a person.

## States on every control

- Every clickable thing has hover, focus-visible, active and disabled states that were each designed, not inherited by accident. Keyboard through the whole page once: the focus ring is always visible and never clipped.
- State changes transition (150-300 ms, eased); nothing snaps unless snapping is the design. Honour `prefers-reduced-motion`. [lint: a11y-check]

## Spacing and alignment

- One spacing scale per page. Pick any two neighbouring gaps: they come from the scale, not from nudges.
- Edges align: card tops, image left edges, text baselines across a row. Optical corrections are fine when they are deliberate (an icon optically centred, a display cap-height aligned).

## Type and copy

- Copy passes copy-lint with zero findings. [lint: copy-lint in the ship gate]
- Real punctuation: proper apostrophes, en/em rules per the copy rules, no straight-quote inches.
- Numbers in tables and stats use tabular figures (`font-variant-numeric: tabular-nums`) so columns do not jitter.

## Surfaces

- Selection colour set (`::selection`), not the browser default blue.
- Scrollbar considered: styled or deliberately native, never an accident on dark surfaces.
- Images and video have their final assets, compressed, with reserved dimensions. [lint: finish-img-dimensions]
- No debug borders, no commented-out blocks, no console noise. [lint: qa-harness console probe]

## Truth on the page

- Sample and demo content is written on purpose and marked as sample wherever a visitor could take it for real (a labelled demo dashboard, an obviously fictional shop). Unmarked fake data reads as an invented claim.
- Every proof element is real or removed: testimonials, client names and logos, ratings, usage numbers, press mentions. Invented proof is the fastest way to lose the owner's trust, and it is the first thing a stranger checks.
- A fact nobody has answered yet (a price, a date, an address) never ships: not silently dropped, not filled with invented text. Get the real answer or cut the element. copy-lint fails bracket placeholders, so a marked TBD is not a ship option here.

## The last look

- Open the site cold in a private window: first paint is intentional (no flash of unstyled type, no layout jump).
- Tab order matches reading order; the skip link works. [lint: a11y-check]
- The tab strip is finished: title, favicon, and the og image a share would show. [lint: seo-check in the ship gate]

Credit: the truth items above follow the public Impeccable project (https://github.com/pbakaus/impeccable, Apache-2.0, read 10 Dec 2026): the topic of labelled sample data, real-only proof and no silently omitted answers; the wording and the stricter no-placeholder stance are our own.
