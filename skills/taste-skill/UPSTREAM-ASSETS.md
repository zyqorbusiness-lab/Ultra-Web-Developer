# Bundled assets not vendored

Upstream (https://github.com/Leonxlnx/taste-skill, MIT) ships about 38 MB of photos, brand icons, objects and scenes under `assets/`. They carry no per-file licence records, and this repo's rule is that an unclear licence means skip (see `skills/imagery-assets-licensing/`). So only the method, references, library, scripts and CSS/JS are vendored here, as of 4 Dec 2026.

When a build needs those assets, fetch them from upstream and add a `<file>.credit.json` for each one you use after checking its licence.

## Vendored scripts (scripts/)

`consistency.mjs` is vendored from upstream commit 952435f63acece7d2fcb4b4d3c1786c1c43603e0 (Leonxlnx/taste-skill, the commit that was HEAD on 4 Dec 2026), unmodified: byte-identical, diffed against the raw upstream file on 9 Dec 2026. The other scripts come from the same checkout.

Sizes (9 Dec 2026): consistency.mjs 1,015,117 B / 11,485 lines; copy-lint.mjs 43,499 B; effects.mjs 33,361 B; gate.mjs 68,364 B; icons.mjs 46,035 B; moments.mjs 42,632 B; perf.mjs 34,716 B; photos.mjs 96,474 B; shoot.mjs 40,467 B; start.mjs 32,384 B; templates fx-gallery.template.html 87,701 B, fx-lab.template.html 22,567 B.

## slop-check verdict on the vendored assets (9 Dec 2026)

`node skills/anti-ui-slop/scripts/slop-check.mjs skills/taste-skill/assets`. The counts below are computed from `slop-check --json` and kept honest by `tests/taste-assets.test.mjs`; runs before the 9 Dec dedupe fix were inflated, because a stylesheet linked by several pages was concatenated once per linking page.

Current counts (computed by tests/taste-assets.test.mjs from slop-check --json): FAIL 0, warn 57; flat-hierarchy 1, glass-overuse 1, gradient-text 2, gray-on-color 1, grid-background 1, icon-tile 16, placeholder-colors 1, pulsing-dot 1, radial-halo 2, three-equal-cards 3, tiny-text 28.

Why the tiny-text count is 28: these assets are a component reference, not a shipped page. The 10 to 11.5px labels the rule warns about are deliberate micro-typography set in the `font` shorthand, on chart axes and scales (`.cx-chart__axis`, `.cx-bars__axis`, `.cx-map__scale`), keyboard hints (`.cx-kbd`), ids (`.mono-id`), diagram captions (`.dg-cap__s`) and tags (`.demo-tag`, `.cx-bars__tag`). The 12px label floor is the shipped-page rule and the ship gate's label-floor check enforces it on real sites; the assets are not exempt from the rule, they carry the small print a component library needs, and the finding stays a WARN.

Changed in this repo: components/index.html .foot p max-width lowered from 80ch to 72ch (the house long-lines ceiling is 75ch; a deviation from upstream), layout.css hero--film pair set to the repo tints, two label sizes raised to the 11px floor (fx-feature-card, parts-lock-into-the-whole demo), and the two gradient-clipped type blocks (giant-type-pass, fx-stat --fade) now carry an "off by default, cites colour-systems R7" note, with the test above failing on any new one. Labelled, not changed (third-party-style components kept as upstream): three-equal-cards (gallery grids .demo-cards and .ux__tiles in scenes/_demo/demo.css, demo pages and not page layouts; plus the fx-icon-tiles component .cx-tiles__grid, which collapses to two columns under 900px), glass-overuse (21 backdrop-filter declarations across 12 files, nearly all of them the library's own demo, gallery and lab pages: ui/_lab/loops.html, ui/cards.html, ui/index.html, effects/gallery.html, effects/lab.html, motion/demo.html, objects/index.html, objects/_scenes/demo.css, objects/_print-core/cards.html and demo.css, scenes/_demo/demo.css, plus the fx-globe component's component.css; no page carries more than two), flat-hierarchy (moments/gallery.html, the library's own index page: h1 28px against 16px body, ratio 1.75). uniform-shadow no longer fires here: the checker now exempts 1px hairline rings and 1px inset top highlights (the house depth recipe) and warns only on real drop shadows.
