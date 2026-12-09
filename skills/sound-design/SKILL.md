---
name: sound-design
description: Sound design for reels and promo videos (not for websites): which sound on which visual event, how early, how loud, how many per second, plus a scripted mix (sfx events to track, music with drop sync and ducking, voice cleanup, exact -14 LUFS).
when_to_use: "add sound effects", "sfx on every beat", "whoosh/pop/click timing", "music ducking", "loudness for Instagram", "noise removal on my voice", any reel or promo that feels flat or silent. Not for site UI sounds (see accessibility-and-reduced-motion: sound off by default).
license: MIT (code and text). Sound files are NOT included: download them yourself under their licence (below).
version: 3.0.0
---

# Sound design for reels (scripted)

## Rules (measured from 6 reference reels, not published benchmarks; the owner's latest levels)
| visual event | sound | timing | level vs voice |
|---|---|---|---|
| cut / whip / zoom-through | whoosh 0.3-0.6 s, plus a sub hit | starts 3-5 frames early, peaks on the cut (`lead` 0.12-0.3 s) | -10 dB (sub -14) |
| card / phone / sticker enters | light pop (soft air whoosh for big objects) | frame 1 of the scale-in | -11 dB |
| text slam / object lands | low hit plus click | contact frame, tail 0.5 s max | -2 to -5 dB |
| UI tap / checkbox | click, then ding | press frame | -8 / -7 dB |
| typing | key clicks cut to the typing length | while letters appear, 4 hits/s max | -8 dB |
| glitch / gradient keyword | short glitch / quiet pop | on the event | -16 dB |
| payoff / title | riser (lead = its length), then soft whoosh | riser ends on the reveal frame | -12 to -15 dB |
- Density 1-3 hits per second (narrative 1-1.7, product promo 2.4-2.9). Never the same sound twice within 0.12 s; two layered at most.
- Music under voice: duck about 10 dB (sidechain, attack 20 ms, release 300-450 ms). No voice: duck 3-4 dB under hits. Start the track so its drop lands on the biggest visual change.
- Master -14 LUFS integrated (this skill owns the number; reel QC F8 allows ±1), true peak -1 dBTP or lower. Some references clip at +0.3 to +4 dBTP; do not copy that.
- Voice exactly once in the final mix. A doubled voice passes loudness checks, so cross-correlate the mix with the clean voice file (one dominant peak only) and run speech-to-text on the mix. Say plainly the audio was checked this way, not listened to.

## Measured gap on 12 references (numbers only, nobody listened)
Measured with `scripts/audio_gap.py` on 12 reference reels against one of our reels (a word-behind-head edit). `[measured]` unless said.

| measure | 12 refs (median) | our reel |
|---|---|---|
| integrated loudness | -14.2 LUFS | -14.0 |
| true peak | -0.7 dBTP | -3.5 |
| sub-bass share (30-90 Hz) | -7.3 dB | -21.3 (14 dB less) |
| air (4-11 kHz vs mids) | -15.8 dB | -26.1 (about 10 dB less) |
| sfx vs voice | hits audible | 27.6 dB under the voice, none within 12 dB |
| event density | about 0.46 low-heavy hits/s plus about 10 risers/min | 3.3 events/s (7x too many, wrong type) |

Fix list, proposed and not validated by a re-mix: raise the sfx bus until its RMS is at most 18 dB under the voice; 0.5-1.5 events/s on big words, cuts, zooms and transitions only; a 45-60 Hz sub swell under every impact; a 4-11 kHz noise swell on whooshes and risers; full-spectrum whoosh, riser, impact and one pop for a card entering (no click or pop on every caption word); limiter at -1.0 dBTP (`master_mix.sh --tp -1.0`); jitter of 15 ms, 1.5 dB and 3 percent pitch with 3-4 variants per sound. Run `python3 scripts/audio_gap.py final.mp4 --vo vo_clean.wav --sfx sfx.wav --events sfx_events.json`; reel QC F15 fails when sfx are more than 18 dB under the voice. Cut-to-sound sync could not be measured (27 percent of cuts had an onset within 50 ms, the same as shuffled times), so "sfx on the cut" is a practice rule.

**Conflict to know about:** the table above (1-3 hits per second) came from the first 6 references; the 12-reference measurement says sparser and louder. For a reel, follow the measured numbers here; the 1-3 per second range stays for dense product promos.

## Scripts (`scripts/`)
- `sfx_mix.py events.json sfx.wav DURATION`: events `[{"t":4.65,"sfx":"click","db":-5},{"t":5.8,"sfx":"whoosh","db":-7,"lead":0.15},{"t":4.8,"sfx":"typing","db":-8,"dur":0.75}]`. `sfx` is a file path or a name found in `sfx/` next to the script. Each sample is levelled first, then placed.
- `master_mix.sh mix.wav DURATION --music track.mp3 --music-start 12.27 --music-db -7 --sfx sfx.wav [--voice clean.wav] [--duck-sfx]`: trim, fade, duck, master.
- `audio_gap.py`: measures the sfx-versus-voice gap and the spectrum numbers above.
- `clean_voice.sh in.mp4 out.mp4`: high-pass 80 Hz, noise removal, EQ, de-ess, compressor, -14 LUFS.
- Mux: `ffmpeg -i silent.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest final.mp4`
- Test run, 8 Dec 2026: two placeholder samples (a tone and pink noise) through `sfx_mix.py` gave a 3.0 s, 48 kHz stereo wav, exit 0. `master_mix.sh` and `clean_voice.sh` were not re-run in that check.

## Where sounds come from (free and licensed only)
Mixkit (free licence, commercial use, no attribution, do not redistribute files), Pixabay, Freesound CC0. Check the licence on each file and list every file in LICENSES.txt. Never use ripped packs or unlicensed music; for brand campaigns use only audio the brand allows. Pinterest sfx pins are pointers only.
