# skill: sound-design
Status: rewrite
Round: 1

## DEFENCE
The only skill with measured numbers for sound on reels: which sound on which event, lead time, level, density, -14 LUFS, ducking, plus scripts (sfx_mix.py) that actually mix. The owner makes reels and asked for reel rules to be recorded.

## PROSECUTION (repo agent, first pass)
Two level tables that disagree: the 'v5 premium sfx' table at the top (card -11 dB, whoosh -10 dB) and section 1 (whoosh -7..-9 dB, pop -8..-11 dB), and the v5 table says it replaces an old rule that is no longer shown. It lists paid libraries (Artlist, Epidemic, Motion Array) against the no-paid-tools order. 'Pinterest references' and 'Sujon's ref 3' are source narration, not rules.

## JUDGE
Rewrite, not cut. Merge into one table (keep the v5 levels as they are the owner's latest instruction of 3 Nov, drop the older numbers where they conflict). Remove the paid-library names, keep Mixkit, Pixabay and Freesound CC0 with the licence check. Keep scripts and the loudness and ducking rules. Drop source narration.

## CHALLENGES
C8 (critic: cut or move out of site-builder skills; diary blocks, dead references, stale Mixkit ids): PARTLY UPHELD. Scope: reels are in this repo's scope (video-editing-reels and reference-to-video use it and the owner asked for reel rules), so not cut; the description now says 'reels and promo videos, not websites'. Upheld: one table (owner's 3 Nov levels), diary blocks (v4, face-lock, Bunty) removed, Mixkit track-number table removed, dead references (qc_v5.py, ec_reel.py, get_audio.sh, zq_config.json, run_ref4.sh, docs/motion-references) removed; only the 3 shipped scripts named. The doubled-voice check kept as one bullet without names. 34 lines. Test run: sfx_mix.py with two synthetic samples gave a 3.0 s 48 kHz stereo wav, exit 0; master_mix.sh and clean_voice.sh not re-run.

## FINAL RULING
REWRITE, executed in court batch 3. Status after critic round: rewrite.
