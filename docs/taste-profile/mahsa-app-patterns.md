# mahsa app patterns — summary (2026-12-04)

Source: @uidesignmahsa app redesigns from post summaries via social search
2026-12-04 (Starbucks Rewards, Google Maps place page, Amazon product page,
Spotify, Audible, Gmail, Monzo). Profile not directly read (Instagram not
connected). Full buildable cards: [app-ui-patterns.md](app-ui-patterns.md)
(18 patterns). Method skill:
[app-redesign-system](../../skills/app-redesign-system/SKILL.md).

## The seven redesign lessons (from summaries)

| Redesign | Lesson | Beast carrier |
|---|---|---|
| Starbucks Rewards | Rewards/points as one clear card with progress, not scattered banners | app-ui-patterns #3 |
| Google Maps place page | Apple-Maps-like clarity; Directions is THE primary action | app-ui-patterns #4 |
| Amazon product page | Clean hierarchy + three delivery cards; minimal vs conversion debate — keep info, remove noise | [info-cards](../../components/info-cards/) + app-ui-patterns #1–2 |
| Spotify | Clean iOS-style now-playing, one focal artwork | app-ui-patterns #7 |
| Audible | Library grid with calm covers and clear progress | app-ui-patterns #8 |
| Gmail | Inbox visual hierarchy: sender/subject/snippet weights | app-ui-patterns #5 |
| Monzo | Fix two big stacked cards: unstack, one job per card | app-ui-patterns #6 |

## Rules

- Hierarchy first: the eye lands on one thing; everything else is quieter.
- Card discipline: one idea per card, generous spacing, no card-in-card.
- One primary action per screen, thumb-reachable; bottom nav clean and
  labelled ([bottom-nav](../../components/bottom-nav/)).
- Product pages: media → title → price/key fact → variants → sticky CTA
  ([app-product-page](../../components/app-product-page/)).
- iOS-clean type scale and spacing; states (empty, loading, error) designed,
  not defaulted.
