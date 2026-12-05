---
name: ui-polish-eight-mistakes
description: Eight fixes that separate beginner from pro web design, from Ayaz's "Fix these 8 design mistakes" series - visual hierarchy by contrast (not the F-pattern), component consistency (one primary button, one secondary, one or two card styles), colour contrast, how to apply colour (three versions of 60-30-10), a type scale with seven styles, breaking long text, one colour grade on all images, and following the whole brand guideline. Adds his four-step colour system, sizing numbers, pricing-card rules, hero checklist, headline test, and a pre-ship audit.
when_to_use: reviewing any design before handoff, a page looks "off" but nothing is obviously wrong, setting a design system, picking text sizes, applying a palette, grading photos, building a pricing section, writing a hero
license: MIT (text). Sources credited in CREDITS.md.
version: 1.0.0
---

# UI polish: the eight mistakes (plus the numbers)

Source: Ayaz, YouTube "Fix These 8 DESIGN MISTAKES to Look Like a PRO" (QjjUDZQEh4s) and its short cuts (nyy4edRjyTQ, 5miZ7KNi62c, _QXKY0GQ_qA, D2BuZlc8auk, t6-UXCdL2qw, SWt-ffO0f9Y, yJ_T6efWSt4, ikwYpUXyAQY), his colour video (uSbsK2KVXRA), and the shorts SsCYElR5Xsk, nlmT2IYqRDg, 8prYzOyLoRk, I05HbVCVbYk, WakBPX5vwX0. Read from YouTube transcripts on 5 Dec 2026.

## The eight

| # | Mistake | Fix |
|---|---|---|
| 1 | Designing to a scan pattern (the F-pattern) | Build **visual hierarchy**. People look at the highest-contrast element first, then the next. Create contrast with size, weight or colour. He calls the F-pattern outdated and says forcing one pattern can hurt. Any layout works if the hierarchy is clear. |
| 2 | Inconsistent components | Baseline: **one primary button, one secondary button, one or two card styles**. Same radius and spacing everywhere. Easier to build too. |
| 3 | Low colour contrast | Check every text colour against its background with a contrast checker. Light grey text on white fails for people with even mild vision loss. |
| 4 | Not knowing how to apply the palette | Use 60-30-10, in the version that fits the brand (below). The CTA must have the highest contrast on the page. |
| 5 | No type scale | Seven styles only: heading 1, 2, 3, 4, body 1, body 2, button or link text. Pick a size for each and never deviate. A scale plugin removes guessing. His Figma example used big sizes because the frame was large, so scale to your own frame. |
| 6 | Long unbroken text | People scan. Break into short paragraphs and add subheadings. |
| 7 | Images that do not look like one brand | Apply the same colour grade to every image: same warmth, same contrast, a little noise for consistency. |
| 8 | Taking only fonts and colours from the brand guideline | Follow all of it: corner radius, shadow style, spacing, illustration vs photography, filled vs outlined icons, structured vs playful layout. His example: change a straight divider to a curved one, use the brand illustrations, match the card style and photo treatment. This is why landing pages all look the same. |

## Colour: his four-step system (uSbsK2KVXRA)

Caveat: I read this video's transcript earlier in the session, but the saved transcript file was not kept, so this section is unverified against a second read. A May 2026 short (PJfbjL_0te8) states 60-30-10 differently (60 neutral, 30 accent, 10 primary) and points to this video. He himself shows several versions, so treat the ratio as flexible.

1. Primary colour from the brand's vibe or message (blue builds trust, red can mean warmth, love or danger). Clients often already have one.
2. Secondary or accent: a contrasting colour or a lighter shade of the primary. A colour tool can suggest options.
3. Neutrals: white or black, or add about 5 percent of the brand colour into the black or white so it feels designed.
4. Apply with 60-30-10, and treat the rule as a start. Master it, then experiment.

Three versions of 60-30-10 (D2BuZlc8auk):

| Brand feel | 60 | 30 | 10 |
|---|---|---|---|
| Clean, professional | Neutral (background) | Other neutral (text) | Primary (CTAs) |
| A bit more fun | Neutral (white or cream) | Primary | Accent or second neutral |
| Colourful, playful | Primary | Other neutral | Accent |

Beginner-vs-pro colour list (0peTg4Do640): pro uses black with a tint of the brand colour, off-white or white with a tint, 60-30-10, and shadows in a dark version of the colour underneath instead of pure black.

(We keep our own bans from [colour-systems](../colour-systems/): no purple unless the brief asks for it.)

## Sizing numbers (SsCYElR5Xsk, as the short states them)

| Do | Not |
|---|---|
| Body text 16 to 18 px minimum | 12 px |
| 45 to 70 characters per line (the short says "16 to 70", which looks like a mis-transcription of 45 or 60 to 70; use 45 to 75) | 120+ characters |
| Line height at least 1.5 to 1.6 | 1.2 |
| One type scale, fewer than six sizes | six or more sizes on a page |
| Left-align body text | Centre-align body text everywhere |

## Pricing cards (nlmT2IYqRDg)

- Show a price or a "from" price, never only "contact us".
- Name plans by use (startup, scale-up, enterprise), not by metals.
- Compare only the 6 to 10 differentiating features, not 40 rows.
- Offer a monthly/annual toggle with the saving shown.

## Hero checklist (8prYzOyLoRk) and headline test (I05HbVCVbYk)

- Headline says exactly what you offer. If a visitor cannot tell in 3 seconds, they leave.
- The CTA looks different from everything else and uses an action phrase, not "click here".
- Visuals or interaction give a reason to stay.
- Test the headline: does it say what you do, who it is for and why it is better? "Premium business solutions" fails. A concrete outcome for a named audience passes. (His short quotes a conversion statistic; we did not verify it, so do not reuse the number.)

## One UI-pattern fix (WakBPX5vwX0)

Replace a "learn more" banner that hides content behind a tap with the content itself (his example: three or four recommended recipes instead of an "explore 150 recipes" banner). Show value up front.

## Pre-ship audit

- [ ] Hierarchy: squint at the page; the order of attention is the order you intended.
- [ ] 1 primary button, 1 secondary, at most 2 card styles.
- [ ] Contrast checked on every text colour (4.5:1 body).
- [ ] 60-30-10 applied; CTA is the highest-contrast thing.
- [ ] Type scale written down, 7 styles, nothing off-scale.
- [ ] No text block longer than about 4 lines without a break.
- [ ] Images share one grade.
- [ ] Radius, shadow, icon style and illustration style follow the brand guideline.
