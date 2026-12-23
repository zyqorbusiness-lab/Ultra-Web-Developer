# Credits: accessibility-and-reduced-motion

The example uses system fonts and the canvas drawing is code. One vendored third-party text is included: `references/command.md` (Vercel, below).

| Idea / data | Source | Used in |
|---|---|---|
| Success criteria, levels and numbers | W3C WCAG 2.2, https://www.w3.org/TR/WCAG22/ (names and levels re-checked 8 Dec 2026) | section 1, `a11y-check.mjs` |
| Widget patterns (dialog, carousel, tabs) | W3C WAI-ARIA Authoring Practices Guide | section 5, example |
| `prefers-reduced-motion`, `forced-colors`, `prefers-contrast`, `<dialog>` | MDN Web Docs | sections 8, 9, example |
| Relative luminance formula | W3C WCAG 2.2 definition | `a11y-check.mjs` |
| Reduced motion = no video at all in the scroll engine | scroll-world by cyw, MIT, https://github.com/oso95/scroll-world | section 8 |
| Web Interface Guidelines skill + `references/command.md`, https://github.com/vercel-labs/agent-skills (skills/web-design-guidelines, v1.1.0) | Vercel | MIT (per the upstream README's License section; upstream ships no LICENSE file) - appendix; no endorsement implied; see ATTRIBUTION.md |
