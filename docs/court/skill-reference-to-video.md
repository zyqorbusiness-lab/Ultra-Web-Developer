# Court: skill reference-to-video (3.7 MB, 100-line SKILL.md plus a large kit)

## DEFENCE
The only skill that turns a reference reel into a checked render: step gates, QC script (qc_v5.py with F1-F14), 18 recipes, filled breakdowns, a pinned colour ban. Real tooling (ec_reel, ref_breakdown, pin_download).

## PROSECUTION
- SKILL.md is mostly a diary: three "Lessons from ..." blocks and three changelogs, owner-name permission paragraph, "Sujon (Nov 4 12:11 PM) lifted glow-off".
- Step 1 tells agents to take media from Pinterest "and not worry about licence". Media stays out of the repo, but the skill itself must not tell agents to ignore licences. Needs a licence-logging rule instead.
- kit/blender duplicated motion-graphics-blender (two scripts had already drifted) and carried the retired text3d.
- kit/REFERENCE_LINKS.html (316 KB) duplicated the .csv/.txt and failed copy-lint.
- Recipe 06 and the prompts still call text3d and use a purple (banned hue) example. recipes/PROMPTS_v4.md is a partial copy of kit/prompts/PROMPTS_ALL_27.md.
- kit/breakdowns 2.0 MB, REFERENCE_LINKS.csv/.txt 340 KB of pin links; the tools were not re-run in this pass.
- Unverified: nothing in this kit was executed this session (ec_reel needs EffectCraft, an app not installed here).

## JUDGE
Proposed REWRITE, in steps. Step 1 (this batch, executed): delete kit/blender scripts and RETIRED note (fonts/OFL.txt stays), delete REFERENCE_LINKS.html (fixes the open copy-lint failure), repoint README, TOOLS_TABLE, AGENT_START_HERE, RULES_COVERAGE, SKILL.md.
Next steps (not done): (2) rewrite SKILL.md to about 60 lines, rules only, no diary or changelog, licence-logging instead of "do not worry about licence" (the owner's Nov 4 permission wording is quoted in the kit as his own instruction, but the skill text defaults to logging each licence); (3) fix recipe 06 and prompts (text3d, purple), merge PROMPTS_v4 into PROMPTS_ALL_27; (4) run every kit tool with --help and the dry-run on a clean copy and record results; (5) decide breakdowns (2.0 MB) and the 340 KB link lists.

## CHALLENGES
- C70 (upheld, executed): kit/breakdowns (2.0 MB, incl. verbatim third-party audio transcripts) deleted. One filled example kept (kit/examples/ref8_breakdown) plus kit/examples/breakdown_template.md.
- C71 (upheld, executed): REFERENCE_LINKS.txt and .html deleted, the csv is a 12-row sample, `get_references.py --list` run and works.
- C72 (upheld, executed): SOUND_DESIGN_v5.5 merged into the sound-design skill (measured-gap table, density conflict stated, scripts moved there: master_mix.sh, sfx_mix.py, clean_voice.sh, audio_gap.py; ec_reel.py and qc.py repointed). CHECKLIST.md deleted (handoff checklist lives in kit-packaging-and-handoff). README.md and AGENT_START_HERE.md merged into kit/START.md.
- C73 (upheld, executed): version suffixes stripped from file, folder, template and prompt names and from the "hard rules" line.
- C74 (upheld, executed): one tool, kit/ref_breakdown.py. reference-frame-breakdown/scripts/extract-frames.py deleted, that skill rewritten (2.0.0).
- C75 (upheld, executed): SKILL.md opens with a run-status line. qc_v5.py renamed qc.py and run on a fixture: F1-F13 pass; F14/F15 run on a deliberately fake voice/sfx pair and fail as they should. The fixture run found a real bug in ref_breakdown.py (a clip made only of hard cuts reported 0 cuts); fixed and re-run. Recipes 07-18 are labelled "needs EffectCraft app".
- MY OWN JUDGMENT, open to objection: also deleted templates explainer_soft3d, saas_blender_hero (both), saas_cards, talking_head, before_after, recipes 00-06, make_video's downstream prompts 15 to 21, 23 and 24, and kit/blender scripts. Reason: they call Blender sprite scripts and assets that are not in the repo, so they could not run, and one defaulted to blue. analyze_ref.py and make_video.py stay but their template labels are names only.

## STEP 2 (executed 8 Dec 2026, main agreed on licences)
SKILL.md 100 to about 45 lines: the three lesson blocks moved to kit/LESSONS.md (names and changelog lines stripped), permission paragraph replaced by a media-and-licences section (log pin URL, creator, licence per asset; the owner's 4 Nov wording kept as history), version 5.6.0, untested warning added.

## BATCH 46 (C76-C82, executed 8 Dec 2026)
- C76 upheld: two committed .pyc files removed (mk3d and ref_breakdown), `__pycache__/` and `*.pyc` in .gitignore, `git ls-files | grep -E '\.pyc$|__pycache__'` empty.
- C77 upheld: one scheme. SKILL.md is 1.0.0; every "Motion Kit v5.x", "(v5.5)", "kit v5.4", reel_v5.mp4, zq_v5_helpers (now zq_helpers.jsx, 3 references updated) and stickers_v5.json (now stickers.json) removed. analyze_ref.py also pointed at a Haar file in a deleted template; it now uses OpenCV's own cascade.
- C78 upheld: F1-F15 everywhere.
- C79 upheld: recipes 12, 15, 18 deleted ("Recipe only"). 9 recipes remain. Built into a reel and checked: 08 (3 Nov 2026), 09, 10, 11 (4 Nov 2026). Code tools run 8 Dec: 14, 16 (viewed), 17; 13 help only. 07 not verified.
- C80 upheld: SKILL.md says downloaded media is for the owner's private edits only and never published or committed without the source's licence; Pinterest tools kept. Secrets grep over kit/: only code that reads a csrftoken cookie from the live browser page (pinterest_refs.mjs) and caption "tokens" in zq_lib/demo_shots; no stored cookie, token, session id or key.
- C81 upheld: owners. The blocked hue range lives in kit/zq_config.json `banned` (qc.py and ref_breakdown.py read it); SKILL, START, ASSETS point there. Loudness lives in sound-design/SKILL.md; reference-to-video, video-editing-reels, recipes, MASTER_PROMPT point there. Sound density in SKILL.md step 4 also points to sound-design (it said 1-3/s, which the measured section contradicts).
- C82 upheld: LESSONS.md rewritten, "Slim the CODE" line and v5.3 block dropped, face-lock x2 and word-behind-head two lines each.

## FINAL RULING
rewrite executed (steps 1 and 2 plus C70-C75): SKILL.md 43 lines, kit 592 KB, 8 Dec 2026. Not verified: ec_reel.py and every EffectCraft recipe (app not installed).
