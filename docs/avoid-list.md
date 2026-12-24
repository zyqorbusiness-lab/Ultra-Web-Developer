# The house avoid list (44 items)

Every item below is a rule already written in this repo and checkable: the four tier-check flags, the 26 slop-check rules, the nine copy-lint bans (its FAIL level), and two skill rules no machine fully checks (marked judgement only). Each row names its source and its enforcing checker with the rule id; `tests/avoid-list.test.mjs` verifies the count in the title, that every named id exists in its checker, and that every "avoid list" mention in the repo links here. To add an item, write the rule in a checker or a skill first, then add its row. Never quote a count from memory; the title count is what the test computes.

## Tier gates (premium-tiers, scripts/tier-check.mjs)

| # | Avoid | Source | Enforced by |
| --- | --- | --- | --- |
| 1 | Lucide icons | premium-tiers tier gates | tier-check: Lucide icons |
| 2 | Inter, Geist or Space Grotesk as the page font | premium-tiers tier gates | tier-check: Inter / Geist / Space Grotesk |
| 3 | Emoji in visible text | premium-tiers tier gates | tier-check: emoji in visible text |
| 4 | Large drop shadow (use hairlines and a top highlight) | premium-tiers tier gates | tier-check: large drop shadow |

## UI slop (anti-ui-slop, scripts/slop-rules.mjs)

| # | Avoid | Source | Enforced by |
| --- | --- | --- | --- |
| 5 | Bouncy overshoot easing on ordinary UI | anti-ui-slop | slop-check: bounce-easing (WARN) |
| 6 | Capitals on reading text | anti-ui-slop | slop-check: all-caps-body (FAIL) |
| 7 | Hard on/off flashing at 1s or faster | anti-ui-slop | slop-check: blinking (FAIL) |
| 8 | Text under 12px | responsive-phone-pc-parity (owns the number) | slop-check: tiny-text (WARN under 12, FAIL under 9) |
| 9 | A headline barely larger than the body text | anti-ui-slop | slop-check: flat-hierarchy (WARN) |
| 10 | Reading lines over 80ch | anti-ui-slop | slop-check: long-lines (WARN) |
| 11 | The violet-to-blue template gradient | anti-ui-slop | slop-check: purple-blue-gradient (WARN) |
| 12 | Gradient-filled text | anti-ui-slop | slop-check: gradient-text (WARN) |
| 13 | Glass on more than three surfaces | anti-ui-slop | slop-check: glass-overuse (WARN) |
| 14 | Emoji used as icons | anti-ui-slop | slop-check: emoji-icons (WARN) |
| 15 | Three identical card columns | anti-ui-slop | slop-check: three-equal-cards (WARN) |
| 16 | Only default fonts (Inter, Roboto, system-ui and friends) | anti-ui-slop | slop-check: default-font (WARN) |
| 17 | More than three font families | anti-ui-slop | slop-check: too-many-fonts (WARN) |
| 18 | A whole page centred | anti-ui-slop | slop-check: centered-everything (WARN) |
| 19 | Pure black on pure white | anti-ui-slop | slop-check: pure-black-on-white (WARN) |
| 20 | Text contrast under 4.5:1 | anti-ui-slop | slop-check: low-contrast (WARN, FAIL under 3:1) |
| 21 | One border radius on everything | anti-ui-slop | slop-check: uniform-radius (WARN) |
| 22 | The same shadow five or more times | anti-ui-slop | slop-check: uniform-shadow (WARN) |
| 23 | The neon glow shadow | anti-ui-slop | slop-check: glow-shadow (WARN) |
| 24 | A thick coloured side stripe on a callout | anti-ui-slop | slop-check: side-stripe-border (WARN) |
| 25 | transition: all | anti-ui-slop | slop-check: transition-all (WARN) |
| 26 | Linear easing on a state change | anti-ui-slop | slop-check: linear-easing (WARN) |
| 27 | Justified text without hyphenation | anti-ui-slop | slop-check: justified-text (WARN) |
| 28 | Line-height under 1.2 on reading text | anti-ui-slop | slop-check: tight-line-height (WARN) |
| 29 | Autoplaying media with sound | anti-ui-slop | slop-check: autoplay-media (FAIL) |
| 30 | Hiding the system cursor for everyone | anti-ui-slop | slop-check: cursor-none (WARN) |

## Copy bans (taste-skill, scripts/copy-lint.mjs, FAIL level)

| # | Avoid | Source | Enforced by |
| --- | --- | --- | --- |
| 31 | The slop words (delve, tapestry, realm, plethora and friends) | taste-skill copy-lint | copy-lint: copy-slop-word (FAIL) |
| 32 | Stock phrases ("in today's fast-paced world", "unlock the power") | taste-skill copy-lint | copy-lint: copy-stock-phrase (FAIL) |
| 33 | Chatbot residue, template tokens and markdown left on the page | taste-skill copy-lint | copy-lint: copy-residue (FAIL) |
| 34 | Em dashes in copy | taste-skill copy-lint | copy-lint: copy-em-dash (FAIL) |
| 35 | Checkmark bullets | taste-skill copy-lint | copy-lint: copy-check-bullet (FAIL) |
| 36 | A generic call to action | taste-skill copy-lint | copy-lint: copy-generic-cta (FAIL) |
| 37 | AI talk on a page that is not about AI | taste-skill copy-lint | copy-lint: copy-ai-mention (FAIL) |
| 38 | Award claims the site has not earned | taste-skill copy-lint | copy-lint: copy-award-claim (FAIL) |
| 39 | Default-cast names and companies (Priya, Acme, Northwind) | taste-skill copy-lint | copy-lint: copy-cast-company (FAIL) |

## Skill rules a machine cannot fully check

| # | Avoid | Source | Enforced by |
| --- | --- | --- | --- |
| 40 | No sparkle icons and no emoji; icons Phosphor, Tabler or custom SVG, never Lucide | micro-interactions-and-cursor MI-R11 | judgement only (partly: tier-check Lucide and emoji flags) |
| 41 | No card grids of three; no bento by default | layout-grid-spacing L-R6 | judgement only (partly: slop-check three-equal-cards) |
| 42 | Confetti, and giant persistent success noise | micro-interactions-and-cursor MI-R3 | judgement only |
| 43 | No animated decorative or bouncing arrows and no arrow glyphs in labels; an arrow only means "opens in a new tab", static | micro-interactions-and-cursor MI-R11 | judgement only |
| 44 | Coloured headings or body copy instead of ink, and gradient text | colour-systems C-R14 | judgement only (partly: slop-check gradient-text) |
