# Neel: reference classification

The rule is `docs/quality-gate.md` step 5 and the checker is `node tools/reference-classification.mjs showcase/neel`.
This file used to sit inside `SPEC.md`, where it made a build spec look like an incomplete one: two different
documents shared a filename and `spec-lint` reported 21 gaps on a file that was never meant to be a spec (R-04).

## Reference classification

The four references are the repo's own Site of the Day studies in `docs/featured-site-coverage/awwwards-sotd/`. Every salient element is taken, adapted with the reason, or dropped with the reason; a difference with no reason would be a defect.

### santioni-spirits

| Element | Call | Reason |
|---|---|---|
| Product on a flood of one saturated colour | taken | The taste profile's colour rule, and for ink the colour is the product truth |
| Product over giant type | adapted | The bottle sits beside the type, not behind it: the bottle is drawn SVG and the copy column needs the width at 1440 |
| One accent per world, carried full-bleed | taken | The flood changes with the ink and takes the whole page with it |
| A spec line under the product | adapted | Six values in a mono ledger instead of one line, because the layout skill asks for real specs and one line cannot hold them |
| Age gate | dropped | Nothing on an ink page needs gating |
| Audio toggle and sound design | dropped | House rule: sound is opt-in and only where it is the brand; an ink house has no sonic identity |
| Religious iconography, black-and-white versus colour moods | dropped | One mood, one colour: the taste profile asks for one saturated colour per screen, and the two-world device would double the palette |

### floema

| Element | Call | Reason |
|---|---|---|
| Numbered category rhythm (02, 03, 04) | dropped | `slop-check` warned on four standalone numerals as the stock section skeleton; the hairline rules keep the rhythm without them |
| Pill UI language with the icon inside the button | adapted | Pills kept, icons dropped: [the house avoid list](../../docs/avoid-list.md) bans decorative arrows and icon tiles, and the one acting pill does a real thing |
| Footer as the brand moment: colour flip and a giant logomark | taken | The NEEL wordmark is cropped by the page foot |
| A per-category lead magnet card | adapted | One button that copies the spec sheet: a concept page has no catalogue to download, and a dead download would be a lie |
| Warm off-white ground with one accent | taken | The paper and ink palette |
| Photography-led category panels | dropped | No photo assets in this repo, and the page is drawn |

### lama-lama

| Element | Call | Reason |
|---|---|---|
| One big grotesque, statements in caps | adapted | One display face kept, sentence case instead of caps: the taste profile asks for heavy headlines, not shouted ones |
| Small mono kickers as the second voice | adapted | The mono stays for labels and the spec ledger; the chapter kickers went after `copy-lint` counted five eyebrows, and only the hero kicker survives |
| Floating pill nav with a rotating motto | dropped | A motto would be decoration without a job; the nav is a plain row with one pill |
| Canvas spectacle as the hero | dropped | The page is drawn, not simulated, and the taste profile rules out heavy WebGL worlds |
| Meta footer as identity | taken | The footer states what the page is, which for a concept page is the honest version |

### two26-studio

| Element | Call | Reason |
|---|---|---|
| One-colour system: one accent, paper, ink | taken | Exactly the palette: one ink colour, warm paper, blue-black text |
| A drawn line as the layout grid | adapted | The wet-edge bleed on each chapter rule instead of a drawn path: the ink is the subject, and a second drawn idea would compete with the bottle |
| Marquee band, tilted pills, illustrated characters | dropped | [The house avoid list](../../docs/avoid-list.md) bans marquees, and a concept page with no brand characters would be inventing one |
| Heavy condensed uppercase headline | adapted | Instrument Serif at its one weight, sentence case: the editorial voice is kept, the shout is not |
| Footer wordmark cropped by the viewport | taken | The NEEL wordmark at the page foot |
