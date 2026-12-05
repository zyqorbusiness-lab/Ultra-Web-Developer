# 30 checked colour combinations (canvas / ink / accent)

Thirty ready-to-lock palettes for Beast Website Builder, every one generated and
checked by the colour-systems script on 2026-12-04. Each palette is exactly three
colours with fixed jobs (rules R1-R3 in [../SKILL.md](../SKILL.md)): **canvas
about 60%** (page background), **ink about 30%** (text, rules, deep surfaces),
**accent rare, 1-5% of any screen** (primary CTA, active state, focus ring,
`::selection`). Muted, surface, hairline and on-accent are derived tints of the
same three, never new hues.

How to use one: copy its block from [combinations-30.css](combinations-30.css)
into the site's single `:root`, set `data-palette` on `<html>` (or paste the
values into `:root` directly), then re-check after any hand-tuning:

```bash
node skills/colour-systems/scripts/palette.mjs --check "canvas,ink,accent"
```

Generator: [../scripts/palette.mjs](../scripts/palette.mjs). Full command log:
[combinations-30.log.md](combinations-30.log.md). Tier context (when a deep
canvas or a colour flood is worth it):
[../../premium-tiers-normal-advanced-premium/SKILL.md](../../premium-tiers-normal-advanced-premium/SKILL.md).
Lock the chosen palette in the pre-build map before code:
[../../build-spec-and-storyboard/PRE-BUILD-MAP.md](../../build-spec-and-storyboard/PRE-BUILD-MAP.md).

Two honest notes before the table:

- **All 18 light palettes share the script's warm-paper canvas `#F7EFE5`**
  (rule R8: no pure white). They differ by ink and accent, which is where a
  light site's character lives. If a project needs a different paper, hand-tune
  the canvas, then re-run `--check` (SKILL.md section 3, step 5).
- **The "Suits" column is inference, not measurement.** It maps each palette's
  feel to the reference-library families (Simple / Advanced / Premium 3D) and
  tag families (product, ecommerce, editorial, restaurant, SaaS, WebGL and so
  on) from the 552-site reference CSV's category, tags and what-to-learn text.
  No reference site's hex values were copied or claimed; these 30 palettes are
  generated, not sampled. A1 breakdown data, when it lands, can replace the
  inference with measured families.

Seed hues are spread across the wheel and avoid the banned purple band
(OKLCH 275-335, rule R5); the script also remaps any accent offset that would
land in that band. Modes: 18 light + 12 deep. Accent modes rotate through
complement (+180), split (+150) and analogous (+35).

## The 30 combinations

Contrast columns are verbatim from the script: ink on canvas (body text, goal
7:1, floor 4.5:1), muted on canvas (secondary text, floor 4.5:1), accent on
canvas (non-text / large text, floor 3:1), text on accent (button label, floor
4.5:1). Every palette printed **VERDICT PASS**; see the log for each command.

| # | Name (material / place) | Seed / mode / accent | Canvas 60% | Ink 30% | Accent rare | Muted / surface / on-accent | Contrast ink / muted / accent / label | Suits (inference) |
|---|---|---|---|---|---|---|---|---|
| 1 | Pine Workshop | 170 / light / complement | `#F7EFE5` | `#093F31` | `#A4517B` | `#496F62` / `#EFE9DF` / `#F7EFE5` | 10.43 / 4.94 / 4.56 / 4.56 | Simple product pages; furniture and craft ecommerce |
| 2 | Brick Kiln | 25 / light / split | `#F7EFE5` | `#502825` | `#127A66` | `#82645F` / `#F1E8DE` / `#F7EFE5` | 11.03 / 4.68 / 4.61 / 4.61 | Simple restaurant and food; maker portfolios |
| 3 | Walnut Counter | 40 / light / analogous | `#F7EFE5` | `#4F2A1D` | `#946304` | `#816559` / `#F1E8DE` / `#F7EFE5` | 10.96 / 4.68 / 4.56 / 4.56 | Simple and Advanced editorial; interiors and real estate |
| 4 | Cedar Boathouse | 55 / light / complement | `#F7EFE5` | `#4D2C15` | `#1575A0` | `#806653` / `#F1E8DE` / `#F7EFE5` | 10.93 / 4.67 / 4.51 / 4.51 | Advanced product storytelling; outdoor brands |
| 5 | Vineyard Press | 85 / light / split | `#F7EFE5` | `#43330A` | `#1575A0` | `#746645` / `#F1E8DD` / `#F7EFE5` | 10.74 / 4.94 / 4.51 / 4.51 | Simple food and drink; hospitality |
| 6 | Orchard Ledger | 100 / light / analogous | `#F7EFE5` | `#3D360B` | `#48782A` | `#6F6846` / `#F0E9DD` / `#F7EFE5` | 10.65 / 4.92 / 4.61 / 4.61 | Simple ecommerce; farm and food brands |
| 7 | Garden Atelier | 130 / light / complement | `#F7EFE5` | `#2B3B19` | `#A25281` | `#626C50` / `#F0E9DE` / `#F7EFE5` | 10.58 / 4.88 / 4.54 / 4.54 | Advanced portfolios; beauty and spa |
| 8 | Forest Study | 145 / light / split | `#F7EFE5` | `#203D21` | `#446AB1` | `#5A6D56` / `#EFE9DE` / `#F7EFE5` | 10.53 / 4.91 / 4.68 / 4.68 | Advanced editorial; education and SaaS docs |
| 9 | Harbour Glass | 185 / light / analogous | `#F7EFE5` | `#033F39` | `#0C7791` | `#456F67` / `#EEE9DF` / `#F7EFE5` | 10.39 / 4.95 / 4.54 / 4.54 | Advanced SaaS and tech; product configurators |
| 10 | Boathouse Ledger | 200 / light / complement | `#F7EFE5` | `#063D40` | `#AC5154` | `#4E7272` / `#EFE9DF` / `#F7EFE5` | 10.54 / 4.64 / 4.54 / 4.54 | Simple and Advanced maritime; travel |
| 11 | Lighthouse Desk | 215 / light / split | `#F7EFE5` | `#043C47` | `#AA5068` | `#4D7276` / `#EEE9DF` / `#F7EFE5` | 10.58 / 4.63 / 4.54 / 4.54 | Advanced portfolios; agencies |
| 12 | Chart Room | 230 / light / analogous | `#F7EFE5` | `#093B4E` | `#4C6BB4` | `#50717B` / `#EFE9E0` / `#F7EFE5` | 10.55 / 4.62 / 4.53 / 4.53 | Advanced SaaS; data products |
| 13 | Brass Observatory | 245 / light / complement | `#F7EFE5` | `#173852` | `#9D5D04` | `#53697A` / `#EFE9E0` / `#F7EFE5` | 10.69 / 5.02 / 4.61 / 4.61 | Advanced and Premium 3D product pages on a light stage |
| 14 | Copper Foundry | 260 / light / split | `#F7EFE5` | `#233554` | `#A55725` | `#5C677B` / `#F0E8E0` / `#F7EFE5` | 10.79 / 5.01 / 4.62 / 4.62 | Advanced industrial; automotive |
| 15 | Cellar Table | 345 / light / analogous | `#F7EFE5` | `#4B283C` | `#AC5154` | `#7F646F` / `#F1E8DF` / `#F7EFE5` | 11.05 / 4.66 / 4.54 / 4.54 | Simple restaurant; wine and food |
| 16 | Bakery Counter | 355 / light / complement | `#F7EFE5` | `#4D2837` | `#127A66` | `#80646B` / `#F1E8DF` / `#F7EFE5` | 11.01 / 4.66 / 4.61 / 4.61 | Simple food retail; local business |
| 17 | Market Hall | 10 / light / split | `#F7EFE5` | `#4F272E` | `#117C52` | `#816365` / `#F1E8DF` / `#F7EFE5` | 11.09 / 4.72 / 4.58 / 4.58 | Simple ecommerce; marketplaces |
| 18 | Granary Ledger | 70 / light / analogous | `#F7EFE5` | `#492F0E` | `#756E12` | `#7D694E` / `#F1E8DD` / `#F7EFE5` | 10.87 / 4.61 / 4.61 / 4.61 | Simple agriculture and food; heritage brands |
| 19 | Cellar Vault | 25 / deep / split | `#462220` | `#FAEBE6` | `#6CD4BA` | `#A9918D` / `#4F2D2B` / `#462220` | 11.98 / 4.72 / 7.79 / 7.79 | Premium 3D night scenes; bars and music |
| 20 | Kiln Night | 40 / deep / complement | `#452318` | `#F9EBE4` | `#66CEEC` | `#A89188` / `#4E2E24` / `#452318` | 11.97 / 4.69 / 7.70 / 7.70 | Premium 3D craft and industrial showcases |
| 21 | Vineyard Night | 90 / deep / analogous | `#382C07` | `#F1EFE2` | `#AECA7E` | `#9E977F` / `#423713` / `#382C07` | 11.87 / 4.69 / 7.54 / 7.54 | Advanced and Premium hospitality; events |
| 22 | Forest Night | 140 / deep / split | `#1E3419` | `#E6F2E8` | `#9BBEFE` | `#8C9C8B` / `#293E25` / `#1E3419` | 11.68 / 4.64 / 7.17 / 7.17 | Premium 3D nature and architecture walks |
| 23 | Greenhouse Night | 170 / deep / complement | `#06372A` | `#E2F3EF` | `#F1A2C7` | `#86A49C` / `#124135` / `#06372A` | 11.53 / 4.92 / 6.76 / 6.76 | Premium 3D product stages; beauty |
| 24 | Harbour Night | 200 / deep / analogous | `#043537` | `#E2F2F5` | `#76C9F8` | `#85A3A5` / `#113F41` / `#043537` | 11.63 / 4.96 / 7.31 / 7.31 | Advanced and Premium tech; WebGL showcases |
| 25 | Deep Harbour | 220 / deep / split | `#043440` | `#E3F1F8` | `#F9A1AE` | `#85A2AB` / `#113E4A` / `#043440` | 11.59 / 4.94 / 6.84 / 6.84 | Premium 3D cinematic scroll; studios |
| 26 | Observatory Night | 240 / deep / complement | `#0F3146` | `#E6F0FA` | `#F0AE77` | `#859AA9` / `#1B3B4F` / `#0F3146` | 11.76 / 4.65 / 7.12 / 7.12 | Premium 3D science and tech flagships |
| 27 | Night Archive | 260 / deep / analogous | `#1D2E49` | `#EAEEFB` | `#9BBEFE` | `#8E98AB` / `#283852` / `#1D2E49` | 11.77 / 4.70 / 7.27 / 7.27 | Advanced editorial and portfolios, dark |
| 28 | Wine Cellar | 345 / deep / split | `#412234` | `#F9EAEF` | `#A0CD88` | `#A6909B` / `#4A2D3E` / `#412234` | 12.00 / 4.71 / 7.71 / 7.71 | Advanced and Premium dining; events |
| 29 | Furnace Room | 15 / deep / complement | `#452125` | `#FBEAE8` | `#5ED3D3` | `#A99090` / `#4E2C30` / `#452125` | 12.05 / 4.73 / 7.84 / 7.84 | Premium 3D industrial; automotive |
| 30 | Orchard Night | 110 / deep / analogous | `#30300B` | `#EDF0E3` | `#92D094` | `#989A82` / `#3A3A17` / `#30300B` | 11.70 / 4.69 / 7.51 / 7.51 | Advanced seasonal campaigns; food brands |

Hairline tokens (ink at about 9% alpha on light, 12% on deep) are in the CSS
file with each palette.

## Picking by reference family (inference)

- **Simple family (one strong page, product / ecommerce / editorial / local
  business):** start light. Bakery Counter, Market Hall, Orchard Ledger and
  Granary Ledger for food and retail; Walnut Counter and Pine Workshop for
  crafted goods; Chart Room and Harbour Glass for SaaS.
- **Advanced family (scroll-driven scenes, configurators, portfolios):** light
  or deep by product. Brass Observatory and Copper Foundry keep a light stage
  for a lit object; Night Archive and Harbour Night suit dark editorial and
  WebGL showcases.
- **Premium 3D family (cinematic scroll, real models, night stages):** deep
  canvases let the model's own light glow (SKILL.md section 6). Deep Harbour,
  Observatory Night, Cellar Vault and Greenhouse Night are the flagship
  starting points; keep the poster and reduced-motion states on the same
  palette (phone parity, SKILL.md section 0).

These are starting points, not assignments. The seed for a real project still
comes from the client's brand colour or the hero material first (SKILL.md
section 2.2); use this sheet to see what a checked palette looks like at each
part of the wheel, and to sanity-check a hand-tuned one.

## Evidence (verbatim script output, 2 of 30)

Light example, palette 1 (Pine Workshop):

```
palette  canvas #F7EFE5  ink #093F31  accent #A4517B  (light)
derived  muted #496F62  surface #EFE9DF  hairline #093F3117  on-accent #F7EFE5
PASS   10.43:1  goal 7 floor 4.5  ink on canvas (body text)
PASS    4.94:1  goal 4.5 floor 4.5  muted on canvas (secondary text)
PASS    4.56:1  goal 3 floor 3  accent on canvas (non-text / large text)
PASS    4.56:1  goal 4.5 floor 4.5  text on accent (button label)
VERDICT PASS
```

Deep example, palette 19 (Cellar Vault):

```
palette  canvas #462220  ink #FAEBE6  accent #6CD4BA  (deep)
derived  muted #A9918D  surface #4F2D2B  hairline #FAEBE61F  on-accent #462220
PASS   11.98:1  goal 7 floor 4.5  ink on canvas (body text)
PASS    4.72:1  goal 4.5 floor 4.5  muted on canvas (secondary text)
PASS    7.79:1  goal 3 floor 3  accent on canvas (non-text / large text)
PASS    7.79:1  goal 4.5 floor 4.5  text on accent (button label)
VERDICT PASS
```

All 30 commands, exit codes and verdicts: [combinations-30.log.md](combinations-30.log.md).
