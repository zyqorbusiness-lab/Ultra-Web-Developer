# Start here: reference to video (the kit)

Run commands from `skills/reference-to-video/`; the kit tools live in `kit/`. Each step has a gate: do not start the next step until it is true. A copy-paste version for any agent is `MASTER_PROMPT.txt`.

Setup once: python3 + `pip install -r kit/requirements.txt`, ffmpeg/ffprobe on PATH, `pip install yt-dlp`, and the EffectCraft CLI (`EFFECTCRAFT_CLI` env var, see `ec_reel.py`). Work in `projects/<topic>/`. **Needs EffectCraft:** `ec_reel.py`, the templates and recipes 07-17. Not needed: `ref_breakdown.py`, `qc.py` on a spec, `audio_gap.py`, the mix scripts.

## 0. Ground rules (always)
- Concepts are labelled as concepts. No fake clients, reviews, results or numbers. Real faces only with permission.
- Third-party media stays in your project folder. Never commit it, never put it in a public repo.
- Every claim about your own work is tagged `[measured]` (by code) or `[eyeballed]`. Nobody can listen in the review sandbox: say so and give numbers.
- Never write that a render is "undetectable as AI". Name a tool only where it is visible in the reference.
- Media: this repo ships no media library. Pull references per project (see SKILL.md) and keep downloads in your own project folder.

## 1. Pinterest first, for everything
Find references for the topic and, separately, pins for each of: music, sfx, b-roll, subject, effect, background. Search ideas: music "lofi beat reel", sfx "whoosh sound effect", b-roll "<topic> b roll", effect "light leak overlay", background "paper texture background".
`python3 kit/pin_download.py <pin_url> --cat sfx --name whoosh --clip 3.2-4.1 --project projects/<topic> --breakdown refs_breakdown/<ref>/breakdown.json` (`--original` also pulls the post the pin points to). Pinterest search (`pinterest_refs.mjs`) needs a signed-in browser session and is read-only.
**Gate 1:** `projects/<topic>/assets/pinterest/assets_log.json` has at least one pin per category, each with pin URL, creator and licence if stated. These files are for study and private edits only: nothing from Pinterest goes into a client or published deliverable unless its licence is cleared per asset (see `skills/imagery-assets-licensing/SKILL.md`).

## 2. 60 fps breakdown of each reference
`python3 kit/ref_breakdown.py <link or file> -o refs_breakdown/<ref>` writes per-second sheets, `breakdown.json`, `breakdown.md`. Open every sheet and fill every second (template: `kit/examples/breakdown_template.md`, filled example: `kit/examples/ref8_breakdown/`). Banned colours in a reference: learn the motion, skip the colour. Before/after references: take only the edited side.
**Gate 2:** `python3 kit/ref_breakdown.py check refs_breakdown/<ref>` reports filled seconds equal to seconds. Reference links: `kit/REFERENCE_LINKS.csv` (a 12-row sample; `python3 kit/get_references.py --list`).

## 3. Make it ours
Keep structure and timing. Change at least 3 visible things and write them in `breakdown.json` under `make_it_ours`: palette preset, transition idea, text treatment, b-roll angle, set, sound.
**Gate 3:** at least 3 entries.

## 4. Edit: `python3 kit/ec_reel.py shots.json`
Start from `kit/templates/ec_kinetic/demo_shots.json`. App and chat screens: `kit/templates/ui_screen/` (UI drawn in code, no brand logos). Recipes: `recipes/`.
- Text and effects in EffectCraft or Python (Pillow, ffmpeg). Never Blender for text. Blender only for a real 3D object plate (`motion-graphics-blender`).
- Captions: 1-3 words, word-synced, 90 px or more, inside the safe area (x 108-972, y 192-1690). Heavy bold display font for big words (Archivo Black, Anton), Inter Bold for captions, one small serif or script accent, at most 3 families, one accent colour family (red or gold) plus white.
- Glow: warm only (orange, amber, yellow, red), on big words and keywords, opacity 0.35-0.6. Never a blanket glow on an adjustment layer or on every caption word.
- Human-made feel: timing jitter of 1 frame, rotation up to 3 degrees, scale up to 6 percent, grain 0.03-0.06, dust or paper texture, torn (not straight) edges, nothing perfectly centred.
- Pace: something moves before 0.5 s, first word by 0.3 s, something new at least every 1.5 s, no blank frames. Measured on 12 references: median 2.3 s per shot, 24.7 hard cuts per minute (range 6.6-50.4).
- Transitions are moves: push, zoom through a screen, warm spin-blur, light-leak burn, glitch with warm offsets.
- Sound: see `sound-design` (including its measured section). Sparse and audible, not 1-3 sfx on every caption.
- Render stills first: `python3 kit/ec_reel.py shots.json --frames-only 1,3,5`, then look at them.

## 5. Colour ban (reels, cards, sites, thumbnails)
No purple, violet, purple-blue neon, blue neon, cyan glow, magenta, stock "AI" palettes. `qc.py` blocks the hue range in `zq_config.json` (`banned`) at saturation 45 percent or more (5 of the 12 measured references contain such colours: copy their structure, never their colour).

## 6. Export
1080x1920, 30 fps, H.264 CRF 19, AAC 192k, +faststart, loudness and true peak as in the sound-design skill (qc F8 enforces them), WhatsApp copy at or below the 16 MB media cap (target 15 MB, video-editing-reels section 5).

## 7. Check, then QC
Make a contact sheet of the render (`ref_breakdown.py out.mp4 -o build/self_check`) and look at every second: wrong colour, glow, blank frame, text outside the safe area. Speech-to-text of the render must match the script (`transcribe_words.py`). Sfx gap: `python3 ../sound-design/scripts/audio_gap.py out.mp4 --vo vo.wav --sfx sfx.wav --events sfx_events.json`.
`python3 kit/qc.py --video out.mp4 --spec projects/<topic>/shots.json --jsx projects/<topic>/build/reel.jsx --vo vo.wav --sfx sfx.wav`
**Gate 7:** PASS on F1-F15. A failed render is never sent.

QC codes: F1 Pinterest refs and breakdown listed, F2 glow, F3 one gradient-keyword system, F4 preset not banned, F5 banned colour on screen (over 6 percent of a frame), F6 Blender text or effects, F7 sound source logged, F8 loudness, F9 1080x1920 30 fps, F10 safe area and size, F11 breakdown filled, F12 Pinterest pin per category, F13 at least 3 make-it-ours changes, F14 voice present once in the mix, F15 sfx not more than 18 dB under the voice.

## Report
out.mp4 (and a compressed share copy), its contact sheet, `refs_breakdown/<ref>/`, `assets_log.json`, make_it_ours, `build/qc_report.json`, loudness and file size, and a plain list of what is measured, eyeballed or not done.

## File map
`ec_reel.py` (shots.json to EffectCraft comp, render, sfx, mix, qc) · `templates/ec_kinetic/zq_lib.jsx` (captionLine, title, card, cursor, zoomBlur, whip, glitch, flash, background, grade) · `zq_config.json` (gradients, banned hues, palettes, safe area, loudness, sound targets) · `qc.py` · `ref_breakdown.py` · `pin_download.py` · `get_references.py` · `make_video.py` (topic and voice to a shots.json starter; uses `analyze_ref.py`, whose old template picker points at removed templates and is only a measure now) · `fx_extrude_text.py`, `fx_torn_reveal.py`, `fx_phone_frame.py`, `fx_cut_fx.py` · `word_behind_head/` · `templates/` (ec_kinetic, ec_transitions, ui_screen) · `prompts/PROMPTS_ALL_27.md` · `STYLE_SHEET_TEMPLATE.md` · `LESSONS.md` (dated lessons).
