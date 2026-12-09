---
name: asset-sources-and-licence-check
description: Where to get real, free photos, textures, HDRIs and 3D models for premium sites (Wikimedia Commons, Poly Haven, ambientCG, Smithsonian Open Access, Sketchfab with licence filters, Openverse, Pexels and Unsplash), how to prove an asset's licence before it touches the repo, and what each licence means for the repo's credit gate. Each source row records when its terms were last read. Includes scripts/licence-probe.mjs, which reads the licence from Commons, Poly Haven and ambientCG's own APIs and prints a credit.json draft.
when_to_use: before downloading any photo, texture, HDRI, model, video or font; when a client sends "an image from Google"; when tools/credits-check.mjs fails; when filling the assets table of a site spec (build-spec-and-storyboard)
license: MIT (text and code). Licence facts are summarised from each source's own licence page, listed under Sources.
version: 2.0.0
---

# Asset sources and licence check

> **Ownership:** this skill owns *where to get an asset*: the source table with each source's terms, the licence-to-gate table and the probe scripts. [imagery-assets-licensing](../imagery-assets-licensing/) owns what the page needs and how assets are treated: rules, the `credit.json` format, on-page credit (CC BY text), grading, crops, knockouts, video.

Real photos and real models are what make a concept read as a real product. They are also the easiest way to get a
client a takedown letter. This skill is the short path: **find it on a source with a clear licence, prove the licence
on the asset's own page, write the credit file, show the credit where the licence asks for it.** Nothing goes into
`site/` or `skills/` without passing `node tools/credits-check.mjs`.

Two rules sit above everything here:

1. **No AI-generated images, ever** (not even as a placeholder). If no real photo exists, build the thing, use a CC0 model, or design around it with type and colour (section 8).
2. **Unclear means skip.** If you cannot point at the licence line on the asset's own page, you do not have a licence.

---

## 1. Where to look, by asset type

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
- A product that does not exist (every concept): build it in 3D and photograph the *context* from CC0 sources (section 8).

## 2. What each licence lets you do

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

## 3. How to verify a licence (5 minutes per asset, written down)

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
node skills/asset-sources-and-licence-check/scripts/licence-probe.mjs \
  "https://commons.wikimedia.org/wiki/File:Neapolitan_pizza_at_Trappica_(48701940197).jpg"
# -> prints a credit.json draft; stderr says: licence: CC BY 2.0 -> ON the allow-list, attribution required
node skills/asset-sources-and-licence-check/scripts/licence-probe.mjs https://polyhaven.com/a/studio_small_09 \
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

## 4. Common mistakes and the fix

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

## 5. Source by source: the fastest path

### Wikimedia Commons (photos of real things)

```bash
node skills/asset-sources-and-licence-check/scripts/commons-search.mjs "neapolitan pizza" --min 1600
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

### Poly Haven (HDRIs, textures, models; all CC0)

```bash
curl -s https://api.polyhaven.com/files/studio_small_09 | jq -r '.hdri["1k"].hdr.url'
# https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_09_1k.hdr   (1.6 MB)
curl -sLo ./studio_small_09_1k.hdr "$(curl -s https://api.polyhaven.com/files/studio_small_09 | jq -r '.hdri["1k"].hdr.url')"
node skills/asset-sources-and-licence-check/scripts/licence-probe.mjs https://polyhaven.com/a/studio_small_09 \
  --write ./studio_small_09_1k.hdr
```

- `api.polyhaven.com/info/<id>` gives the name, authors and type; `api.polyhaven.com/files/<id>` gives a download URL
  per resolution and format.
- Web sizes: HDRI 1k for lighting and soft reflections, 2k only when a polished surface reflects it in a close-up.
  Textures 1k (phone and most desktop), 2k for a surface that fills the screen.
- Credit the named author (the probe reads it from the API), even though CC0 does not ask for it.

### ambientCG (PBR textures; all CC0)

- Asset ids are stable (`Marble012`, `Wood066`, `Metal034`, `Paper002`, `Fabric026`); the page is
  `https://ambientcg.com/view?id=<id>`.
- Download the `1K-JPG` or `2K-JPG` zip, keep only the maps you use (colour, normal, roughness; skip displacement for
  the web), convert to WebP or KTX2.
- Re-tint into your palette instead of hunting for "the right colour" marble: one build converted Marble012 to luminance
  and tinted it warm (Lab a* +1.5, b* +7.5) so it would not read lavender next to tomato red.

### Smithsonian Open Access (museum objects, specimens)

- (API details: verify before use.) Search on si.edu/openaccess and filter to CC0, or use the API (`api.si.edu/openaccess/api/v1.0/search?q=...&api_key=KEY`,
  free key from api.data.gov).
- In the API record, use only items whose usage says CC0 (`content.descriptiveNonRepeating.metadata_usage.access`).
  Many items are shown but not CC0.
- Credit as `Public domain (Smithsonian)` only when the record says CC0 or public domain; otherwise skip.

### Sketchfab (specific 3D models)

1. Search with Downloadable on and a narrow query; open the model page.
2. Read the licence under the description. CC0 or CC BY 4.0: continue. CC BY-SA: only after review. Anything else: skip.
3. Check the triangle count and textures on the page: under ~100k triangles and 2k textures is a web-sized start.
4. Download glTF/GLB (a login may be required: verify before use), optimise ([`model-optimisation-phone`](../model-optimisation-phone/)), and
   write the credit by hand with the exact model URL; the probe prints the manual checklist for Sketchfab.
5. CC BY: the author's name and "CC BY 4.0" go on the page that shows the model (the gate checks it).

## 6. Workflow for one site

1. Spec assets table: `id | URL | use | licence | status` (candidate, verified, downloaded, credited), see [`build-spec-and-storyboard`](../build-spec-and-storyboard/).
2. Verify and probe before downloading; keep the original and probe output in `work/<project>/src/`.
3. Optimise into `site/...` ([`performance-desktop-max-and-mobile`](../performance-desktop-max-and-mobile/)).
4. Write the credit file and the visible CC BY line ([`imagery-assets-licensing`](../imagery-assets-licensing/) section 4).
5. `node tools/credits-check.mjs` must print `"fail": 0`; commit only then.

## 7. Checklist

- [ ] asset traced to its own page; licence read there; date written
- [ ] licence on the allow-list, spelled exactly; Unsplash/Pexels `"verified": true` only after the photo page was read
- [ ] no NC, ND, Standard/Editorial, "personal use", Google/Pinterest images, AI images
- [ ] `node tools/credits-check.mjs` -> `"fail": 0`; `CREDITS.md` rebuilt (`node tools/credits-build.mjs`)

## 8. When the right asset does not exist

Build it (three.js primitives, CC0 textures and HDRI) or use a CC0 model as a base; photograph context, not the product; or design around it with type. Never an AI image, a redraw of someone's product photo, or a screenshot of another brand's site. Worked example: [`build-spec-and-storyboard`](../build-spec-and-storyboard/).

## Files

`scripts/commons-search.mjs` (Commons search filtered to gate-passing licences and a minimum width; `--all` also shows review and failing licences), `scripts/licence-probe.mjs` (licence plus credit draft from Commons, Poly Haven and ambientCG APIs; manual checklist for other hosts; Node 22+, exit 0 / 2 / 1). The gate: `tools/credits-check.mjs`.

## Sources

Terms pages read 8 Dec 2026: polyhaven.com/license, ambientcg.com/license, kenney.nl/support, sketchfab.com/licenses, commons.wikimedia.org/wiki/Commons:Licensing, si.edu/openaccess, openverse.org/about, unsplash.com/license, pexels.com/license, nasa.gov/nasa-brand-center/images-and-media. Creative Commons deeds and TASL practice: creativecommons.org/licenses, wiki.creativecommons.org/wiki/Recommended_practices_for_attribution. APIs: api.polyhaven.com, ambientcg.com/api/v2/full_json, mediawiki.org/wiki/API:Imageinfo. The repo's gate: `tools/credits-check.mjs`.
