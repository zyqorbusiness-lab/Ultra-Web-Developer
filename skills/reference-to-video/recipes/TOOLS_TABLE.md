# Which tool for which job (master table)

Rows that pointed at scripts removed on 8 Dec 2026 were dropped. Rule: real 3D → **Blender**. Anything from data, timing, sound or export → **code**. After-Effects-style effects and the final composite → **EffectCraft**.

| Task | Best tool | Why | Command / template |
|---|---|---|---|
| Glossy extruded TEXT | Code (Pillow, 2.5D extrusion + warm glow) | text is never Blender; refuses banned hues | `fx_extrude_text.py`, recipe 16 (the old Blender text script was removed; only for a real 3D object) |
| Device/screen tilted in 3D | Blender | real thickness, shadow, camera | `motion-graphics-blender/scripts/screen3d.py` |
| Soft-3D floating world, DOF | Blender | soft light, real depth blur | `motion-graphics-blender/scripts/softworld.py` |
| Materials + lighting | Blender | physically based | `motion-graphics-blender/scripts/mk3d.py` |
| Cut pauses / jump cuts | Code (Python + ffmpeg) | exact, from word timings | `cut_pauses.py` |
| Clean voice | Code (ffmpeg) | same chain every time | `sound-design/scripts/clean_voice.sh` |
| SFX placement + music duck | Code | event list, repeatable | `sound-design/scripts/sfx_mix.py`, `sound-design/scripts/master_mix.sh` |
| Loudness master (target in sound-design) | Code (ffmpeg) | measured, not by ear | `sound-design/scripts/master_mix.sh` |
| Measure a reference | Code | numbers + template pick | `analyze_ref.py, make_video.py` |
| Final composite | EffectCraft | Blender + 2D + video in one comp | `every template` |

| Torn-paper reveal | Code (numpy + ffmpeg) | seeded rough tear, no stock | `fx_torn_reveal.py` (recipe 14) |
| Edit-only phone panel | Code (ffmpeg + Pillow) | edit side only, warm gradient | `fx_phone_frame.py`, `get_references.py --edit-only` (recipe 13) |
| Flash / B&W / punch-in / whip / warm leak | Code (ffmpeg) | exact frames, jitter seed | `fx_cut_fx.py` (recipe 17) |
| Measure the sound design | Code (numpy + ffmpeg) | numbers, because nobody can listen | `sound-design/scripts/audio_gap.py`, QC F15 |
| Download the reference reels | Code (yt-dlp) | links only live in the kit | `get_references.py` |
