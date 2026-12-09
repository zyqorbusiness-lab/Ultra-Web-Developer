---
name: imagery-assets-licensing
description: Finding, licensing, crediting and treating real images, video, 3D, icons, fonts and animations for premium websites - the "unclear means skip" rule, the credit file format and on-page credit the repo's gate reads, photo direction and consistent grading in the site's palette, crops for desktop and portrait, knockouts that keep contact shadows, own renders instead of AI images, icon and Lottie rules, and what never goes on a page (AI mentions, brand logos, recognisable people without release). Scripts write and validate credit files and cut product knockouts.
when_to_use: "find images for the site", "is this free to use", "credit / attribution", "licence", "stock photo", "hero photo", "make the photos look consistent", "remove background", "icons", "Lottie animation", any time an outside asset is added to a page
license: MIT (text and code). The demo's photos are CC0 (credited in CREDITS.md).
version: 1.0.0
---

# Imagery, assets and licensing

> **Which skill when:** this one owns *what the page needs* and *how it is treated*: the rules, the credit file format and on-page credit, photo direction, grading, crops, knockouts, own renders, icons, video. [asset-sources-and-licence-check](../asset-sources-and-licence-check/) owns *where to get an asset*: the source table with each source's terms, the licence-to-gate table and the probe scripts.

Two of the studio's standing rules shape every asset decision:

- **Real, not decoration**: use real product photos and footage, not code-drawn visuals. In place of decorative graphics: real UI screenshots, the actual product workflow, before/after. No AI renders, no AI images.
- **Credit everything, free only**: before copying any code or asset, read the licence on the owner's page or repo. Paid, Pro or unclear means skip. Write the source name and licence in the project notes. If the licence is unclear, do not copy.

```
what does the story need to SHOW? (section 1) -> source by type (2) -> read the licence + its edges (3)
   -> write the credit file (4) -> direct and grade into the palette (5-6) -> crop for 1440 and 390 (7)
   -> compress (performance skill) -> visible credits page (4) -> pre-ship scan (11) -> video (13)
```

`scripts/credit.mjs` writes a credit file next to an asset (`new`) and validates every asset in a folder against the
same rules as the repo's gate (`check`). `scripts/knockout.py` removes a flat background from a product shot by a
border-connected flood fill, so same-coloured areas inside the object survive and the contact shadow stays.
`examples/index.html` shows the treatments on two real CC0 photos.

---

## 0. Desktop quality bar

1. **Source at the largest size available** (Poly Haven 8K, Unsplash full resolution, museum TIFFs), so the desktop
   hero holds at 2x on a 1440-1920 screen and survives a close-up crop.
2. **Grade once at full resolution**, then export the size set (performance skill §3).
3. **Desktop gets the wide composition**: landscape crops, full-bleed heroes, detail crops for close-up chapters.

### Phone parity

- **The same photographs**, re-cropped for portrait (subject placed for 9:16 or 4:5), never a different, cheaper photo.
- Same grade, same grain; `<picture>` serves the portrait crop (responsive skill §7).
- Icons and line art as SVG: identical on both.

---

## 1. Decide what the page must show

| The story needs | Use | Never |
|---|---|---|
| The product itself | client photos, a real scan or model rendered by us (threejs skill) | AI renders, code-drawn product shapes |
| How it is used | real photos of the action, a screen recording of the real UI | stock "people smiling at laptops" |
| The place | photos of the real place, or CC0 location photography that matches it | generic city skylines |
| Craft / material | macro photos, real textures (Poly Haven, Wikimedia) | gradients pretending to be material |
| Proof | real client logos and words with permission | invented logos, testimonials, metrics (copywriting skill) |
| Mood only | one strong photo, or nothing | blobs, orbs, particles, noise meshes |

For a fictional concept site, use real photographs of real things (CC0/CC-BY), with labels painted out and the
fictional brand added in the layout, never "fake product" renders.

---

## 2. Where assets come from

Sources, each one's terms and the licence-to-gate table live in
[asset-sources-and-licence-check](../asset-sources-and-licence-check/) (section 1 and 2), with `licence-probe.mjs` and
`commons-search.mjs`. This skill takes over once an asset is chosen. **Never**: paid or Pro items, "free for personal
use" assets on client work, images found through image search, assets from other agencies' sites, a GitHub repo with no
licence file (all rights reserved), AI generators.

---

## 3. The licence rules (with reasons)

| # | Rule | Why |
|---|---|---|
| IM-R1 | **Unclear, paid, Pro or missing licence = skip**; read it on the owner's page first (gate table: [asset-sources-and-licence-check](../asset-sources-and-licence-check/)) | aggregators mislabel |
| IM-R2 | For mixed libraries, **only the free part**, with attribution | the paid part is not licensed to you |
| IM-R3 | **Crop out or paint out logos, labels and trademarks** on photos and scans | free-photo licences do not cover trademarks |
| IM-R4 | **No recognisable people** in commercial contexts without a model release; prefer hands, backs, distance | licence edges; privacy |
| IM-R5 | CC BY / BY-SA: **visible attribution on the page that uses it** (author, title, source, licence) | the licence requires it; the gate checks it by author-name match |
| IM-R6 | **No AI images, no AI renders, no "AI" wording** anywhere (pages, alt text, credits) | house rule |
| IM-R7 | Every asset gets a **credit file** at the moment it is added | afterwards nobody remembers the source |

---

## 4. Credit files and the credits page

The repo's gate (`tools/credits-check.mjs`) requires `<asset>.credit.json` next to every asset (or one `credit.json`
for a folder holding one asset), with these keys, all non-empty:

```json
{
  "title": "Salt-crystals",
  "author": "Nate Steiner",
  "author_url": "https://www.flickr.com/photos/44124484443@N01/",
  "source_url": "https://commons.wikimedia.org/wiki/File:Salt-crystals.jpg",
  "licence": "CC0 1.0",
  "licence_url": "https://creativecommons.org/publicdomain/zero/1.0/",
  "attribution": "\"Salt-crystals\" by Nate Steiner, via Wikimedia Commons, CC0 1.0",
  "changes": "cropped, resized, converted to WebP",
  "downloaded": "2026-10-28"
}
```
Allowed licences, spelled exactly (the house rule): `CC0 1.0`, `CC BY 4.0`, `CC BY 3.0`, `CC BY 2.0`,
`SIL OFL 1.1`, `MIT`, `Apache 2.0`, `Public domain (NASA|Smithsonian|USDA|USFWS|NPS|author release)`. Unsplash and Pexels pass only
with `"verified": true` after the photo page was read. ITF FFL, Mixkit, CC BY-SA, CC BY 3.0 US and own-work
"All rights reserved" are "review" licences (fail unless `--allow-flagged`). `downloaded` is `YYYY-MM-DD`; `changes`
is specific ("cropped to the disc, colour-mask cut-out, 2048 px WebP", not "edited"). Your own renders are credited
too (author `Zyqor Studio`, licence `MIT`, attribution names any third-party photo visible in them).

```bash
node scripts/credit.mjs new img/salt.webp --title "Salt-crystals" --author "Nate Steiner" --author-url ... \
  --source https://commons.wikimedia.org/wiki/File:Salt-crystals.jpg --licence "CC0 1.0" --changes "cropped, WebP"
node scripts/credit.mjs check site/          # same rules as the repo gate; exits 1 on any missing/invalid credit
# (review licences fail the check too, unless --allow-flagged is passed - same as the gate)
```

Every site has a **visible credits section or page** listing each asset (title, author, source link, licence), plus
fonts and code libraries.

**CC BY needs visible text on the page that uses it** (the gate fails it if the author's name and "CC BY" or
"Creative Commons" are not text on that page). Use the TASL order, Title, Author, Source, Licence, plus changes:
`"Neapolitan pizza at Trappica" by Bex Walton (Wikimedia Commons), CC BY 2.0, cut out and recoloured.` Put it in a
small credits panel or footer on the same page, link the title to the source and the licence to its deed, never
`display:none` or 1 px text. A link to a page that carries the full credit is allowed (CC BY 4.0 §3(a)(2)).

---

## 5. Photo direction (what makes a photo premium)

- **One light logic** across all photos (soft window light, or hard sun, not both), matching the 3D and DOM light.
- **Restraint in subject**: one subject, negative space where the type will sit (plan it in the crop).
- **Texture and detail**: macro crops of material for close-up chapters (show the product's important features up close).
- **Colour fits the palette**: pick photos whose dominant hues are near the site's three colours, then grade (section 6).
- **No stock clichés**: handshakes, laptops on beaches, smiling call-centre staff, light bulbs, chess pieces.

---

## 6. Grading into the palette

Grade all photos the same way so they read as one shoot:

| Treatment | How | When |
|---|---|---|
| Unified grade | the same curve + saturation in an editor, or CSS `filter: saturate(.85) contrast(1.05) sepia(.08)` | always (subtle) |
| Duotone in the palette | grayscale, then map shadows to ink and highlights to canvas (`mix-blend-mode` or SVG `feColorMatrix`) | editorial sites, many mixed sources |
| Grain | the page's own grain layer over images (colour skill §7), 3-6% | when the site uses grain |
| Warm/cool split | warm highlights, cool shadows, matching the key/rim light | product and interiors |

```html
<svg width="0" height="0" aria-hidden="true"><filter id="duo"><feColorMatrix type="matrix"
  values=".33 .33 .33 0 0  .33 .33 .33 0 0  .33 .33 .33 0 0  0 0 0 1 0"/><feComponentTransfer>
  <feFuncR type="table" tableValues="0.09 0.95"/><feFuncG type="table" tableValues="0.20 0.93"/><feFuncB type="table" tableValues="0.18 0.88"/>
</feComponentTransfer></filter></svg>
<img src="photo.webp" style="filter:url(#duo)" alt="...">
```
The `tableValues` are the ink and canvas colours as 0-1 channels (here ink #17332E -> canvas #F2EDE0). Grade
destructively (in the file) for heroes so the browser does no work; CSS filters are fine for small images.

---

## 7. Crops for desktop and phone

- Desktop hero 16:9 or 21:9 (full-bleed) with the subject on a third and room for type.
- Phone hero 4:5 or 9:16 with the subject in the upper half and copy below (responsive skill §6).
- Set `object-position` per crop when one file serves both (`object-position: 62% 40%`), or export two files.
- Never crop through faces, hands or product edges; leave the object's full silhouette when it is the hero.

---

## 8. Knockouts (product on the page colour)

`scripts/knockout.py` (pure Pillow) removes a flat background connected to the image border while keeping
same-coloured areas inside the object (a cream product on a cream sweep) and the soft contact shadow, then softens
the edge with a 1.4 px blur. Approach from scroll-world's `knockout.py` (MIT), re-implemented here.

```bash
python3 scripts/knockout.py product.jpg product.png --tolerance 18 --keep-shadow
```
Use it on our own renders or CC0 photos shot on a plain sweep. Complex hair/fur/glass needs a manual mask.

---

## 9. Own renders instead of AI images

When no photo exists, **render the real model** (Poly Haven / client CAD) in three.js or Blender with the site's light
rig and save stills (credit the render as "render by Zyqor Studio", plus the model's author and generator). This is how posters, fallbacks and OG images are made.

---

## 10. Icons, Lottie and video

- **Icons**: Phosphor or Tabler (MIT) subset, or custom SVG; one stroke width (1.5 px at 24 px) site-wide; never
  Lucide, never emoji, no sparkles, arrows only as a static "opens in new tab" mark.
- **Lottie**: free LottieFiles items only, recoloured to the palette, played on click (micro-interactions), never looped.
- **Video**: client footage or Commons (section 13); re-encode (performance skill §4); remove audio unless it is the brand;
  credit like a photo.

---

## 11. Pre-ship checklist

- [ ] `node scripts/credit.mjs check site/` (or `node tools/credits-check.mjs`) passes.
- [ ] Every CC BY asset credited visibly on the page that uses it.
- [ ] Logos, labels, trademarks removed; no recognisable people without release.
- [ ] No AI images, no "AI" in copy, alt text or credits.
- [ ] One grade across all photos; portrait crops exist for full-bleed media.
- [ ] Icons from one MIT set or custom; no Lucide/emoji/sparkles.
- [ ] Alt text written for every meaningful image (accessibility skill); decorative images `alt=""`.
- [ ] Credits page lists photos, video, 3D, fonts and code libraries.

## 12. Files

`scripts/credit.mjs` (`new` writes `<asset>.credit.json`, `check <dir>` validates like the gate, exit 1 on failure), `scripts/knockout.py` (Pillow flood-fill knockout, keeps the contact shadow), `examples/index.html` (grade, duotone, grain, crops, credits block on two CC0 photos, self-tests).

## 13. Video from Wikimedia Commons

In this repo video comes from Commons with CC0, CC BY or public domain (US federal sources such as NASA and NPS are PD;
check the file page). Mixkit is a "review" licence in the gate; Pexels and Unsplash video need the same page check as
their photos.

1. Search with plain nouns plus `filetype:video` (the search is literal), then read `LicenseShortName` from the API
   (`prop=imageinfo&iiprop=url|size|extmetadata`). CC BY-SA is not on the allow-list: skip. Open the file page
   wikitext (`action=raw`) and check the review template (`{{VimeoReview}}`, `{{YouTube CC-BY}}`, `{{PD-USGov-NASA}}`).
2. Preview frames from the transcoded WebM (`ffmpeg -ss <t> -i <...480p.vp9.webm> -frames:v 1`) at several times and
   choose by light, sharpness and colour; a dashboard POV with hands in frame looks cheap.
3. Download the original once (named User-Agent, a few seconds between files; remote seeks get rate-limited), then cut a
   20-30 s excerpt locally.
4. Grade into the palette with one baked grade (`colorbalance`, `eq`), no CSS filter on top, and keep it light: heavy
   sepia plus saturate turned clouds brown. For black-and-white footage use a duotone LUT; for a wrong-colour subject use
   a hue-selective grade with a soft mask (ffmpeg `huesaturation colors=` posterised the background into bands).
5. Credit with exact excerpt times, crop and grade; name frames uniquely (`lw0001.webp`, not `f0001.webp`, which
   triggers false clashes in `credits-check`); delete replaced files and their CREDITS rows in the same commit.

## Sources

- scroll-world by cyw (MIT), https://github.com/oso95/scroll-world: `knockout.py` approach re-implemented.
- Creative Commons deeds, https://creativecommons.org/licenses/ ; Phosphor and Tabler (MIT); SIL OFL 1.1. Source terms live in asset-sources-and-licence-check.
- The credit gate: `tools/credits-check.mjs`.
