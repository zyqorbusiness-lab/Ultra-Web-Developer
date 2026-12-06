# Lessons across the five covered sites

Cross-site rules distilled from the five sites fully covered in this folder
([zzstudio.design](zzstudio-design/COVERAGE.md),
[ayzz portfolio](ayzz-portfolio/COVERAGE.md),
[mavelo.io](mavelo-io/COVERAGE.md),
[two26.studio](two26-studio/COVERAGE.md),
[attio.com](attio-com/COVERAGE.md)).
Every rule below cites what was actually seen on the live pages; per-site
details and the unverified lists stay in each COVERAGE.md.

## 1. One loud colour is the whole palette

- two26.studio: one orange-red on a peach field, everything else neutral.
- attio.com: near-white page, black text, ONE blue accent, grey support text.
- The creators' own sites follow the same pattern (dark field + one accent).

Rule for our builds: pick the accent first, then forbid a second loud colour.
Award-level palettes are smaller than client palettes, not bigger.

## 2. Motion budget is spent in one place

- two26.studio spends its whole budget on a full Lenis smooth-scroll setup
  (body scroll locked, all scrolling through JS) plus hand-drawn character
  animation. Type and layout stay simple underneath.
- attio.com spends nothing on scroll (standard document scroll) and puts the
  motion inside the product mock itself: a looping scripted AI-chat demo in
  the hero, plus quiet fade/translate reveals.

Rule: choose WHERE motion lives (scroll system OR content demo), never both
loudly. The other layer must stay calm.

## 3. The product is the hero image

- attio.com's hero is the actual app running a scripted scenario
  ("How do I win my deal with GreenLeaf?"), not an abstract illustration.
- two26.studio's hero and mid-page sections are the studio's real client work
  (HeyGluco testimonial, project shots).

Rule: show the thing working. If there is no product, show real work. Stock
or decorative visuals are the tell of a template site.

## 4. Headlines are statements, not labels

- attio.com: "Welcome to agentic revenue.", "Spot the shift early.", "The
  move's ready. You make the call." Short declarative sentences; the grey
  subline carries the explanation.
- two26.studio speaks in brand voice, equally short.

Rule: write the headline as a sentence the client would say out loud. Feature
names and buzzwords belong in the small grey line below, if at all.

## 5. The close flips the theme

- attio.com runs near-white for the whole page, then the final CTA and footer
  flip to a full dark theme - a hard boundary that marks "the pitch is over,
  here is the action".
- two26.studio uses its footer as a second brand moment (logo, cats, award
  badge).

Rule: treat the page end as its own designed section, not a leftover. A
theme flip or a bold footer sign-off both work; a shrunken repeat of the nav
does not.

## 6. Trust comes in a fixed order

Across the marketing sites the sequence barely changes: announcement/nav ->
one-sentence pitch -> product or work -> how it works (steps, motions) ->
proof (numbers, testimonials, awards) -> CTA -> full sitemap footer.
attio.com follows it exactly; the creator sites compress it but keep the
order.

Rule: reorder sections only with a reason. This order is what visitors
pattern-match against.

## What stays unverified across the folder

- Exact animation durations and easing curves were not frame-measured on any
  site.
- Hover states, subpages and mobile layouts are out of scope for this pass.
- Sites shown in reels that could not be identified or visited are listed in
  [reel-site-inventory.md](reel-site-inventory.md), not guessed.
