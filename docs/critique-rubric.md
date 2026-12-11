# Critique rubric

A scored review of a finished or half-finished page, written by someone who did not build it. Use it after the quality gate (`docs/quality-gate.md`) passes and before the owner sees screenshots. The gate checks that rules were followed. The critique checks that the result is good.

Rules for the reviewer:
1. Review from screenshots at 1440 and 390 plus the live page, not from the code. Before scoring, open every capture and check it is valid: it shows what its name claims, at the width its name claims, with no blank or broken render. An invalid capture is recaptured, never scored from, because a verdict derived from a broken capture launders the breakage into an approval.
2. Score each of the 10 criteria from 0 to 4 and write the evidence: what you saw, where (section name or selector), at which width. A score without evidence does not count.
3. Do not read automated check output before scoring. Score first, then compare, so the tools do not anchor your eye.
4. List fixes ranked by severity: 4 blocks launch, 3 fix before the owner sees it, 2 fix this round, 1 note. Each fix names one place and one change.
5. A page may not go to the owner with any criterion at 0 or 1, or with a severity 3 or 4 fix open (mark a fix `"done": true` only after you looked at the result).
6. A viewport or path nobody captured is unreviewed, not passed: name it in the scorecard and the page stays NOT READY. When fixes come back, score each one from the new captures as resolved, partial (moved, but the quality the fix named is still absent) or unresolved; the builder's narration of what was fixed is not evidence.

Scale: 0 broken, 1 weak, 2 acceptable, 3 good, 4 excellent (would hold next to the 10 studies in `docs/featured-site-coverage/awwwards-sotd/`).

| # | Criterion | Ask | Numbers and checkers live in |
|---|---|---|---|
| 1 | One idea | Can a stranger say what the page is about, in one sentence, after the first screen? | `skills/unique-idea-and-concept` |
| 2 | Words | Is every headline and button specific, true and in one language? | `skills/taste-skill` |
| 3 | Hierarchy | Is there one focal point per section and an obvious next step? | `skills/layout-grid-spacing` |
| 4 | Colour | One accent, readable text on every background, a palette that fits the idea? | `skills/colour-systems` |
| 5 | Type | One display and one body face, comfortable line length, no accidental sizes? | `skills/typography-premium` |
| 6 | Phone | Recomposed for 390, thumb reach, main action in the first screen? | `skills/responsive-phone-pc-parity` |
| 7 | Motion | Does each move explain something, and does the page work with motion off? | `skills/motion-and-scroll-storytelling` |
| 8 | States | Hover, focus, loading, empty, error and success all designed? | `skills/micro-interactions-and-cursor` |
| 9 | Trust | Real proof, real credits, working legal links, nothing invented? | `skills/imagery-assets-licensing` |
| 10 | Not generic | Does it avoid the defaults listed in the slop guide, with choices someone can defend? | `skills/anti-ui-slop` |

## Scorecard file
Save the review as JSON and check it with `node tools/critique-score.mjs <file.json>`: it recomputes the total, enforces the rules above and exits 1 when the page may not ship.

```json
{ "target": "showcase/humdinger", "widths": [1440, 390], "scores": { "1": { "score": 3, "evidence": "Hero says ... at 1440" } },
  "fixes": [ { "severity": 3, "where": "hero, 390", "change": "Move the CTA above the fold" } ] }
```
All ten scores are required. The total is out of 40; 32 or more with no 0 or 1 and no open severity 3 or 4 fix is the bar for "ready for the owner".

Worked examples: [critique-examples/humdinger.json](critique-examples/humdinger.json) is a live review scored twice, on 9 Dec 2026 from the no-WebGL path and on 11 Dec 2026 from the WebGL path, with what was not seen stated in the target line; [critique-examples/blocked-example.json](critique-examples/blocked-example.json) is the other side, a card that may not ship because one criterion sits below the bar and a severity-3 fix is open.

Credit: the idea of a scored review with ranked fixes follows the public Impeccable project (https://github.com/pbakaus/impeccable, Apache-2.0, read 9 Dec 2026): topic idea only, no text or code copied. The criteria, scale and script are our own. Rules 1 and 6 also take their topics from its finish reviewer (read 10 Dec 2026): validate captures before judging, name what went unreviewed, and score returned fixes as resolved, partial or unresolved rather than trusting narration. The wording is our own.
