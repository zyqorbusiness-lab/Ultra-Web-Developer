---
name: artcraft-tools
description: The ArtCraft suite — free, open-source (Rust) desktop apps that mirror the Adobe/Office stack — what each app does, the concrete job it does in a Zyqor web-design + motion-graphics workflow, which paid app it resembles, how mature it is (date-stamped), and the real procedure for using it (install, open, export, hand off to the next tool). EffectCraft (the After Effects alternative) is the one with a headless CLI we script today.
when_to_use: "free Adobe alternative", "free After Effects / Premiere / Photoshop", "ArtCraft", choosing tools for a no-subscription studio setup, deciding whether a Craft app is ready for a client deadline
license: MIT (text)
version: 2.1.0
---

# ArtCraft tools (free Adobe alternatives)

Sujon sent this list on Nov 3 2026 as his free replacement for the Adobe
apps, with his own warning: **"maturity differs, don't treat them as
fully ready Adobe replacements."** That warning still holds. The suite
is free, open source (Apache-2.0 / MIT per app), runs offline with no
account or telemetry, and copies the menus, shortcuts and file formats
of the paid tools — but the project itself labels most apps "in
development" or "early alpha", and independent roadmaps put the most
advanced ones at roughly 45–56% "ready for real work" (Oct 2026).
Treat every Craft app as **a bounded trial next to your current
software**, never as a drop-in replacement on a client deadline.

Site: https://getartcraft.com/ · Source: https://github.com/storytold
(each app is its own repo) · Platforms: macOS, Windows, Linux (most
also have a web build). Install all of them with the **ArtCraft
Launcher**, or each app standalone from its page. Download only from
getartcraft.com or the official GitHub org — unofficial "review" sites
host no files and must never be a download source.

> **Date-stamp rule:** maturity labels and versions below were checked
> **2026-12-05** against each app's official page and Oct–Dec 2026
> independent reviews. These apps change weekly. Before relying on any
> row for paid work, re-check the app's own page and update the
> "checked" date in this table. A stale maturity claim is how an alpha
> tool ends up on a deadline.

## The suite at a glance

The lineup grew from 7 apps at launch (early Oct 2026) to 15 by Nov 3
2026, and independent Dec 2026 reviews count 17 (adding AniCraft and
one more). The 15 below are the set Sujon adopted; AniCraft (2D vector
animation, early alpha) and MaterialCraft (procedural materials,
verified on the official site 2026-12-06) are listed at the end for
completeness. The
official site does not claim any app "replaces" a specific Adobe or
Microsoft product — the "resembles" column is our comparison based on
features and file formats.

| app | what it does | the job it does for Zyqor | resembles | maturity (checked 2026-12-05) |
|---|---|---|---|---|
| [PhotoCraft](https://getartcraft.com/apps/photocraft) | Image editor: layers, masks, adjustment layers, layer styles, type, vectors, brushes; opens/saves layered PSD/PSB; GPU rendering | Cut-outs, thumbnails and cover frames for reels; clean up product photos before they go on a site | Photoshop | Early alpha (v0.7.0, Oct 2026; ~45% "ready for real work" per its roadmap) |
| [VectorCraft](https://getartcraft.com/apps/vectorcraft) | Vector illustration (pen, panels, shortcuts); MCP server so an AI agent can draw | Logos, icons, stickers, SVG shapes that feed motion graphics and site UI | Illustrator | In development (v0.9.0, Oct 2026) |
| [FilmCraft](https://getartcraft.com/apps/filmcraft) | Video editor: source/program monitors, real timeline, every trim mode, J/K/L, its own codecs | Hands-on assembly: cutting talking heads, building a final timeline by hand | Premiere Pro | In development (v0.6.0, Oct 2026; ~56% "ready for real work") |
| [LightCraft](https://getartcraft.com/apps/lightcraft) | Photo library + non-destructive raw developer (32-bit float pipeline) | Grade the real photos used in sites/reels before export | Lightroom | In development (v0.6.0, Oct 2026) |
| [PdfCraft](https://getartcraft.com/apps/pdfcraft) | PDF workbench: read, organise, combine, split, secure | Client proposals, guides and handover PDFs (see [kit-packaging-and-handoff](../kit-packaging-and-handoff/)) | Acrobat | Early alpha (v0.6.0, Oct 2026) |
| [EffectCraft](https://getartcraft.com/apps/effectcraft) | Motion graphics & VFX compositor: comps, layers, keyframes, graph editor, 259+ effects, expressions, 3D cameras/lights, render queue, **headless CLI + JSX scripting + MCP** | **Our compositor (scripted today):** glow, transitions, RGB split, light leaks, captions over Blender renders | After Effects | In development ("young, already usable"; v0.8.0, Oct 2026) |
| [DesignCraft](https://getartcraft.com/apps/designcraft) | Page layout & publishing: spreads, parent pages, threaded stories, styles | Printed/PDF layouts, brochures, one-page client guides | InDesign | In development |
| [FigCraft](https://getartcraft.com/apps/figcraft) | Interface design: frames, auto layout, components/variants, prototypes, live sessions | Design website/app UI before code; storyboard stills for client approval | Figma / Adobe XD | Early alpha |
| [WordCraft](https://getartcraft.com/apps/wordcraft) | Word processor (ribbon, styles, track changes, .docx) | Scripts, briefs, contracts and scope documents | Word (Microsoft) | In development (v0.5.0, Oct 2026) |
| [SoundCraft](https://getartcraft.com/apps/soundcraft) | DAW: Edit + Mix windows, multitrack audio and MIDI, inserts/sends, AudioSuite | Voice cleanup, sfx layering, music edits for reels | Audition / Pro Tools | In development |
| [DeckCraft](https://getartcraft.com/apps/deckcraft) | Presentations: masters, themes, shapes, transitions, presenter view | Pitch decks for clients | PowerPoint / Keynote | In development |
| [CADCraft](https://getartcraft.com/apps/cadcraft) | CAD & drafting: command line, snaps, layers, dimensions, hatches, blocks; built for people and AI agents | Floor plans / technical drawings (rarely needed) | AutoCAD | In development |
| [GridCraft](https://getartcraft.com/apps/gridcraft) | Spreadsheets: 500+ functions, dynamic arrays, PivotTables, charts, .xlsx | Lead lists, budgets, content calendars | Excel | In development |
| [TextureCraft](https://getartcraft.com/apps/texturecraft) | 3D texture painting: PBR layers, masks, baked maps, smart materials, export for any engine | Custom PBR materials for Blender/three.js models | Substance Painter | In development |
| [Craft Anything](https://getartcraft.com/apps/craft-anything) | Study websites/apps/games/files with evidence-backed tools, then build your own with a coding agent | Teardowns of award sites before building (pairs with [award-site-teardown-method](../award-site-teardown-method/)) | (no Adobe equivalent) | Early alpha |
| [MaterialCraft](https://getartcraft.com/apps/materialcraft) | Procedural tileable PBR materials: node graph (noises, patterns, filters), live 2D + on-model 3D preview, export maps for any engine | Tileable materials/textures for Blender and three.js scenes without painting by hand | Substance Designer | In development (checked 2026-12-06 on its official page) |
| AniCraft | 2D vector animation | Animated icons/stickers if a project needs them | Animate | Early alpha (counted in Dec 2026 reviews; not in Sujon's Nov 3 set) |

Also from ArtCraft: **ArtCraft Studio** (https://app.getartcraft.com) —
a generative image/video studio (scene composing, image-to-3D, posing,
background removal) that uses AI models; separate from the Crafting
Apps. Its app is free; credit plans exist for generation. Treat any
generated asset like any other third-party asset: it needs a credit
file and a licence check before it ships
([imagery-assets-licensing](../imagery-assets-licensing/)).

## Install (once, then per-app as needed)

1. Download the **ArtCraft Launcher** from https://getartcraft.com/
   (or a single app's standalone installer from its page: Windows
   .msi/portable .zip, macOS .dmg, Linux AppImage/.deb/.rpm/tarball).
2. Install through the Launcher so every app stays updated together.
   Each app also runs standalone if the Launcher is unavailable.
3. Verify before first real use: open the app, create a throwaway
   document, save, close, reopen. For EffectCraft also verify the CLI:
   `effectcraft-cli exec effect.list --json` should list the effect
   names (see [effectcraft-compositing](../effectcraft-compositing/) §2).
4. Record the installed version + date in the project notes. When a
   job depends on an app, the version is part of the evidence.

## How we use them (procedures)

### EffectCraft — in the pipeline today (scripted)

Blender renders the 3D; an EffectCraft JSX script builds the comp and
renders it headless. Full recipes, layer stack and measured gotchas
live in [effectcraft-compositing](../effectcraft-compositing/) — this
is the short procedure:

```bash
effectcraft-cli script comp.jsx                                   # build comp from script (saves .ecproj)
effectcraft-cli render-frame --project p.ecproj --comp Hero --time 4.6 --out check.png   # eyeball one frame first
effectcraft-cli render --project p.ecproj --comp Hero --out silent.mp4 --format h264 --bitrate 24000 --progress
```

1. Render one frame and **look at it** before the full render (a
   1080×1920 frame with 5 effect layers ≈ 1.5–2.7 s on CPU).
2. Open the same `.ecproj` in the GUI to tweak by hand; re-render
   headless so the shipped file always comes from the script.
3. EffectCraft cannot open `.aep` files — After Effects projects must
   be rebuilt as JSX, not converted.
4. Glow off by default, one focal layer max, never on an adjustment
   layer (qc rule F2 in [effectcraft-compositing](../effectcraft-compositing/)).

### PhotoCraft — cut-outs and cover frames

1. Open the photo (PSD/PSB round-trip is supported; keep the original
   untouched and work on a copy).
2. Cut out / clean up on layers with masks (non-destructive); export
   the web/reel frame as PNG/WebP at final size — never ship the
   layered file to a website.
3. Early alpha: **save often, export early, keep the source photo.**
   If a tool misbehaves, the export already on disk is your fallback.

### VectorCraft — logos, icons, SVG shapes

1. Draw with pen/panels; keep paths clean (no stray points — they
   show up as animation glitches later).
2. Export SVG for web/motion use; check the SVG opens in a browser
   and scales without stroke surprises.
3. Its MCP server lets an agent draw — verify any agent-drawn shape
   visually before it ships; agent output is a draft, not a logo.

### TextureCraft / MaterialCraft — PBR surfaces for 3D

1. TextureCraft: paint PBR layers/masks on the model; bake the maps
   the target engine needs. MaterialCraft: build tileable materials
   procedurally in its node graph (noises, patterns, filters), watch
   them live in 2D and on a 3D model. Use TextureCraft when the
   surface must follow the model's shape; MaterialCraft when the
   surface repeats (walls, floors, fabric, terrain).
2. Export maps into the materials described in
   [motion-graphics-blender](../motion-graphics-blender/) and
   [threejs-3d-premium](../threejs-3d-premium/); test the model in the
   real scene at phone size, not only in the painter's viewport.
3. Keep the layered source + exported maps together with a credit
   file if any base texture came from outside.

### FigCraft — UI before code

1. Frames + auto layout + components/variants for the screens;
   prototype the primary flow (one CTA per screen).
2. Export storyboard stills for client approval (the review gate in
   [build-spec-and-storyboard](../build-spec-and-storyboard/)) — the
   client approves pictures before code exists.
3. Early alpha: keep a PNG export of every approved screen; the
   approval record must survive the tool.

### FilmCraft / SoundCraft — hands-on editing

Good for manual timeline work on a PC (assembly, talking-head cuts,
voice cleanup, sfx layering). Our automated pipeline uses ffmpeg +
scripts for the same jobs (cut, mix, loudness) because they are
scriptable and repeatable today. Rule: if a step must run unattended
or identically twice, script it with ffmpeg; if a human is judging
timing by eye/ear, FilmCraft/SoundCraft are fine — then export and
verify loudness/levels with the scripted check anyway.

### LightCraft / PdfCraft / DesignCraft / WordCraft / DeckCraft / GridCraft / CADCraft

- **LightCraft:** import raws → grade non-destructively → export
  web-ready JPEG/WebP copies; originals stay untouched.
- **PdfCraft:** combine/split/secure client PDFs; verify page count
  and that fonts embedded before sending (see
  [kit-packaging-and-handoff](../kit-packaging-and-handoff/) PDF checks).
- **DesignCraft:** spreads/parent pages for brochures and one-page
  guides; export print PDF + a screen PDF.
- **WordCraft:** briefs/contracts in .docx when the client needs an
  editable document; the repo copy stays Markdown.
- **DeckCraft:** client pitch decks from masters/themes; export PDF
  for sending (never send only the native file).
- **GridCraft:** lead lists/budgets/calendars in .xlsx; keep the
  source of truth exportable to CSV.
- **CADCraft:** floor plans/technical drawings when a brief truly
  needs them; export PDF/DXF for the client.

### Craft Anything — study before building

Use it to study a reference site/app with evidence, then hand the
findings to [award-site-teardown-method](../award-site-teardown-method/)
and [thinkui-references](../thinkui-references/) logging. Early alpha:
its output is a lead, not proof — verify award claims and live URLs
through the normal research skills.

## Maturity rules (how not to get burned)

1. **Early alpha** (PhotoCraft, PdfCraft, FigCraft, Craft Anything,
   AniCraft): can lose work. Save often, export at every milestone,
   keep source files outside the app's own format.
2. **In development** (the rest): usable for real projects, but expect
   missing features vs Adobe. Check the one feature your job needs
   *before* promising it to a client.
3. **Deadline rule:** no Craft app is the only path to a client
   deliverable. Every job keeps a scripted or mature fallback
   (ffmpeg for edit/mix, Blender for 3D, browser-verified SVG/PNG
   exports) until the app has survived that exact job once.
4. **Round-trip rule:** prefer formats the rest of the world opens
   (PSD/PSB, SVG, PNG/WebP, .docx, .xlsx, PDF, MP4). A file only one
   alpha app can open is a hostage.
5. **Update rule:** re-check maturity labels before each client job
   and bump the checked date in the table above. Stale labels caused
   the original 5.0 rating; dated rows fix it.

## Common mistakes

| Mistake | What it causes | Fix |
|---|---|---|
| Treating "in development" as "Adobe-ready" | Missing feature discovered mid-deadline | Check the needed feature first; keep a fallback (rule 3) |
| Downloading from an unofficial review site | Wrong/old builds, no checksums | Only getartcraft.com or github.com/storytold |
| Shipping the native project file to a client/site | Client cannot open it; site cannot use it | Export the interchange format (PDF, SVG, PNG, MP4, .docx) |
| No version recorded | "It worked last month" with no way to reproduce | Log app + version + date in project notes |
| Agent-drawn VectorCraft output shipped unreviewed | Broken paths, off-brand shapes | Visual check at final size before use |
| Generated ArtCraft Studio asset with no credit | Licence hole in a client deliverable | Credit file + licence check like any asset |

## Sources (checked 2026-12-05; MaterialCraft row re-checked 2026-12-06)

- Official: getartcraft.com app pages + github.com/storytold (maturity
  labels, features, EffectCraft CLI/MCP, PhotoCraft PSD/PSB support).
  MaterialCraft page verified 2026-12-06: node-graph procedural PBR
  materials, live 2D/3D preview, export for any engine, "in
  development", free and open source, macOS/Windows/Linux/Web.
- Independent, Oct–Dec 2026: AxeeTech ArtCraft review (versions:
  PhotoCraft 0.7.0, VectorCraft 0.9.0, FilmCraft 0.6.0, LightCraft
  0.6.0, PdfCraft 0.6.0, EffectCraft 0.8.0, WordCraft 0.5.0);
  Blue Fox Consultant, 1 Dec 2026 (17 apps, five early alpha, twelve
  in development, ~50% readiness assessments); OpenCreativeApps
  ArtCraft vs Adobe, 9 Nov 2026 (licences, .aep limitation, Studio
  credit plans); ArtCraft Review, 1 Nov 2026 (PhotoCraft ~45% and
  FilmCraft ~56% "ready for real work" roadmaps); TechPilot, 3 Nov
  2026 (7 → 15 apps).
- Sujon Hoque (Zyqor Studio), Nov 3 2026: the adopted 15-app list and
  the maturity warning quoted at the top.
- This repo: [effectcraft-compositing](../effectcraft-compositing/)
  (CLI, recipes, gotchas), [motion-graphics-blender](../motion-graphics-blender/),
  [threejs-3d-premium](../threejs-3d-premium/).
