# Beast App UI Pattern Library — Taste-Matched (Worker C Draft)

**Round:** Beast "taste-matched references" — Zyqor, 2026-12-04
**Worker:** C (coordinator merges; not committed, no repo docs edited)
**Taste source:** @uidesignmahsa app redesigns — Starbucks Rewards, Google Maps place page, Amazon product page, Spotify, Audible, Gmail, Monzo. **Every mahsa-specific claim in this file is labelled: from post summaries (social search 2026-12-04), profile not directly read.** Technique/structure only; no designs, assets, or copy reproduced.

**What this is:** 18 buildable mobile-web pattern cards in clean iOS-like / minimal / hierarchy-first style. Each card maps to existing Beast skills/components so the coordinator can route builds without inventing new parts.

**Global rules for all patterns (Mahsa-taste baseline):**
- One primary action per screen. Everything else is secondary, tertiary, or info.
- Hierarchy before decoration: order top→bottom by importance, align to a single leading edge, group with space not borders.
- Card discipline: one idea per card, generous internal padding, no nested cards, no two giant stacked hero cards fighting for attention.
- Type does the work: 3 roles only per screen (Title / Body / Caption) + one numeric emphasis where needed. Weight + size, not colour, creates rank.
- Accent colour reserved for tappable / primary only. Neutral surface + one accent.
- Thumb zone: primary action in lower half or sticky bottom bar; top is for reading.
- Progressive disclosure: show the decision, hide the detail behind one tap.

**References cited (general platform guidance, not mahsa):**
- Apple Human Interface Guidelines — Layout: order content by relative importance (top/leading first), align to scan, group with negative space/containers/separators, use progressive disclosure, differentiate controls from content. https://developer.apple.com/design/human-interface-guidelines/layout
- Material Design 3 (M3) Expressive layout: 4dp spacing scale, 16dp page margins on compact, card padding 16–24dp, clear hierarchy via size/spacing, one dominant expressive device per screen. https://skillmd.com/skills/tomevault-io/material-design-3-layout ; https://www.floow.design/blog/material-design-3-expressive-real-android-screens
- Mobile UX practice summaries: one primary task per screen, thumb-friendly placement, 44×44pt / 48×48dp minimum tap targets, consistent components. https://webdesigningpune.net/mobile-app-design/ ; https://boomdevs.com/blog/mobile-ui-ux-best-practices/

**Beast inventory checked (read-only, 2026-12-04):**
- Components (15): cursor-follower, footer-wordmark, image-trail, liquid-glass-card, magnetic-button, marquee, mega-menu, page-transition, preloader, pricing-table, quote-carousel, scroll-3d-stage, split-text, sticky-story, search-expand
- Skills used in mappings below (43 total in repo): colour-systems, typography-premium, layout-grid-spacing, micro-interactions-and-cursor, interactive-product-configurator, motion-and-scroll-storytelling, responsive-phone-pc-parity, accessibility-and-reduced-motion, liquid-glass-ui, build-spec-and-storyboard (PRE-BUILD-MAP), anti-ui-slop-uizze, emil-design-engineering, vercel-web-design-guidelines, taste-skill, performance-desktop-max-and-mobile, qa-harness, copywriting-for-premium-sites

---

## 1. Product Detail Hierarchy

**Mahsa link:** Amazon product page redesign — clean hierarchy, minimal vs conversion debate (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** Any single-product / single-offer detail screen on mobile web where the user must decide: buy, book, enquire, or save. E-commerce PDP, course detail, service detail.

**Structure (top → bottom):**
1. Top bar: back chevron (leading) · share/save (trailing, quiet icons)
2. Media block: 1 hero image/carousel, edge-to-edge, dots or count chip — no text over image
3. Title block: product name (Title, 2 lines max) · rating row (stars + count, Caption) · price row (Price large + strikethrough/compare quiet)
4. Variant selector: chips or swatches, single row, selected = filled accent
5. Key facts: 3–4 short lines with icons (delivery, returns, warranty) — scannable, not paragraphs
6. Description: 2 lines + "Read more" (progressive disclosure)
7. Reviews teaser: average + 1 quote → link to full block (Pattern 15)
8. Sticky CTA bar (Pattern 14) pinned at bottom

**Hierarchy rules:** Price is the numeric hero, title is the text hero — never both shout. Rating sits directly under title (trust before price detail). Variants before facts (choose → confirm).

**Spacing / type notes:** 16px side margins, 24px between sections, 8px inside groups. Title 20–22/600, Price 24/700, Body 15/400, Caption 13/400 muted. Line-height 1.4 body.

**Primary action placement:** Sticky bottom bar: price left, filled "Add to cart / Buy" right. In-flow secondary "Save for later" as text button under media.

**What NOT to do:** Don't stack badges, banners, countdown timers, and popups above the title. Don't show 6 CTA colours. Don't bury price below the fold. Don't auto-play video over the hero.

**Beast mapping:** Skill: `interactive-product-configurator` (variants) + `layout-grid-spacing` + `typography-premium`. Component: `magnetic-button` (desktop CTA hover only; disable magnetism on touch), `liquid-glass-card` (variant/fact cards, restrained), `sticky-story` is NOT needed here. Route via `build-spec-and-storyboard` PRE-BUILD-MAP.

---

## 2. Delivery / Info 3-Card Row

**Mahsa link:** Amazon product page — three delivery cards (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** When 3 parallel facts decide the purchase: delivery speed, returns, payment/installments; or shipping / pickup / support; or date / time / location for bookings.

**Structure (top → bottom / left → right):**
1. Section label (Caption, muted, e.g. "Delivery & returns")
2. Row of 3 equal cards (or 3 stacked rows on <360px): each = icon (top) · short label (Body 600) · one-line detail (Caption)
3. Optional footer line: "See all options" text link

**Hierarchy rules:** All three cards equal weight — no hero card. Icon + 2 text lines max per card. If one option is recommended, mark with a small "Fastest" chip, not bigger size.

**Spacing / type notes:** 8px gutter between cards, 12–16px card padding, 16px radius. Label 14/600, detail 12–13/400 muted. Keep card heights equal.

**Primary action placement:** None inside cards (info only). If cards are selectable (delivery method), whole card is the tap target with radio affordance; primary CTA stays in sticky bar.

**What NOT to do:** Don't make it 4–5 cards (choice paralysis). Don't put paragraphs inside cards. Don't use three different accent colours. Don't hide the price of delivery inside a card tap.

**Beast mapping:** Skill: `layout-grid-spacing` + `colour-systems` (neutral card surface, accent only on selected). Component: `liquid-glass-card` (toned down — flat surface preferred; glass only if over imagery). Check with `responsive-phone-pc-parity` (3-across → stacked rows).

---

## 3. Rewards / Points Card

**Mahsa link:** Starbucks Rewards redesign (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** Loyalty, points, credits, streaks, cashback — any "you have X, next reward at Y" state on home or profile.

**Structure (top → bottom):**
1. Card header: program name (Caption) · tier chip (trailing)
2. Balance hero: big number (32–40/700) + unit label ("points")
3. Progress bar to next reward + "120 to go" caption
4. Next-reward line: icon + reward name (Body)
5. Card actions: "Show card / QR" (filled, in-card) · "History" (text)

**Hierarchy rules:** Number first, progress second, actions last. One card = one program. Progress bar is the only coloured element besides the primary button.

**Spacing / type notes:** 20px card padding, 16px radius, 12px between number and bar. Number tabular figures. Caption muted, never below 12px.

**Primary action placement:** In-card filled button bottom-right or full-width bottom of card ("Show QR at counter"). QR itself opens as full-screen sheet, not inline.

**What NOT to do:** Don't show three balances (points + stars + cash) in one card. Don't animate the number counting up on every visit. Don't put expiry warnings in red unless <7 days.

**Beast mapping:** Skill: `colour-systems` (single brand accent for progress) + `micro-interactions-and-cursor` (subtle press states). Component: `liquid-glass-card` (if brand card over photo) or flat card via `layout-grid-spacing`. Numbers: `typography-premium` tabular figures.

---

## 4. Place Page with Directions Emphasis (Maps)

**Mahsa link:** Google Maps place page redesign — Apple-Maps-like clarity, Directions emphasis (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** Restaurant, store, clinic, venue, property — any "where is it and how do I get there" screen.

**Structure (top → bottom):**
1. Map preview (top 35–40% of screen, static or interactive, pin centred)
2. Place name (Title) · category + rating row (Caption)
3. Status line: "Open · Closes 10 PM" with green dot (only status colour on screen)
4. Primary action row: **Directions** (filled, widest) · Call · Share (outlined/icon)
5. Info list: address, hours (collapsed, tap to expand), phone, website — icon + text rows
6. Photos strip (horizontal scroll) → Reviews teaser

**Hierarchy rules:** Name > Directions > status > details. Directions is the single filled button; everything else is outline/text. Map never covers the name.

**Spacing / type notes:** Map edge-to-edge, content sheet with 20px top radius overlapping map by 16px. Title 22/700, rows 15/400 with 44px min height.

**Primary action placement:** Directions button immediately under name/status, full-width or 60% of action row, within first screenful. Also repeat in sticky bar only if page scrolls long.

**What NOT to do:** Don't make Call and Directions equal filled buttons. Don't list full 7-day hours expanded by default. Don't put ads/sponsored cards above Directions.

**Beast mapping:** Skill: `layout-grid-spacing` + `responsive-phone-pc-parity` (sheet-over-map on phone → side panel on desktop). Component: `liquid-glass-card` for the overlapping sheet (with solid fallback for contrast), `magnetic-button` desktop-only. Motion: `page-transition` map→detail if multi-page.

---

## 5. Inbox List Hierarchy

**Mahsa link:** Gmail redesign — visual hierarchy (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** Email, messages, notifications, orders, support tickets — any scannable list where unread vs read and sender vs subject must read instantly.

**Structure (top → bottom):**
1. Top bar: title ("Inbox") · search icon · avatar
2. Filter chips row (All / Unread / Starred) — horizontal scroll, one selected
3. List rows, each: avatar/initial (leading) · sender (Body 600 if unread, 400 if read) + time (Caption trailing) · subject (Body, 1 line) · snippet (Caption muted, 1 line) · unread dot or bold only
4. Section dividers by date ("Today", "Yesterday") as Caption headers, sticky while scrolling
5. FAB or bottom compose button (one primary creation action)

**Hierarchy rules:** Sender > Subject > Snippet > Time. Unread = weight + dot, never background colour flood. One line each for subject/snippet — truncate, don't wrap to 3 lines.

**Spacing / type notes:** Row min-height 64–72px, 16px side padding, 12px avatar gap. Sender 15/600, subject 14/400, snippet 13/400 muted, time 12/400.

**Primary action placement:** Compose FAB bottom-right above bottom nav, or full-width bottom bar button. Row tap = open; swipe actions are secondary (archive/delete) with undo toast.

**What NOT to do:** Don't colour-code every label/tag in the row. Don't show 4 metadata lines per row. Don't put delete as a visible red button on every row.

**Beast mapping:** Skill: `typography-premium` (weight hierarchy) + `layout-grid-spacing`. Component: `search-expand` (top search), `page-transition` (list→detail). Empty inbox → Pattern 12.

---

## 6. Finance Home — Unstack the Cards

**Mahsa link:** Monzo redesign — fix two big stacked cards (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** Banking, wallet, budget, subscription home where balance + card + actions + transactions compete. The anti-pattern being fixed: two huge stacked hero cards pushing everything useful below the fold.

**Structure (top → bottom):**
1. Top bar: greeting/avatar · notifications
2. Balance block (NOT a card): label Caption ("Total balance") · amount 32/700 · account switcher chip
3. Quick actions row: 3–4 circular icon buttons (Send, Request, Top up, More) with labels
4. ONE compact card only if needed: active card preview (small, horizontal) OR insight card — pick one, not both stacked
5. Transactions list: date headers + rows (icon · name · amount right-aligned, tabular)
6. Bottom nav (Pattern 13)

**Hierarchy rules:** Balance is text on surface, not trapped in a card. Actions directly under balance (money → move money). Transactions start within first screenful. If a promo/insight card exists, it goes BELOW transactions or as a dismissible strip.

**Spacing / type notes:** 20px section gaps, amount tabular 32/700, transaction amount 15/600 right-aligned. Quick-action circles 56px, label 12/400.

**Primary action placement:** "Send / Pay" as first quick action (filled accent circle) or sticky bottom button on scroll. Never two competing filled buttons.

**What NOT to do:** Don't stack a full card visual + a full "spending insight" card + a promo card before transactions. Don't show card number/PAN on home. Don't use red/green for every transaction — reserve colour for alerts.

**Beast mapping:** Skill: `layout-grid-spacing` + `colour-systems` + `anti-ui-slop-uizze` (kill stacked-card slop). Component: `liquid-glass-card` ONLY for the single card preview if used; otherwise flat. `pricing-table` does not apply. QA with `qa-harness` at 360px.

---

## 7. Now Playing (Music / Audio Player)

**Mahsa link:** Spotify redesign — clean iOS-style (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** Music, podcast, audiobook player full-screen + mini-player. Any media playback screen.

**Structure (top → bottom):**
1. Top bar: down-chevron (collapse) · "Playing from Playlist" Caption centred · overflow menu
2. Artwork: large square, centred, 12px radius, generous margin
3. Track title (Title, 1 line) + artist (Body muted) · like/heart trailing
4. Progress: scrubber bar + elapsed / remaining times (Caption tabular)
5. Controls row: shuffle · previous · **play/pause (largest, filled circle)** · next · repeat
6. Secondary row: devices, lyrics/queue, share (quiet icons)
7. Mini-player (collapsed state, above bottom nav): thumb · title/artist · play + next

**Hierarchy rules:** Artwork > Title > Play. Play button is 1.5× the size of skip buttons. Scrubber directly above controls (see → touch). Lyrics/queue are sheets, not inline blocks.

**Spacing / type notes:** Artwork 24px side margins, title 20/700, artist 15/400 muted, times 12 tabular. Controls min 48px targets, play 64–72px.

**Primary action placement:** Play/pause centre-bottom third, thumb-reachable. Mini-player play button trailing, always visible.

**What NOT to do:** Don't put ads, merch, or "more like this" inside the player screen. Don't make shuffle/repeat filled accent when off. Don't auto-expand lyrics over artwork.

**Beast mapping:** Skill: `micro-interactions-and-cursor` (press/scrub feedback) + `accessibility-and-reduced-motion` (no spinning artwork by default). Component: `liquid-glass-card` for mini-player over content (with contrast fallback). Desktop: `cursor-follower` off in player.

---

## 8. Library Grid (Audiobook / Media Collection)

**Mahsa link:** Audible redesign via Google Stitch (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** Books, courses, saved items, downloads, watchlist — any personal collection browsed by cover.

**Structure (top → bottom):**
1. Top bar: "Library" Title · search + sort icons
2. Filter chips: All / Downloaded / In progress / Finished (one selected)
3. Continue strip (optional, first): horizontal cards with progress bar — max 1 row
4. Grid: 2–3 columns of covers (aspect 2:3 books / 1:1 audio), each: cover · title (2 lines) · author (Caption) · progress bar if started
5. Bottom nav (Pattern 13)

**Hierarchy rules:** Covers do the talking — text is caption-quiet. In-progress items surface first (Continue strip), finished items never mix into it. Grid > list for visual media; list > grid for text-heavy (see Pattern 5).

**Spacing / type notes:** 12px grid gutter, 16px page margin. Title 13/600 2-line clamp, author 12/400 muted. Progress bar 3px, accent only.

**Primary action placement:** Tap cover = open detail/player. No filled CTA on grid screen; primary lives on detail (Pattern 7 / 1).

**What NOT to do:** Don't add rating stars + price + badges to every grid cell. Don't use 4 columns on phone (covers become stamps). Don't sort alphabetically by default when "recently played" exists.

**Beast mapping:** Skill: `layout-grid-spacing` + `responsive-phone-pc-parity` (2-col phone → 4–5 col desktop). Component: `image-trail` is desktop-decorative only — do NOT use in library. `page-transition` grid→detail.

---

## 9. Search + Filter Chips

**Mahsa link:** Cross-cutting across Amazon / Maps / Gmail summaries — hierarchy-first search (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** Catalogue, listings, inbox, library — anywhere the user narrows a set. Also the Beast `search-expand` component's home pattern.

**Structure (top → bottom):**
1. Search field: pill, leading icon, placeholder = example query, clear (×) when typing, Cancel text button (iOS style) when focused
2. Recent / suggested searches (empty query state): list rows with clock icon, "Clear" trailing
3. Filter chips row: horizontal scroll, selected = filled accent, "Filters" chip with count badge opens sheet
4. Results count Caption ("128 results") + sort control trailing
5. Results (list Pattern 5 or grid Pattern 8)
6. Filter sheet (modal): grouped options, sticky "Show N results" filled button at sheet bottom

**Hierarchy rules:** Search field is the hero of the top zone; chips are secondary. Active filters always visible (chips stay selected + count). Results count before results.

**Spacing / type notes:** Search pill 44–48px height, 16px radius (pill). Chips 32–36px height, 8px gap. Sheet groups separated by 24px + section labels.

**Primary action placement:** In sheet: sticky bottom "Show results". On main screen: none — search itself is the action; keyboard "Search" key submits.

**What NOT to do:** Don't show 3 rows of chips permanently (collapse into sheet after 1 row). Don't hide active filters. Don't run search on every keystroke without debounce/loading state.

**Beast mapping:** Component: `search-expand` (primary carrier) + Skill: `micro-interactions-and-cursor` (expand animation, focus states) + `accessibility-and-reduced-motion` (instant expand under reduced motion).

---

## 10. Checkout Summary

**Mahsa link:** Amazon product page conversion debate — minimal vs conversion (from post summaries (social search 2026-12-04), profile not directly read). Pattern resolves it: minimal surface, conversion clarity (total + one CTA).

**When to use:** Cart → payment, booking → confirm, any final "check and pay" screen.

**Structure (top → bottom):**
1. Top bar: "Checkout" Title · step indicator (Caption "Step 2 of 3") if multi-step
2. Items summary: compact rows (thumb · name · qty stepper · line price) — collapsible if >3
3. Delivery / booking details card: address/date + "Change" text button
4. Payment method row: icon · "Card •• 4242" · "Change"
5. Price breakdown: Subtotal / Delivery / Discount / **Total (Body 700, largest in block)** — right-aligned tabular
6. Trust line: lock icon + "Secure checkout" Caption
7. Sticky CTA bar (Pattern 14): Total left · "Pay ₹X" filled right

**Hierarchy rules:** Total is the numeric hero of the breakdown. "Change" actions are text-quiet. Nothing promotional between breakdown and CTA.

**Spacing / type notes:** Breakdown rows 8px gap, total separated by divider + 12px. All money tabular, right-aligned column.

**Primary action placement:** Sticky bottom filled button with amount in label ("Pay ₹1,299"). Button disabled state explains itself (missing address → button scrolls to field).

**What NOT to do:** Don't add upsells/cross-sells on checkout. Don't hide delivery cost until after Pay. Don't make "Place order" and "Pay" two separate filled buttons.

**Beast mapping:** Skill: `layout-grid-spacing` + `copywriting-for-premium-sites` (CTA label with amount, error copy). Component: `magnetic-button` desktop-only; phone = full-width filled. Validate with `qa-harness` + `web-security` checklist before ship.

---

## 11. Profile / Settings List

**Mahsa link:** Cross-cutting iOS-style clarity from Spotify/Gmail summaries (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** Account, settings, preferences — grouped list of rows leading to detail screens.

**Structure (top → bottom):**
1. Profile header: avatar (64px) · name (Title) · email/ID (Caption) · "Edit" text button
2. Grouped sections (card groups with 16px radius, or full-bleed with dividers): section label Caption above each group
3. Rows: leading icon (in tinted square, optional) · label (Body) · value (Caption muted, trailing) · chevron
4. Toggle rows: label + switch trailing (no chevron)
5. Destructive group last: "Log out" / "Delete account" in red text, separated by space
6. Version Caption centred at very bottom

**Hierarchy rules:** Identity first, frequent settings next, destructive last and isolated. Value previews (current setting) shown trailing so users don't tap to check.

**Spacing / type notes:** Row min-height 52px, group gap 24px, icon square 32px. Label 15/400, value 14/400 muted.

**Primary action placement:** None filled on this screen — navigation only. Save actions live on detail screens as sticky bars.

**What NOT to do:** Don't mix toggles and chevrons in the same row. Don't put Log out at the top. Don't use 12 different icon colours (one tint family or monochrome).

**Beast mapping:** Skill: `layout-grid-spacing` + `colour-systems` (icon tints from one palette). Component: `page-transition` list→detail; `mega-menu` does NOT apply on mobile (desktop account menu only).

---

## 12. Empty State

**Mahsa link:** Implied by minimal redesign summaries — clean screens need clean zero-states (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** No results, empty cart/library/inbox, first-run, error-with-retry.

**Structure (top → bottom, centred in available space):**
1. Illustration or icon (single, line-style, muted — max 120px)
2. Headline (Title 18/600): what is empty, plain words ("No downloads yet")
3. One-line explanation (Body muted): why / what to do
4. ONE filled button: the recovery action ("Browse books", "Clear filters", "Try again")
5. Optional text link: secondary path ("See all")

**Hierarchy rules:** Headline > button > explanation. Illustration supports, never dominates. Error states: same structure, headline says what failed, button retries.

**Spacing / type notes:** 16px between elements, max text width 280px centred. Button min-width 180px.

**Primary action placement:** Centred under text, filled. Only one filled button — ever — in an empty state.

**What NOT to do:** Don't show a blank white screen. Don't use a sad-face stock illustration with 5 colours. Don't offer 3 buttons. Don't blame the user ("You have no items!").

**Beast mapping:** Skill: `copywriting-for-premium-sites` (headline/explanation/CTA copy) + `accessibility-and-reduced-motion` (no looping illustration animation). Component: none required; `preloader` is for loading, not empty — keep them distinct.

---

## 13. Bottom Navigation (Tab Bar)

**Mahsa link:** iOS-style navigation across Spotify/Gmail/Monzo summaries (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** Mobile web apps with 3–5 top-level sections. The default navigation for every pattern above that says "Bottom nav".

**Structure (left → right, fixed bottom):**
1. 3–5 tabs, equal width: icon (24px) + label (11px) stacked
2. Active tab: accent icon + label, filled icon variant; inactive: muted outline
3. Badge: small dot or count pill on icon corner (notifications only)
4. Safe-area padding below (home indicator clearance); content scrolls under with blur/solid bar

**Hierarchy rules:** Labels always visible (icon-only only for universally known: Home/Search/Profile — and even then, label preferred). Max 5; 6th destination goes in Profile/More.

**Spacing / type notes:** Bar height 56–64px + safe area. Label 11/500. Tap target full tab width × bar height (≥48px).

**Primary action placement:** If one action dominates (Compose, Scan, Book), it may be centre tab with raised filled circle — but then it is an action, not a destination; keep total ≤5 slots.

**What NOT to do:** Don't use hamburger menu as primary mobile nav when tabs fit. Don't hide the bar on scroll in task flows (checkout/player use their own bars instead). Don't animate tab icons with bounce by default.

**Beast mapping:** Skill: `responsive-phone-pc-parity` (tab bar phone → top nav / `mega-menu` desktop) + `liquid-glass-ui` (blurred bar material, with solid fallback). Component: `mega-menu` is the desktop counterpart — same destinations, different carrier.

---

## 14. Sticky CTA Bar

**Mahsa link:** Amazon PDP + Maps Directions emphasis — primary action always reachable (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** Long detail/checkout/booking pages where the decision action must never scroll away.

**Structure (left → right, fixed bottom above safe area):**
1. Left block: price/total (Body 700) + caption ("incl. taxes" / date) — or variant summary
2. Right: filled primary button (min 48px height, 16px radius or pill)
3. Bar surface: solid or blurred with top divider; appears always (detail) or after hero scrolls past (long pages)

**Hierarchy rules:** Button label = verb + object/amount ("Add to cart", "Pay ₹1,299", "Book table"). Price in bar matches price in page — never two different numbers.

**Spacing / type notes:** 12–16px bar padding, 12px gap between price block and button. Button text 16/600.

**Primary action placement:** This bar IS the primary action. In-flow duplicate CTA allowed once near top (under title) for short screens; never two sticky bars.

**What NOT to do:** Don't stack sticky bar + bottom nav together (pick one per screen). Don't put two filled buttons in the bar. Don't let the bar cover content — add bottom padding to page equal to bar height.

**Beast mapping:** Skill: `layout-grid-spacing` + `micro-interactions-and-cursor` (press feedback; `magnetic-button` effect desktop-only). Component: `liquid-glass-card` surface variant for blurred bar; test contrast via `colour-systems` + `qa-harness`.

---

## 15. Reviews / Social Proof Block

**Mahsa link:** Amazon product page trust hierarchy (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** PDP, place page, course/service detail — anywhere trust decides.

**Structure (top → bottom):**
1. Summary row: big average (28/700) + stars + "2,431 reviews" Caption
2. Rating bars: 5→1 rows (label · bar · %) — compact, muted bars, accent only on 5-star
3. Review cards (2–3 shown): name + date Caption · stars small · text 3 lines max · "Helpful (12)" text button
4. "See all reviews" outlined button full-width
5. Optional: photo strip from reviewers (horizontal scroll)

**Hierarchy rules:** Average first (scan), bars second (distribution), quotes last (proof). No single review outweighs the summary. Verified badge = small check + Caption, not a banner.

**Spacing / type notes:** Summary 16px padding card or plain block; review text 14/400, 1.5 line-height. Cards separated by dividers or 12px gaps — pick one system.

**Primary action placement:** None filled. "Write a review" is outlined/text, placed after summary or at block end.

**What NOT to do:** Don't show 10 reviews inline. Don't use marquee/rotating quotes for reviews (unreadable, inaccessible). Don't fake scarcity ("Only 2 left!") inside the reviews block.

**Beast mapping:** Component: `quote-carousel` ONLY for curated testimonial pages (marketing), NOT for product reviews — reviews stay static/scannable. Skill: `typography-premium` + `accessibility-and-reduced-motion` (no auto-advance).

---

## 16. Home / Discover Feed

**Mahsa link:** Spotify/Audible home clarity (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** App home, storefront, dashboard landing — "what do I do first" screen.

**Structure (top → bottom):**
1. Top bar: logo/greeting · search icon · avatar
2. ONE hero module max: continue-listening card OR featured offer OR greeting+balance (finance) — never two heroes stacked (see Pattern 6)
3. Quick actions / category chips row
4. Section: label + "See all" → horizontal card rail (1 row visible + peek)
5. Section: label + "See all" → list rows (Pattern 5 style) or grid (Pattern 8)
6. Bottom nav (Pattern 13)

**Hierarchy rules:** First screenful answers: where am I, what's next, how do I search. Sections separated by 24–32px + label, not boxes. Rails peek next card (16px) to signal scroll.

**Spacing / type notes:** Section label 17/700, rail cards 140–160px wide on phone. Greeting 20/700 max — home is not a billboard.

**Primary action placement:** Inside hero module only (Resume / Shop now / Send). No floating filled button competing with bottom nav.

**What NOT to do:** Don't stack banner + carousel + promo + stories before content. Don't autoplay a hero carousel. Don't personalise so hard the layout changes daily.

**Beast mapping:** Skill: `build-spec-and-storyboard` PRE-BUILD-MAP (section order) + `layout-grid-spacing`. Component: `marquee` is for logo/text tickers on marketing pages — not app home rails. `sticky-story` for marketing scroll stories, not feeds.

---

## 17. Status Timeline (Order / Booking)

**Mahsa link:** Delivery-card logic extended to tracking (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** Order tracking, booking confirmation, application progress, delivery status.

**Structure (top → bottom):**
1. Status hero: current status (Title) + ETA line (Body) + order/booking ID (Caption, copyable)
2. Progress: horizontal stepper (3–4 steps) or vertical timeline — completed = filled accent + check, current = ring, upcoming = muted
3. Detail card: items/address/date summary (Pattern 10 rows, read-only)
4. Help row: "Need help?" text button → support
5. Secondary actions: "Reorder" / "Add to calendar" outlined, below timeline

**Hierarchy rules:** Current status + ETA are the whole point — they get Title size. Timeline below, details last. One status colour (accent for progress, green only for final Delivered/Done).

**Spacing / type notes:** Stepper labels 12/500 under dots. Timeline rows 44px min. ETA tabular time.

**Primary action placement:** None filled while in-progress (waiting state). On completion, one filled next action ("Rate order", "Book again") appears.

**What NOT to do:** Don't show a map + timeline + ads competing. Don't animate the progress bar continuously. Don't hide the ID — support will ask for it.

**Beast mapping:** Skill: `micro-interactions-and-cursor` (step transition, copy-ID feedback) + `motion-and-scroll-storytelling` restrained (one reveal, reduced-motion safe). Component: none required; build with `layout-grid-spacing` primitives.

---

## 18. Plan / Paywall Picker

**Mahsa link:** Minimal-vs-conversion resolution applied to pricing (from post summaries (social search 2026-12-04), profile not directly read).

**When to use:** Subscription tiers, membership, course plans on mobile web.

**Structure (top → bottom):**
1. Headline (Title): outcome, not feature list ("Listen without limits")
2. Plan cards stacked vertically (2–3 max on phone): name · price (large) + period Caption · 3–4 feature lines with checks · "Most popular" chip on ONE card only
3. Selected card: accent border 2px + filled radio; unselected: neutral border
4. Billing toggle (Monthly/Yearly) above cards if both exist — prices update in place
5. Sticky CTA bar (Pattern 14): "Continue" + price caption; "Restore / Terms" text links under bar content
6. Trust line: cancel-anytime Caption

**Hierarchy rules:** Price + period read as one unit. Popular ≠ biggest — chip only. Features: 4 lines max per card, same order across cards for comparison.

**Spacing / type notes:** Card padding 16–20px, 16px gap between cards. Price 24/700 tabular. Feature text 14/400.

**Primary action placement:** Sticky bottom "Continue with [Plan]" — label updates with selection. Cards themselves are selectors, not buttons.

**What NOT to do:** Don't show 4+ tiers on phone. Don't pre-select the most expensive silently. Don't hide the yearly total. Don't use countdown timers.

**Beast mapping:** Component: `pricing-table` (desktop/tablet carrier; phone = stacked cards per this pattern) + Skill: `responsive-phone-pc-parity` + `colour-systems` (selected state) + `copywriting-for-premium-sites` (plan names, feature lines).

---

## Quick Beast Routing Table

| Need | Start with (skill) | Component carrier |
|---|---|---|
| Any new app screen | build-spec-and-storyboard (PRE-BUILD-MAP) | — |
| Spacing/grid decisions | layout-grid-spacing | — |
| Type hierarchy | typography-premium | split-text (marketing headlines only, not app UI) |
| Colour/selected states | colour-systems | liquid-glass-card (restrained) |
| Search UI | micro-interactions-and-cursor | search-expand |
| Product variants | interactive-product-configurator | magnetic-button (desktop CTA) |
| Phone↔desktop parity | responsive-phone-pc-parity | mega-menu (desktop) ↔ bottom nav (phone) |
| Motion on app screens | motion-and-scroll-storytelling + accessibility-and-reduced-motion | page-transition |
| Pricing | responsive-phone-pc-parity | pricing-table |
| Testimonials (marketing) | copywriting-for-premium-sites | quote-carousel |
| Kill slop / stacked cards | anti-ui-slop-uizze + taste-skill | — |
| QA before ship | qa-harness | — |

**Components intentionally NOT mapped to app patterns:** cursor-follower, footer-wordmark, image-trail, marquee, preloader, scroll-3d-stage, sticky-story, split-text — these are marketing/premium-site carriers in Beast. Using them inside app UI would break the Mahsa-taste baseline (hierarchy first, minimal, one primary action). They remain available for landing/marketing pages that link into these app patterns.

## Not verified / gaps

- @uidesignmahsa profile/posts were **not directly read** — Instagram is not connected. All mahsa attributions are from post summaries (social search 2026-12-04), profile not directly read. Specific visual details (exact colours, typefaces, spacing values in her redesigns) are therefore not verified and are not claimed here; patterns encode structure/technique only.
- Apple HIG and Material 3 references are from web search results (2026-12-04), not full guideline reads. URLs cited above; version specifics (e.g. Liquid Glass material notes) should be re-checked against live docs before a production build.
- No pattern was built or QA'd in this round — these are buildable cards for coordinator merge. Beast component behaviour (e.g. search-expand, pricing-table responsive modes) was mapped from directory listings + task-provided descriptions, not by running each demo.
- Beast skill contents were not read in full (43 SKILL.md files); mappings use skill names + repo structure. Coordinator should confirm each mapped skill's actual scope during merge.
- No repo files were edited, nothing committed. Output is this single draft file only.
