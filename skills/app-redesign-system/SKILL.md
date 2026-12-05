---
name: app-redesign-system
description: Redesign a mobile app screen the hierarchy-first way - audit a screenshot, map what matters in order, rebuild with one primary action, card discipline and clean iOS-style spacing and type, then cover every state (empty, loading, error, done). Includes the audit procedure, the hierarchy map, spacing and type numbers, 18 buildable screen patterns mapped to this repo's skills and components, anti-patterns and a pre-ship checklist. Technique only; no third-party designs, assets or copy are reproduced.
when_to_use: "redesign this app screen", "this app UI looks messy / cluttered", a client sends app screenshots to fix, building any mobile-web app screen (product page, inbox, player, checkout, finance home), when two hero cards are stacked and nothing fits, before writing app UI code
license: MIT (text and code). Sources credited in CREDITS.md.
version: 1.0.0
---

# App redesign system (hierarchy first)

Most bad app screens are not ugly, they are **unordered**: five things shout at once, so nothing is heard.
The fix is not decoration, it is rank. Every screen gets one job, one primary action, and a strict order
from most to least important. This skill is the procedure for taking an existing screen (or a blank one)
and rebuilding it that way, in the clean, minimal, iOS-like style Zyqor Studio's clients ask for.

```
screenshot audit -> hierarchy map (rank every element) -> one primary action
  -> rebuild on the spacing/type numbers -> cover the states -> phone + desktop parity -> QA
```

The taste reference for this system is the app-redesign work of @uidesignmahsa (Starbucks Rewards,
Google Maps place page, Amazon product page, Spotify, Audible, Gmail, Monzo redesigns). Every
mahsa-specific claim in this skill comes from post summaries found by social search on 2026-12-04;
her profile was not directly read. What is taken is structure and technique, never her designs.

---

## 0. Phone first here, desktop parity after

Zyqor Studio's house rule is "PC me no compromise" (`colour-systems` section 0). App screens invert
the order honestly: the phone is the primary canvas, because that is where app UI lives. Desktop then
gets a **recomposition**, not a stretch:

1. **Design at 390px first.** If the hierarchy works at 390, it works everywhere.
2. **Desktop recomposes the same hierarchy wider**: bottom tab bar becomes top nav (`mega-menu`),
   stacked plan cards become a table (`pricing-table`), a sheet-over-map becomes a side panel.
3. **Same tokens, same type roles, same primary action.** A wider screen never earns a second CTA.

---

## 1. The rules

| # | Rule | Why |
|---|---|---|
| R1 | **One primary action per screen.** Everything else is secondary (outline/text) or info. | Two filled buttons = no decision. Apple HIG: differentiate controls from content and order by importance. |
| R2 | **Hierarchy before decoration.** Order top to bottom by importance; align to one leading edge; group with space, not borders. | The eye reads rank from size, weight and position. Decoration cannot fix a wrong order. |
| R3 | **Card discipline.** One idea per card, generous internal padding, no nested cards, never two giant stacked hero cards. | The Monzo fix (post summaries, 2026-12-04): two stacked hero cards pushed transactions below the fold. Unstack. |
| R4 | **Type does the work.** Three roles per screen (Title / Body / Caption) plus one numeric emphasis. Rank comes from weight + size, not colour. | Colour-coding everything is how lists turn into confetti. |
| R5 | **Accent is for tappable/primary only.** Neutral surface + one accent (`colour-systems` R2/R3). | If the accent is on icons, badges and headings too, it stops meaning "press here". |
| R6 | **Thumb zone.** The primary action sits in the lower half or a sticky bottom bar; the top is for reading. | Phones are held at the bottom. A CTA at the top costs a grip change. |
| R7 | **Progressive disclosure.** Show the decision, hide the detail behind one tap (2 lines + "Read more", collapsed hours, filter sheet). | A screen that shows everything decides nothing. |
| R8 | **Minimum targets 44x44pt / 48x48dp.** Rows are 52-72px tall; nothing tappable is smaller than the thumb. | Platform guidance (HIG, Material 3); small targets are the top mobile usability failure. |
| R9 | **Every state is designed.** Empty, loading, error, success and offline get the same hierarchy treatment as the happy path. | An undesigned empty state reads as a bug. |
| R10 | **No colour-only meaning.** Unread = weight + dot, status = dot + word, error = icon + text. | WCAG 1.4.1 (`colour-systems` R11). |

---

## 2. Spacing and type numbers (start here, tune once)

| Token | Value | Notes |
|---|---|---|
| Page side margin | 16px | Material 3 compact margin; matches iOS grouped lists |
| Section gap | 24-32px | separation by space first, divider second |
| Inside a group | 8-12px | label to value, icon to text |
| Card padding | 16-20px | 12px minimum for compact 3-card rows |
| Card radius | 16px | sheets overlapping a map: 20px top radius |
| Title | 20-22px / 600-700 | one per screen |
| Body | 15px / 400, line-height 1.4-1.5 | |
| Caption | 12-13px / 400 muted | never below 12px |
| Numeric hero | 24-40px / 700, tabular figures | price, balance, points: pick ONE per screen |
| Sticky bar / tab bar | 56-64px + safe-area | add page bottom padding = bar height |

Muted text still clears 4.5:1 (`colour-systems` R12); check with `palette.mjs --check`.

---

## 3. Procedure

1. **Screenshot audit.** Capture the current screen at 390px (and the state variants: empty, error).
   List every element on it. Mark each: primary action, secondary action, info, decoration.
2. **Hierarchy map.** Rank the list 1..n by "what must the user decide or know first". If two elements
   tie for first, the screen has two jobs: split it or demote one to a sheet.
3. **Name the one primary action** and its label (verb + object/amount: "Pay ₹1,299", "Directions").
4. **Rebuild top to bottom in rank order** on the numbers in section 2. Group with space; add a card
   only when a group must travel together (a balance, a delivery fact) - one idea per card (R3).
5. **Place the primary action** in the thumb zone: sticky CTA bar for long pages, in-flow filled button
   for short ones, FAB only for a creation action (compose). Never sticky bar + bottom nav together.
6. **Cover the states**: empty (icon + headline + one recovery button), loading (skeleton in the same
   layout, no spinner over content), error (what failed + retry), success (word, not just colour).
7. **Desktop recomposition** (section 0): same order, wider carriers. Check 1440 / 390 / 360.
8. **Run the checklist** (section 6) and the Phase 6 QA battery (`WORKFLOW.md`).

---

## 4. Pattern index (18 screens, one line each)

Full structure for each pattern follows the same shape: top-to-bottom order, hierarchy rule, primary
action placement, what not to do. Mahsa links are from post summaries (social search 2026-12-04),
profile not directly read.

| # | Pattern | Structure in one line | Carrier in this repo |
|---|---|---|---|
| 1 | Product detail | media, title, rating, price, variants, facts, sticky CTA | `interactive-product-configurator`, `magnetic-button` (desktop) |
| 2 | Info 3-card row | 3 equal fact cards (delivery/returns/payment), no hero card | `layout-grid-spacing`, flat cards |
| 3 | Rewards card | big balance number, progress bar, next reward, one in-card action | `colour-systems`, tabular type |
| 4 | Place page | map, name, status, Directions filled, info list | sheet over map, `liquid-glass-card` w/ solid fallback |
| 5 | Inbox list | filter chips, rows sender > subject > snippet, unread = weight + dot | `search-expand`, `page-transition` |
| 6 | Finance home | balance as text (not a card), quick actions, transactions in first screenful | kill stacked cards (`anti-ui-slop-uizze`) |
| 7 | Now playing | artwork, title, scrubber, play largest, mini-player above nav | `micro-interactions-and-cursor` |
| 8 | Library grid | 2-3 col covers, continue strip first, progress bars | `layout-grid-spacing`, parity 2 -> 5 col |
| 9 | Search + filters | pill search, one chip row, filter sheet with sticky "Show N results" | `search-expand` |
| 10 | Checkout | items, delivery, payment, breakdown, sticky "Pay ₹X" | `copywriting-for-premium-sites` for labels |
| 11 | Profile/settings | identity, grouped rows with value previews, destructive last | `page-transition` list -> detail |
| 12 | Empty state | icon, headline, one line, ONE filled recovery button | copy skill; no component needed |
| 13 | Bottom navigation | 3-5 tabs, labels always, active = accent | phone carrier; desktop = `mega-menu` |
| 14 | Sticky CTA bar | price left, filled verb+amount button right | `liquid-glass-card` surface variant |
| 15 | Reviews block | average, rating bars, 2-3 quotes, "See all" outline | static; `quote-carousel` is marketing-only |
| 16 | Home / discover | ONE hero module max, chips, rails with peek | `build-spec-and-storyboard` section order |
| 17 | Status timeline | current status + ETA as title, stepper, details last | `layout-grid-spacing` primitives |
| 18 | Plan picker | outcome headline, 2-3 stacked plan cards, sticky Continue | `pricing-table` (desktop carrier) |

Marketing carriers (`cursor-follower`, `image-trail`, `marquee`, `split-text`, `scroll-3d-stage`,
`sticky-story`, `footer-wordmark`, `preloader`) stay out of app UI: they break R1-R4. They belong on
the landing pages that link into these screens.

---

## 5. Anti-patterns (the audit red flags)

| Anti-pattern | Fix |
|---|---|
| Two giant stacked hero cards before the content | Unstack: hero becomes text on surface, or one compact card (pattern 6) |
| Badges, banners and timers above the title | Move trust signals under the title; one chip maximum |
| 4-6 CTA colours / two filled buttons | One accent, one filled button (R1, R5) |
| Price below the fold | Price is the numeric hero; sticky bar repeats it (patterns 1, 14) |
| Colour-coded tags on every list row | Weight + one dot carries state (R4, R10) |
| Promo carousel above home content | One hero module, then content (pattern 16) |
| Hamburger as primary mobile nav | Bottom tabs when destinations fit in 5 (pattern 13) |
| Blank white empty screen | Pattern 12, always |
| Upsells inside checkout | Nothing promotional between breakdown and Pay (pattern 10) |
| Glass/blur without a solid fallback | Contrast fails over photos; keep a solid surface option |

---

## 6. Pre-ship checklist

- [ ] Hierarchy map written: every element ranked, one primary action named.
- [ ] Exactly one filled button per screen; accent appears only on tappable/primary.
- [ ] One idea per card; no nested cards; no two stacked hero cards.
- [ ] Three type roles + one numeric hero; tabular figures for money/counts.
- [ ] Targets >= 44pt / 48dp; primary action in the thumb zone or sticky bar.
- [ ] States designed: empty, loading, error, success (and offline if data is remote).
- [ ] Muted/caption text clears 4.5:1; no colour-only meaning.
- [ ] Desktop recomposition checked at 1440; phone at 390 and 360; safe-area respected.
- [ ] Reduced motion: no auto-advancing carousels, no counting-up numbers on revisit.
- [ ] Phase 6 QA battery passed after the last edit (`WORKFLOW.md`).

---

## 7. Files in this skill

| File | What |
|---|---|
| `SKILL.md` | this method |
| `CREDITS.md` | sources |
| `references/mahsa-redesign-notes.md` | rules from the reels |
| `references/frame-by-frame-storyboards.md` | frame-by-frame notes of eight redesign reels |

## Sources

- @uidesignmahsa, app redesigns (Starbucks Rewards, Google Maps, Amazon, Spotify, Audible, Gmail,
  Monzo): structure/technique only. Eight reels read directly on 2026-12-05 (audio and captions, see
  references/mahsa-redesign-notes.md); the rest are second-hand summaries. No designs, assets or copy reproduced.
- Apple Human Interface Guidelines, Layout (order by importance, group with space, progressive
  disclosure, differentiate controls): https://developer.apple.com/design/human-interface-guidelines/layout
- Material Design 3 layout guidance (4dp spacing scale, 16dp compact margins, card padding):
  https://m3.material.io/foundations/layout/understanding-layout
- W3C WCAG 2.2: 1.4.1 Use of Color, 1.4.3 Contrast (Minimum), 2.5.8 Target Size (Minimum):
  https://www.w3.org/TR/WCAG22/
- This repo: `colour-systems` (palette jobs, contrast), `layout-grid-spacing`, `typography-premium`,
  `responsive-phone-pc-parity`, `anti-ui-slop-uizze`, `accessibility-and-reduced-motion`,
  `build-spec-and-storyboard` (PRE-BUILD-MAP), `WORKFLOW.md` Phase 6 QA gates.

Carousel posts: references/mahsa-carousel-posts.md.
