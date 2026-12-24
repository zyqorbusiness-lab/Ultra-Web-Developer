# Bundled assets not vendored

Upstream (https://github.com/Leonxlnx/taste-skill, MIT) ships about 38 MB of photos, brand icons, objects and scenes under `assets/`. They carry no per-file licence records, and this repo's rule is that an unclear licence means skip (see `skills/imagery-assets-licensing/`). So only the method, references, library, scripts and CSS/JS are vendored here, as of 4 Dec 2026.

When a build needs those assets, fetch them from upstream and add a `<file>.credit.json` for each one you use after checking its licence.

## Vendored scripts (scripts/)

`consistency.mjs` is vendored from upstream commit 952435f63acece7d2fcb4b4d3c1786c1c43603e0 (Leonxlnx/taste-skill, the commit that was HEAD on 4 Dec 2026), unmodified: byte-identical, diffed against the raw upstream file on 9 Dec 2026. The other scripts come from the same checkout.

Sizes (9 Dec 2026): consistency.mjs 1,015,117 B / 11,485 lines; copy-lint.mjs 43,499 B; effects.mjs 33,361 B; gate.mjs 68,364 B; icons.mjs 46,035 B; moments.mjs 42,632 B; perf.mjs 34,716 B; photos.mjs 96,474 B; shoot.mjs 40,467 B; start.mjs 32,384 B; templates fx-gallery.template.html 87,701 B, fx-lab.template.html 22,567 B.

## slop-check verdict on the vendored assets (9 Dec 2026)

`node skills/anti-ui-slop/scripts/slop-check.mjs skills/taste-skill/assets`. The counts below are computed from `slop-check --json` and kept honest by `tests/taste-assets.test.mjs`; runs before the 9 Dec dedupe fix were inflated, because a stylesheet linked by several pages was concatenated once per linking page.

Current counts (computed by tests/taste-assets.test.mjs from slop-check --json): FAIL 0, warn 129; gradient-text 2, gray-on-color 1, grid-background 2, icon-tile 51, muddy-glass 7, placeholder-colors 4, pulsing-dot 14, radial-halo 2, three-equal-cards 23, tiny-text 23.

What `display-tracking` measured here, and why it no longer reports: A720 read a bounded size at its smallest bound and turned the shorthand's `clamp()` into a size, and on this tree it found two display lines at default tracking - `objects/product-render/views.html` `h1` at 40px and `scenes/descend-through-weather/demo.html` `.wx__title` at 56px - which took the counts line to warn 131. A721 then keyed declarations by selector member and treated any negative tracking declared anywhere on the page as possibly inherited by a display line with no declaration of its own; both of those lines sit on pages that declare negative tracking elsewhere (`h1, h2` with a space after the comma is enough to have split the pair), so the rule reports zero here now and the counts line is back to warn 129 with no `display-tracking` entry. The two readings are both true: the lines carry no tracking of their own, and the pages render tight. Kept as a note because a reader who finds 131 in the history of this line should know which reading produced it.

Why the tiny-text count is 28: these assets are a component reference, not a shipped page. The 10 to 11.5px labels the rule warns about are deliberate micro-typography set in the `font` shorthand, on chart axes and scales (`.cx-chart__axis`, `.cx-bars__axis`, `.cx-map__scale`), keyboard hints (`.cx-kbd`), ids (`.mono-id`), diagram captions (`.dg-cap__s`) and tags (`.demo-tag`, `.cx-bars__tag`). The 12px label floor is the shipped-page rule and the ship gate's label-floor check enforces it on real sites; the assets are not exempt from the rule, they carry the small print a component library needs, and the finding stays a WARN.

Changed in this repo: components/index.html .foot p max-width lowered from 80ch to 72ch (the house long-lines ceiling is 75ch; a deviation from upstream), layout.css hero--film pair set to the repo tints, two label sizes raised to the 11px floor (fx-feature-card, parts-lock-into-the-whole demo), and the two gradient-clipped type blocks (giant-type-pass, fx-stat --fade) now carry an "off by default, cites colour-systems R7" note, with the test above failing on any new one. Labelled, not changed (third-party-style components kept as upstream): three-equal-cards (gallery grids .demo-cards and .ux__tiles in scenes/_demo/demo.css, demo pages and not page layouts; plus the fx-icon-tiles component .cx-tiles__grid, which collapses to two columns under 900px), glass-overuse (21 backdrop-filter declarations across 12 files, nearly all of them the library's own demo, gallery and lab pages: ui/_lab/loops.html, ui/cards.html, ui/index.html, effects/gallery.html, effects/lab.html, motion/demo.html, objects/index.html, objects/_scenes/demo.css, objects/_print-core/cards.html and demo.css, scenes/_demo/demo.css, plus the fx-globe component's component.css; no page carries more than two), flat-hierarchy (moments/gallery.html, the library's own index page: h1 28px against 16px body, ratio 1.75). uniform-shadow no longer fires here: the checker now exempts 1px hairline rings and 1px inset top highlights (the house depth recipe) and warns only on real drop shadows.

## tier-check verdict on the vendored assets (16 Dec 2026)

`node skills/premium-tiers-normal-advanced-premium/scripts/tier-check.mjs skills/taste-skill/assets --tier premium`.

A201 adds one red flag to the five already reported, and it is a true positive, not a false one: `assets/objects/photo-kit/demo.css` line 18 sets `font: 400 15px/1.5 "Inter", ui-sans-serif, ...`. The banned-font rule reads the `font` shorthand as well as `font-family` from A201 on, so it sees a font the rule could not see before. It is upstream's demo file for a photo-kit object, not a pattern a build copies: the three showcases, `components/` and `examples/` all report 0 findings for this rule. So the finding stays as a record of what upstream shipped, and it is deliberately not suppressed: an exemption line would silence the rule for a spelling rather than for a file, and that would teach the repo that Inter is acceptable.

If any of these assets is ever copied into a real build, the rule will flag it there too and it must be fixed at that point rather than carried over. Documenting an upstream artefact is not the same as accepting the font.

## Local change: the glass fallback (17 Dec 2026)

Twelve files under `assets/` use `backdrop-filter`, and none carried an `@supports not (backdrop-filter ...)` block, so in a
browser without the filter their bars and cards went transparent under their own text. Each now carries a block that keeps
its own background colour with the alpha removed, the same fallback `skills/liquid-glass-ui/kit/liquid-glass.css` ships.
Files touched: `ui/cards.html`, `ui/index.html`, `ui/_lab/loops.html`, `effects/gallery.html`, `effects/lab.html`,
`components/fx-globe/component.css`, `motion/demo.html`, `objects/index.html`, `objects/_scenes/demo.css`,
`objects/_print-core/cards.html`, `objects/_print-core/demo.css`, `scenes/_demo/demo.css`. Nothing else in those files
changed; this note and the counts above are the record of it. Reason: a missing fallback is a defect, not a style
preference (R-21 in `ISSUE-REGISTER.md`).
