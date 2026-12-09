# Credits: colour-systems

No third-party code, images or fonts are included. The examples use system fonts. The rules are the repo's own; the data below is public.

| Idea / data | Source | Used in |
|---|---|---|
| OKLab / OKLCH conversion matrices | Björn Ottosson, https://bottosson.github.io/posts/oklab/ (public formulas) | `scripts/palette.mjs` |
| Relative luminance and contrast ratio, success criteria 1.4.1, 1.4.3, 1.4.11 | W3C WCAG 2.2, https://www.w3.org/TR/WCAG22/ | `scripts/palette.mjs`, rules R11, R12 |
| `oklch()`, `color(display-p3)`, `color-gamut` | W3C CSS Color 4, Media Queries 4 | sections 0, 4 |
| `@property` browser support | MDN page and browser-compat-data (versions: chrome 85, safari 16.4, firefox 128), checked 8 Dec 2026 | section 9 |
| Colour-blindness prevalence | National Eye Institute (URLs in rule R11) | R11 |
| Winner palettes in the measured table | Public pages of the sites listed there, read once on 8 Dec 2026; colour values only, nothing copied | section 1 |
