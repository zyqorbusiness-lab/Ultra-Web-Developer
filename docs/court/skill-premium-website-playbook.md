# Court: skill premium-website-playbook

Status: proposed-keep-with-fixes (critic round pending)

## DEFENCE
The master router. It says which skill to open at each step and what must be true before moving on. route.mjs turns that into a command (route per tier and features, one step at a time, repo lint). The example page uses the same module with self-tests.

## PROSECUTION
- Sources and CREDITS cited private WhatsApp messages (with a Hinglish quote), "Sujon's tier note", dated "owner rule" and "his rule" lines, and "private notes, not in this repo".
- Section 9 "Mistakes this repo actually made" cited deleted material (the portfolio accent, concept placeholders) and private work notes.
- README said 24 skills; the script and SKILL say 26.

## JUDGE
Keep. All attribution is now "Zyqor Studio house tiers and rules"; every "owner rule" / "his rule" / named-person line is "house rule" or "studio lead". Section 9 is renamed "Common failures" with generic rows and no dates. README counts fixed (26). The route.mjs and example footer wording no longer cite owner notes. Pricing and tier numbers untouched.
Live test 8 Dec 2026: `route.mjs --tier premium --3d --video` prints the route; `route.mjs --lint .` printed "LINT PASS: 26 skills present, named and linked"; brief.example.json parses (fictional client, Kettle & Co).

## CHALLENGES
(none yet)

## FINAL RULING
Pending critic round.

## Batch 70 (C156-C158)
C156 upheld: assets/ is gone, so ASSETS_FOR_AGENTS.md, kit/pick_asset.py and kit/join_parts.py were deleted and the pointers in kit/START.md and reference-to-video SKILL.md cut (no inbound links left, grep checked).
C157 upheld: START-HERE.md repo map, award-site note, security rule and 3D-model line rewritten in English; showcase line now "1 full example build (a groovebox concept)"; tests/skill-text-hygiene.test.mjs computes the showcase count and scans root *.md.
C158 upheld for the three named files: vercel ATTRIBUTION, reference-to-video CREDITS, REFERENCE_LINKS.csv group label (dated Nov 4 label dropped). The dated Pinterest-permission sentence in reference-to-video SKILL.md became "study and private edits only". typography-premium follows in its own pass.

## Batch 71 (C159-C160)
C159 upheld: kit/word_behind_head/composite.py no longer hard-codes a pin file; `--plate FILE` is required (exit 1 with a clear message if missing or not found), `--plate-start SECONDS` defaults to 0. Checked: no plate, and a missing plate, both exit 1 with the message. The render path itself was not run here (needs cv2, BiRefNet masks).
C160 upheld: sentence was missing. Added to reference-to-video SKILL.md "Media and licences" and to kit/START.md Gate 1: Pinterest clips, music and sfx are for study and private edits only, not client or published deliverables unless the licence is cleared per asset, pointing to imagery-assets-licensing. A test checks both sentences and the --plate requirement.

Critic round closed 9 Dec 2026 (accepted via main, batches A/B/C and C101): FINAL RULING: keep.
