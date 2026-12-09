# Seven checked colour combinations

Cut from thirty on 8 Dec 2026: three hue families (red-brown, green, blue) across light and deep canvases, one olive deep for variety. Each is three colours with fixed jobs (rules R1-R3 in [../SKILL.md](../SKILL.md)). Every one prints VERDICT PASS from `scripts/palette.mjs`, which checks the WCAG 2.2 1.4.3 pairs: ink on canvas, muted on canvas, accent on canvas and label on accent, all at 4.5:1 or better. For phones that means small text in any of these four pairs is safe in daylight at the 4.5:1 floor; it is not a device test.

How to use: copy a block from [combinations.css](combinations.css) into `:root` (or set `data-palette` on `<html>`), then re-check after any hand-tuning:

```bash
node skills/colour-systems/scripts/palette.mjs --check "canvas,ink,accent"
```

Paper (SKILL.md R8): the three light palettes use three different papers (green-tinted `#EEF1E7`, neutral warm `#F5F1EA`, cool `#ECF0F3`), each hand-set and re-checked with `--check`; the script's own default paper `#F7EFE5` is not used here because it is the cream default. The deep palettes carry their own coloured canvas.

| # | Name | Mode, feel | Canvas | Ink | Accent | Contrast ink / muted / accent / label | Suits |
|---|---|---|---|---|---|---|---|
| 1 | Pine Workshop | light, green-tinted paper, green ink, rose accent | `#EEF1E7` | `#093F31` | `#A4517B` | 10.40 / 4.94 / 4.55 / 4.55 | Crafted goods, ecommerce |
| 2 | Walnut Counter | light, neutral warm paper, brown ink, ochre accent | `#F5F1EA` | `#4F2A1D` | `#946304` | 11.09 / 4.68 / 4.61 / 4.61 | Editorial, interiors, real estate |
| 3 | Brass Observatory | light, cool paper, navy ink, brass accent | `#ECF0F3` | `#173852` | `#9D5D04` | 10.63 / 4.94 / 4.58 / 4.58 | Product pages on a light stage |
| 4 | Cellar Vault | deep, oxblood canvas, mint accent | `#462220` | `#FAEBE6` | `#6CD4BA` | 11.98 / 4.72 / 7.79 / 7.79 | Bars, music, night scenes |
| 5 | Greenhouse Night | deep, pine canvas, pink accent | `#06372A` | `#E2F3EF` | `#F1A2C7` | 11.53 / 4.92 / 6.76 / 6.76 | Product stages, beauty |
| 6 | Deep Harbour | deep, ink-blue canvas, coral accent | `#043440` | `#E3F1F8` | `#F9A1AE` | 11.59 / 4.94 / 6.84 / 6.84 | Studios, cinematic scroll |
| 7 | Vineyard Night | deep, olive canvas, sage accent | `#382C07` | `#F1EFE2` | `#AECA7E` | 11.87 / 4.69 / 7.54 / 7.54 | Hospitality, events |
