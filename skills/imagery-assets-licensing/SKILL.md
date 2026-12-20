---
name: imagery-assets-licensing
description: Finding, licensing, crediting and treating real images, video, 3D, icons, fonts and animations for premium websites - where to get real, free photos, textures, HDRIs and 3D models (Wikimedia Commons, Poly Haven, ambientCG, Smithsonian Open Access, Sketchfab with licence filters, Openverse, Pexels and Unsplash), how to prove an asset's licence before it touches the repo, and what each licence means for the repo's credit gate, each source row recording when its terms were last read - the "unclear means skip" rule, the credit file format and on-page credit the repo's gate reads, photo direction and consistent grading in the site's palette, crops for desktop and portrait, knockouts that keep contact shadows, own renders instead of AI images, icon and Lottie rules, and what never goes on a page (AI mentions, brand logos, recognisable people without release). Scripts write and validate credit files, cut product knockouts, search Commons, and read licences from Commons, Poly Haven and ambientCG APIs (licence-probe.mjs prints a credit.json draft).
when_to_use: "find images for the site", "is this free to use", "credit / attribution", "licence", "stock photo", "hero photo", "make the photos look consistent", "remove background", "icons", "Lottie animation", before downloading any photo, texture, HDRI, model, video or font, when a client sends "an image from Google", when tools/credits-check.mjs fails, when filling the assets table of a site spec, any time an outside asset is added to a page
license: MIT (text and code). The demo's photos are CC0 (credited in CREDITS.md).
version: 1.0.0
---

# Imagery, assets and licensing

> **Ownership:** this skill owns the whole asset path: *where to get an asset* (the source table with each source's terms, the licence-to-gate table and the probe scripts, merged from asset-sources-and-licence-check in A592, section 2) and *what the page needs* and *how it is treated* (the rules, the credit file format and on-page credit, photo direction, grading, crops, knockouts, own renders, icons, video).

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
`scripts/commons-search.mjs` searches Commons filtered to gate-passing licences; `scripts/licence-probe.mjs` reads the licence from Commons, Poly Haven and ambientCG APIs and drafts the credit file. `examples/index.html` shows the treatments on two real CC0 photos.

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

## 2. Where assets come from (merged from asset-sources-and-licence-check, A592)

Real photos and real models are what make a concept read as a real product. They are also the easiest way to get a
client a takedown letter. This skill is the short path: **find it on a source with a clear licence, prove the licence
on the asset's own page, write the credit file, show the credit where the licence asks for it.** Nothing goes into
`site/` or `skills/` without passing `node tools/credits-check.mjs`.

Two rules sit above everything here:

1. **No AI-generated images, ever** (not even as a placeholder). If no real photo exists, build the thing, use a CC0 model, or design around it with type and colour (see "When the right asset does not exist" below).
2. **Unclear means skip.** If you cannot point at the licence line on the asset's own page, you do not have a licence.

### Where to look, by asset type

Start with the narrowest, clearest licence: CC0 first, then CC BY, then platform licences that need a per-photo check.
"Checked" means the source's own terms page was read on 8 Dec 2026 (URL in the last column); rows marked **verify before
use** could not be confirmed that day, so read the page before relying on them.

| Need | Source | Terms (what the page said) | Checked 8 Dec 2026 |
|---|---|---|---|
| HDRI, PBR textures, models | [Poly Haven](https://polyhaven.com/) | all assets CC0, credit appreciated not required. Pick 1k/2k for web | yes: polyhaven.com/license |
| PBR textures | [ambientCG](https://ambientcg.com/list) | all assets CC0; ids like `Marble012`; take 1K or 2K JPG | yes: ambientcg.com/license |
| Simple 3D models | [Kenney](https://kenney.nl/assets) | game assets CC0 (needs a material pass to look premium) | yes: kenney.nl/support |
| Simple 3D models | [Quaternius](https://quaternius.com/) | CC0 as listed on each pack | **verify before use** |
| Specific 3D objects | [Sketchfab](https://sketchfab.com/search?features=downloadable&type=models) | per model. Site terms distinguish "Standard" and "Editorial" licences; Editorial bars commercial or promotional use. Only CC0 and CC BY pass the gate; CC BY-SA review; ND, NC, Standard, Editorial skip | terms page yes: sketchfab.com/licenses. The per-model CC filter and download login **verify before use** |
| Photos of real things | [Wikimedia Commons](https://commons.wikimedia.org/) | free content only, but each file page lists its own licence and any non-copyright restrictions (people, trademarks). Read the box per file | yes: commons.wikimedia.org/wiki/Commons:Licensing |
| Museum objects, specimens | [Smithsonian Open Access](https://www.si.edu/openaccess) | page says millions of items can be reused without asking; whether an item is CC0 is shown on the item | partly: si.edu/openaccess. Per-item CC0 mark and API key **verify before use** |
| Search across CC sources | [Openverse](https://openverse.org/) | it does not verify licences or attribution; always open the original page | yes: openverse.org/about |
| Mood and lifestyle photos | [Unsplash](https://unsplash.com/) | free commercial use, no permission or credit needed; not allowed: selling unmodified images, building a competing service. Terms do not cover trademarks or recognisable people; gate wants `"verified": true` | yes: unsplash.com/license. Unsplash+ paid tier not on that page: **verify before use** |
| Mood and lifestyle photos | [Pexels](https://www.pexels.com/) | free use, no credit required; not allowed: identifiable people in a bad light, unaltered resale, implying endorsement, use as a trade mark | yes: pexels.com/license |
| Space imagery | [NASA Image Library](https://images.nasa.gov/) | content generally not copyrighted in the US; insignia, logotype and identifiers are not public domain; third-party images are marked; NASA to be acknowledged. Record as `Public domain (NASA)` | yes: nasa.gov/nasa-brand-center/images-and-media |
| Fonts | [Google Fonts](https://fonts.google.com/) | mostly SIL OFL 1.1; check each family. Fontshare's ITF Free Font License is a review licence in the gate | **verify before use** |

Search tips:
- Commons: search in English and the object's home language, open a good hit's **category** page, add `filetype:bitmap`; under 1600 px wide is too small for a desktop hero.
- Sketchfab: Downloadable, then Licence; use a narrow query ("brass desk lamp"). The filter is a hint, the model page is the proof.
- Poly Haven and ambientCG ids are stable: put the id in the spec.
- A product that does not exist (every concept): build it in 3D and photograph the *context* from CC0 sources (see "When the right asset does not exist" below).

### What each licence lets you do

| Licence | Commercial client site | Must credit | Can modify | Repo gate |
|---|---|---|---|---|
| CC0 1.0 | yes | no (we credit anyway) | yes | PASS |
| CC BY 4.0 / 3.0 / 2.0 | yes | yes, visibly, with title, author, source, licence; say if you changed it | yes | PASS, plus visible-attribution check |
| CC BY-SA | yes, but your adapted asset must carry CC BY-SA too | yes | yes, under the same licence | REVIEW (fails unless `--allow-flagged`) |
| CC BY-ND | only unmodified; a crop or recolour can count as a modification | yes | no | FAIL |
| CC BY-NC | no: a client site and a studio portfolio are commercial | yes | yes | FAIL |
| Public domain (USDA, NASA, Smithsonian, USFWS, NPS, author release) | yes | no (we credit anyway) | yes | PASS when written exactly as the gate spells it |
| Unsplash / Pexels licence | yes, not as a bare resale or stock-competitor use | no (we credit anyway) | yes | PASS only with `"verified": true` |
| SIL OFL 1.1 (fonts) | yes | keep the licence with the font files | yes, rename if modified | PASS |
| "Free for personal use", "Royalty free" with no licence text, Pinterest, Google Images, Behance shots | no | n/a | n/a | FAIL: skip |

"Commercial" in plain words: if the page helps anyone make money (a client's site, the owner's portfolio), it is commercial. NC licences are out for all of it.

### How to verify a licence (5 minutes per asset, written down)

Do this **before** the download, and save what you saw.

1. **Open the asset's own page**, not a search result or a blog that embedded it. For Commons, the `File:` page; for
   Sketchfab, the model page; for Unsplash, the photo page.
2. **Read the licence where the asset lives.** Commons: the licence box under "Licensing". Sketchfab: the licence line
   under the description. Poly Haven and ambientCG: the site licence covers every asset (CC0).
3. **Check the author really is the author.** On Commons, "own work" by an uploader who also uploaded film stills or
   magazine scans is a red flag. A Flickr import shows the Flickr review template; that is good.
4. **Look for extra restrictions.** Commons templates for personality rights, trademarks, or freedom-of-panorama notes;
   Smithsonian items without the CC0 mark; Unsplash photos with a visible brand front and centre.
5. **Run the probe** where an API exists, so the credit file is copied, not typed:

```bash
node skills/imagery-assets-licensing/scripts/licence-probe.mjs \
  "https://commons.wikimedia.org/wiki/File:Neapolitan_pizza_at_Trappica_(48701940197).jpg"
# -> prints a credit.json draft; stderr says: licence: CC BY 2.0 -> ON the allow-list, attribution required
node skills/imagery-assets-licensing/scripts/licence-probe.mjs https://polyhaven.com/a/studio_small_09 \
  --write ./studio_small_09_1k.hdr
# -> writes studio_small_09_1k.hdr.credit.json (author Sergej Majboroda, CC0 1.0)
```

   Exit code 0 = on the allow-list, 2 = needs review or no API (Sketchfab, Unsplash, Pexels: it prints the manual
   checklist), 1 = error (no such file, network).
6. **Public domain on Commons** comes back as "Public domain (check which...)" on purpose: the gate only accepts the
   named kinds (`Public domain (USDA)`, `(NASA)`, `(Smithsonian)`, `(USFWS)`, `(NPS)`, `(author release)`). Read the template on the page
   (for example PD-USGov-USDA-ARS or PD-self) and write the matching words.
7. **Write the date** you checked into `downloaded`. Licences can change later; what counts is what the page said
   when you took it.

Tested 8 Dec 2026: the probe returned CC0 1.0 (author Sergej Majboroda, exit 0) for Poly Haven `studio_small_09`; `commons-search.mjs "neapolitan pizza" --min 1600` kept 26 of 40 hits. The Commons probe, ambientCG, and the exit-1 case were tested earlier and not re-run on 8 Dec.

### Common mistakes and the fix

| Mistake | What happens | Fix |
|---|---|---|
| Took a "free" image from Google Images or Pinterest | no licence at all; a client can get a takedown or an invoice | find the original source; if none, skip |
| Trusted Openverse/Sketchfab search filters | the filter was stale or the model was re-licensed | the asset's own page is the proof; screenshot the licence line |
| CC BY photo with the credit only in `credits.json` | gate FAIL: "CC BY attribution not visible" | add the visible TASL line on the page |
| Licence typed as `CC-BY 4.0` or `CC BY 4` | gate FAIL: not on the allow-list | copy the spelling from the probe output |
| A crop of a CC BY-ND photo | modification of a no-derivatives work | pick another photo |
| A Sketchfab model under "Standard" licence used in a public repo | paid licences rarely allow redistribution of the file | buy only for client sites where the file stays private, or use CC0/CC BY |
| Unsplash photo of a person used in an ad-like hero | personality rights can still apply | choose shots without recognisable faces, or get a release |
| A Commons "public domain" photo credited as just "Public domain" | gate FAIL | read the PD template and write `Public domain (author release)` etc. |
| A client sends a reference image (magazine, competitor site) | it is a style reference, not an asset | never ship it; `"licence": "Reference only"` lives in `credits.json` only |
| Placeholder needed | an AI image would ship | a flat colour block with the asset id written on it |

### Source by source: the fastest path

#### Wikimedia Commons (photos of real things)

```bash
node skills/imagery-assets-licensing/scripts/commons-search.mjs "neapolitan pizza" --min 1600
#  3024x3024  CC BY 2.0   Bex Walton from London, England   https://commons.wikimedia.org/wiki/File:Neapolitan_pizza_at_Trappica_(48701940197).jpg
#  2252x1756  Public domain  [PD: name the kind] Stevemconst61   https://commons.wikimedia.org/wiki/File:Neapolitan_pizza.jpg
#  ... 26 of 40 hits shown (min width 1600px, gate-passing licences only)
```

- The search reads Commons' own API (`generator=search` in the File namespace, `filetype:bitmap`) and keeps only files
  at least `--min` px wide whose licence passes the gate. `--all` also shows CC BY-SA ([REVIEW]) and failing licences.
- Pick 3-5 candidates, open each page, look at the photo at 100 %: focus, noise, white balance, whether the light
  direction matches your other assets. A sharp 2000 px photo beats a soft 6000 px one.
- Then `licence-probe.mjs <File: URL> --write <asset>` for the one you keep.
- Download the original from the "Original file" link (the probe prints it). Never save the page preview.

#### Poly Haven (HDRIs, textures, models; all CC0)

```bash
curl -s https://api.polyhaven.com/files/studio_small_09 | jq -r '.hdri["1k"].hdr.url'
# https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_09_1k.hdr   (1.6 MB)
curl -sLo ./studio_small_09_1k.hdr "$(curl -s https://api.polyhaven.com/files/studio_small_09 | jq -r '.hdri["1k"].hdr.url')"
node skills/imagery-assets-licensing/scripts/licence-probe.mjs https://polyhaven.com/a/studio_small_09 \
  --write ./studio_small_09_1k.hdr
```

- `api.polyhaven.com/info/<id>` gives the name, authors and type; `api.polyhaven.com/files/<id>` gives a download URL
  per resolution and format.
- Web sizes: HDRI 1k for lighting and soft reflections, 2k only when a polished surface reflects it in a close-up.
  Textures 1k (phone and most desktop), 2k for a surface that fills the screen.
- Credit the named author (the probe reads it from the API), even though CC0 does not ask for it.

#### ambientCG (PBR textures; all CC0)

- Asset ids are stable (`Marble012`, `Wood066`, `Metal034`, `Paper002`, `Fabric026`); the page is
  `https://ambientcg.com/view?id=<id>`.
- Download the `1K-JPG` or `2K-JPG` zip, keep only the maps you use (colour, normal, roughness; skip displacement for
  the web), convert to WebP or KTX2.
- Re-tint into your palette instead of hunting for "the right colour" marble: one build converted Marble012 to luminance
  and tinted it warm (Lab a* +1.5, b* +7.5) so it would not read lavender next to tomato red.

#### Smithsonian Open Access (museum objects, specimens)

- (API details: verify before use.) Search on si.edu/openaccess and filter to CC0, or use the API (`api.si.edu/openaccess/api/v1.0/search?q=...&api_key=KEY`,
  free key from api.data.gov).
- In the API record, use only items whose usage says CC0 (`content.descriptiveNonRepeating.metadata_usage.access`).
  Many items are shown but not CC0.
- Credit as `Public domain (Smithsonian)` only when the record says CC0 or public domain; otherwise skip.

#### Sketchfab (specific 3D models)

1. Search with Downloadable on and a narrow query; open the model page.
2. Read the licence under the description. CC0 or CC BY 4.0: continue. CC BY-SA: only after review. Anything else: skip.
3. Check the triangle count and textures on the page: under ~100k triangles and 2k textures is a web-sized start.
4. Download glTF/GLB (a login may be required: verify before use), optimise ([`model-optimisation-phone`](../model-optimisation-phone/)), and
   write the credit by hand with the exact model URL; the probe prints the manual checklist for Sketchfab.
5. CC BY: the author's name and "CC BY 4.0" go on the page that shows the model (the gate checks it).

### Workflow for one site

1. Spec assets table: `id | URL | use | licence | status` (candidate, verified, downloaded, credited), see [`build-spec-and-storyboard`](../build-spec-and-storyboard/).
2. Verify and probe before downloading; keep the original and probe output in `work/<project>/src/`.
3. Optimise into `site/...` ([`performance-desktop-max-and-mobile`](../performance-desktop-max-and-mobile/)).
4. Write the credit file and the visible CC BY line (section 4 below).
5. `node tools/credits-check.mjs` must print `"fail": 0`; commit only then.

### Checklist

- [ ] asset traced to its own page; licence read there; date written
- [ ] licence on the allow-list, spelled exactly; Unsplash/Pexels `"verified": true` only after the photo page was read
- [ ] no NC, ND, Standard/Editorial, "personal use", Google/Pinterest images, AI images
- [ ] `node tools/credits-check.mjs` -> `"fail": 0`; `CREDITS.md` rebuilt (`node tools/credits-build.mjs`)

### When the right asset does not exist

Build it (three.js primitives, CC0 textures and HDRI) or use a CC0 model as a base; photograph context, not the product; or design around it with type. Never an AI image, a redraw of someone's product photo, or a screenshot of another brand's site. Worked example: [`build-spec-and-storyboard`](../build-spec-and-storyboard/).

### Files (asset sources)

`scripts/commons-search.mjs` (Commons search filtered to gate-passing licences and a minimum width; `--all` also shows review and failing licences), `scripts/licence-probe.mjs` (licence plus credit draft from Commons, Poly Haven and ambientCG APIs; manual checklist for other hosts; Node 22+, exit 0 / 2 / 1). The gate: `tools/credits-check.mjs`.

### Sources (asset terms)

Terms pages read 8 Dec 2026: polyhaven.com/license, ambientcg.com/license, kenney.nl/support, sketchfab.com/licenses, commons.wikimedia.org/wiki/Commons:Licensing, si.edu/openaccess, openverse.org/about, unsplash.com/license, pexels.com/license, nasa.gov/nasa-brand-center/images-and-media. Creative Commons deeds and TASL practice: creativecommons.org/licenses, wiki.creativecommons.org/wiki/Recommended_practices_for_attribution. APIs: api.polyhaven.com, ambientcg.com/api/v2/full_json, mediawiki.org/wiki/API:Imageinfo. The repo's gate: `tools/credits-check.mjs`.

**Never**: paid or Pro items, "free for personal use" assets on client work, images found through image search, assets from other agencies' sites, a GitHub repo with no licence file (all rights reserved), AI generators.

---

## 3. The licence rules (with reasons)

| # | Rule | Why |
|---|---|---|
| IM-R1 | **Unclear, paid, Pro or missing licence = skip**; read it on the owner's page first (gate table: section 2 above) | aggregators mislabel |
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
- Creative Commons deeds, https://creativecommons.org/licenses/ ; Phosphor and Tabler (MIT); SIL OFL 1.1. Source terms live in section 2 above (merged A592).
- The credit gate: `tools/credits-check.mjs`.
