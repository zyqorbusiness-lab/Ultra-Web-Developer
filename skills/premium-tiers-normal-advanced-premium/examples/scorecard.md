# Scorecard: 8 dimensions + 3 signature details

> Not the critique rubric. This is the tier build scorecard (8 dimensions, scale 1-5, ship at 4.0). The reviewer rubric is [docs/critique-rubric.md](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/docs/critique-rubric.md) (10 criteria, scale 0-4, JSON file checked by `tools/critique-score.mjs`). Do not feed this file to that tool.

Score on the 1440 x 900 screenshot, the 390 x 844 screenshot and a scroll recording. 1 = fails, 3 = fine, 5 = award level.
Ship at **4.0 average with no 1s**. Write one sentence of evidence per score; a score with no evidence does not count.

| Dimension | Score (1-5) | Evidence (what you saw, where) | Fix if under 4 |
|---|---|---|---|
| Taste | | | |
| Clarity (3-second test) | | | |
| Story | | | |
| Timing | | | |
| Composition | | | |
| Restraint | | | |
| Originality | | | |
| Craft | | | |
| **Average** | | | |

Three hand-made signature details (name them, and where they are visible):
1.
2.
3.

Red flags found by eye (bento, 3 cards, terminal window, dot grid, radial orb, coloured left stripe, checkmark bullets, "it's not X, it's Y", sparkle icons, animated arrows): none / list

Tier: NORMAL / ADVANCED / PREMIUM. `tier-check.mjs --tier ...` exit code:

---

## Worked example (a hypothetical NORMAL page, written the way reviews should be written)

"Fretwork" (fictional), a music-school page whose menu is the strings of a ukulele.

| Dimension | Score | Evidence | Fix |
|---|---|---|---|
| Taste | 4 | warm paper, pine ink, one ochre accent; serif display with a grotesk body | - |
| Clarity | 5 | at 390 the first screen reads "ukulele lessons" before the headline is finished | - |
| Story | 3 | strings menu, then teachers, then prices, but prices arrive before any lesson is shown | move a 20 s lesson clip before prices |
| Timing | 4 | string pluck 180 ms with a short decay; reveals 0.9 s settle | - |
| Composition | 4 | one focal point per screen; the teachers row is crowded at 360 | 2 teachers per row on phone |
| Restraint | 4 | one moving thing per screen | - |
| Originality | 5 | the strings are the navigation; no other music school has this | - |
| Craft | 3 | prices not tabular, footer links 40 px tall | tabular-nums; 44 px targets |
| Average | 4.0 | ships after the two craft fixes (no 1s) | |

Signature details: the fret markers double as section numbers; the plucked string keeps vibrating for 600 ms; the
price list uses tablature notation for the lesson counts.
