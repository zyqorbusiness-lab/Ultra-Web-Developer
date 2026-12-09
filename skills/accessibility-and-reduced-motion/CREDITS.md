# Credits: accessibility-and-reduced-motion

No third-party code, images or fonts are included. The example uses system fonts; the canvas drawing is code.

| Idea / data | Source | Used in |
|---|---|---|
| Success criteria, levels and numbers | W3C WCAG 2.2, https://www.w3.org/TR/WCAG22/ (names and levels re-checked 8 Dec 2026) | section 1, `a11y-check.mjs` |
| Widget patterns (dialog, carousel, tabs) | W3C WAI-ARIA Authoring Practices Guide | section 5, example |
| `prefers-reduced-motion`, `forced-colors`, `prefers-contrast`, `<dialog>` | MDN Web Docs | sections 8, 9, example |
| Relative luminance formula | W3C WCAG 2.2 definition | `a11y-check.mjs` |
| Reduced motion = no video at all in the scroll engine | scroll-world by cyw, MIT, https://github.com/oso95/scroll-world | section 8 |
