---
name: reference-to-video
description: Make a premium vertical reel from any reference or topic with the Zyqor Motion Kit — Pinterest first for everything (refs + actual files), 60 fps frame breakdown of the reference, make it ours (3+ changes), EffectCraft text/effects (never Blender text), ref8 kinetic captions, glow off, no AI colours, QC gate F1-F15.
when_to_use: "make a video like this reel", "copy this style", "edit my reel", "use this reference", any short vertical video
license: MIT (text + code). References stay links; downloaded pin media stays in the user's project, never in this repo.
version: 1.0.0
---

# Reference → video (Zyqor Motion Kit)

**Run status (8 Dec 2026, review sandbox):** ran and worked: `ref_breakdown.py` (--help, a 3 s fixture, `check`), `qc.py` on a synthetic 1080x1920 render with `templates/ec_kinetic/demo_shots.json` (F1 to F13 pass, QC: PASS, exit 0), and F14/F15 on a fake voice and sfx pair (both fail as they should, since the mix is the voice), the sound-design scripts `audio_gap.py`, `sfx_mix.py` and `master_mix.sh --help`, `get_references.py --list`, and the code-only fx tools (`fx_extrude_text.py` output viewed, `fx_cut_fx.py` all five modes, `fx_torn_reveal.py`). Not run: `ec_reel.py`, the EffectCraft templates and every recipe 07 to 17 (**needs EffectCraft app**; 12, 15 and 18 were removed on 8 Dec), `pin_download.py` downloads, `clean_voice.sh` (sound-design), `cut_pauses.py`. The fixture run found a real bug (hard cuts missed in a clip made only of cuts), fixed in `ref_breakdown.py`.

## Media and licences
**Pinterest-sourced clips, music and sfx are for study and private edits only. They are NOT for client or published deliverables unless the licence is cleared per asset (see `imagery-assets-licensing`).**

Take media from Pinterest read-only (no saving, no boards, no likes, no follows). For every asset log the pin URL, the creator and the licence if it states one, in `assets/pinterest/assets_log.json` (QC F7 and F12). Beast music (phonk, cinematic trailer, trap, high-energy) is welcome. Never put third-party media into a PUBLIC repo, page or release: downloaded media stays in the user's own project. Pinterest media is for study and private edits only; the licence is still logged per asset.

Read `kit/START.md` and follow it step by step. Give other agents `kit/MASTER_PROMPT.txt`.
Each step has a gate; do not start the next step until it is true.

1. **Pinterest first, for everything** — refs AND files for music, sfx, b-roll, subject, effect, background:
   `python3 kit/pin_download.py <pin_url> --cat <category> --project projects/<topic> --breakdown refs_breakdown/<ref>/breakdown.json`
   (best quality first; `--original` pulls the post the pin points to; `--name whoosh --clip A-B` for one sound).
   Gate: `assets/pinterest/assets_log.json` has a pin for all 6 categories. Needs a signed-in browser session for Pinterest; search examples per category: music "lofi beat reel", sfx "whoosh sound effect", b-roll "<topic> b roll", effect "light leak overlay", background "paper texture background". Skip pins that are purple, violet, blue neon or cyan glow: learn the motion, never the palette. A pin is "reviewed" only when its cover was seen; say so.
2. **60 fps breakdown** of every reference — `python3 kit/ref_breakdown.py <link|file> -o refs_breakdown/<ref>`; open every
   per-second sheet, fill every second in `breakdown.json`. Gate: `ref_breakdown.py check` → all seconds filled.
   Skill: `reference-frame-breakdown`.
3. **Make it ours** — keep structure/timing, change ≥ 3 visible things (palette preset, transition idea, text/layout,
   b-roll angle, set, sound) in `make_it_ours`.
4. **Edit** — `python3 kit/ec_reel.py shots.json` (EffectCraft via `kit/templates/ec_kinetic/zq_lib.jsx`; app screens
   `kit/templates/ui_screen`). ref8 captions: 1-3 words, ≥ 90 px, ink/off-white base, ONE gradient keyword + ONE italic
   serif accent, Inter + Instrument Serif only. Glow OFF (max one subtle glow on one object). Textured moving background,
   warm grade + grain. Something moves before 0.5 s, change every 0.4-1.0 s (the beat-plan rule, see video-editing-reels), no blank frames. Transitions are moves (push,
   zoom through a screen, warm spin-blur, light-leak burn, warm glitch). Sfx from Pinterest (`ZQ_SFX_DIR=…/assets/pinterest/sfx`):
   pop/card, click/tap, early whoosh + low hit/transition, riser into payoff, density and levels per the sound-design skill, voice on top.
5. **Colour ban** — no purple, violet, purple-blue neon, blue neon, cyan glow, AI palettes (the blocked hue range lives in `kit/zq_config.json` under `banned`).
6. **Export** — 1080×1920 30 fps, H.264 CRF 19, AAC 192k, 90 % title-safe, loudness per the sound-design skill, WhatsApp copy ≤ 16 MB.
7. **Check + QC** — contact sheet of the render (run `ref_breakdown.py` on it and look), speech-to-text vs script,
   `python3 kit/qc.py --video out.mp4 --spec shots.json --jsx build/reel.jsx` → PASS. Never send a failed render.

QC: F1 refs · F2 glow · F3/F4 gradient system + presets · F5 banned colour on screen · F6 Blender text · F7 sound source
logged · F8 loudness · F9 format · F10 safe area · F11 60 fps breakdown filled · F12 Pinterest pin per category · F13 ≥ 3 changes · F14 voice once · F15 sfx audible.
Downloaded media (pins, reels, stock) is for the private edits only and is never published or committed without the source's licence; the Pinterest tools stay read-only.
A 12-row sample of reference links: `kit/REFERENCE_LINKS.csv` (`get_references.py --list`). Worked example: `kit/examples/ref8_breakdown/breakdown.md`.

Past lessons (face-lock, word-behind-head, kit portability) and the old changelog: `kit/LESSONS.md`.

Accessibility: the exported reel follows the floor in [video-editing-reels](../video-editing-reels/SKILL.md) section 3 - captions for every spoken word at 4.5:1 over the brightest frame, and never more than 3 flashes in any one second.

## Reels routing: which of the six reels skills owns the job
This skill is the door for reel work; the others are chapters, not rivals.
- Study the reference frame by frame first: [reference-frame-breakdown](../reference-frame-breakdown/SKILL.md) (its tool is `kit/ref_breakdown.py` here).
- Edit pacing, captions and cuts: [video-editing-reels](../video-editing-reels/SKILL.md).
- Sound on each visual event, mix levels: [sound-design](../sound-design/SKILL.md).
- Real 3D objects and hero renders: [motion-graphics-blender](../motion-graphics-blender/SKILL.md).
- EffectCraft compositing and text effects: [effectcraft-compositing](../effectcraft-compositing/SKILL.md).
- Make the reel end to end from a reference or topic: this skill.
