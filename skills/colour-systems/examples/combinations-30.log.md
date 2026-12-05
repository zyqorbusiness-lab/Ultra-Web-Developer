# combinations-30 generation log

- Date: 2026-12-04
- Script: [../scripts/palette.mjs](../scripts/palette.mjs) (Node, no install)
- Method: one CLI run per palette,
  `node skills/colour-systems/scripts/palette.mjs --seed <hue> --mode <light|deep> --accent <complement|split|analogous>`.
  Seed hues spread across the wheel, avoiding the banned purple band 275-335
  (rule R5). Tokens and contrast numbers in
  [combinations-30.md](combinations-30.md) and
  [combinations-30.css](combinations-30.css) are copied verbatim from these runs.
- Result: **30 run, 30 VERDICT PASS, 0 FAIL, 0 retries.** No seed needed changing,
  so the no-exact-retry rule (gravitas-thinking agreement 4) was never triggered.
- Note: all light palettes share canvas `#F7EFE5` by script design (warm paper,
  rule R8). Accent hues converge for `#127A66` (palettes 2, 16); `#1575A0` (palettes 4, 5); `#AC5154` (palettes 10, 15); `#9BBEFE` (palettes 22, 27) because different seed + offset pairs land on the same accent hue; inks and canvases still differ.
- "Suits" notes in the main sheet are inference from the reference CSV's
  category / tags / what-to-learn text only. No reference site's colours were
  measured or copied for this sheet.

| # | Command | Exit | Verdict |
|---|---|---|---|
| 1 | `--seed 170 --mode light --accent complement` | 0 | VERDICT PASS |
| 2 | `--seed 25 --mode light --accent split` | 0 | VERDICT PASS |
| 3 | `--seed 40 --mode light --accent analogous` | 0 | VERDICT PASS |
| 4 | `--seed 55 --mode light --accent complement` | 0 | VERDICT PASS |
| 5 | `--seed 85 --mode light --accent split` | 0 | VERDICT PASS |
| 6 | `--seed 100 --mode light --accent analogous` | 0 | VERDICT PASS |
| 7 | `--seed 130 --mode light --accent complement` | 0 | VERDICT PASS |
| 8 | `--seed 145 --mode light --accent split` | 0 | VERDICT PASS |
| 9 | `--seed 185 --mode light --accent analogous` | 0 | VERDICT PASS |
| 10 | `--seed 200 --mode light --accent complement` | 0 | VERDICT PASS |
| 11 | `--seed 215 --mode light --accent split` | 0 | VERDICT PASS |
| 12 | `--seed 230 --mode light --accent analogous` | 0 | VERDICT PASS |
| 13 | `--seed 245 --mode light --accent complement` | 0 | VERDICT PASS |
| 14 | `--seed 260 --mode light --accent split` | 0 | VERDICT PASS |
| 15 | `--seed 345 --mode light --accent analogous` | 0 | VERDICT PASS |
| 16 | `--seed 355 --mode light --accent complement` | 0 | VERDICT PASS |
| 17 | `--seed 10 --mode light --accent split` | 0 | VERDICT PASS |
| 18 | `--seed 70 --mode light --accent analogous` | 0 | VERDICT PASS |
| 19 | `--seed 25 --mode deep --accent split` | 0 | VERDICT PASS |
| 20 | `--seed 40 --mode deep --accent complement` | 0 | VERDICT PASS |
| 21 | `--seed 90 --mode deep --accent analogous` | 0 | VERDICT PASS |
| 22 | `--seed 140 --mode deep --accent split` | 0 | VERDICT PASS |
| 23 | `--seed 170 --mode deep --accent complement` | 0 | VERDICT PASS |
| 24 | `--seed 200 --mode deep --accent analogous` | 0 | VERDICT PASS |
| 25 | `--seed 220 --mode deep --accent split` | 0 | VERDICT PASS |
| 26 | `--seed 240 --mode deep --accent complement` | 0 | VERDICT PASS |
| 27 | `--seed 260 --mode deep --accent analogous` | 0 | VERDICT PASS |
| 28 | `--seed 345 --mode deep --accent split` | 0 | VERDICT PASS |
| 29 | `--seed 15 --mode deep --accent complement` | 0 | VERDICT PASS |
| 30 | `--seed 110 --mode deep --accent analogous` | 0 | VERDICT PASS |

Reproduce any row with the command above from the repo root; add `--css` to
print the token block, or `--json` for machine output. To check a hand-tuned
variant: `node skills/colour-systems/scripts/palette.mjs --check "canvas,ink,accent"`.
