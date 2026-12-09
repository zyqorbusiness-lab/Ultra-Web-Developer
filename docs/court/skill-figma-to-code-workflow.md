# skill: figma-to-code-workflow
Status: rewrite
Round: 1

## DEFENCE
The only skill that handles a design file or motion reference as input: export tokens, states and breakpoints before code, compare against the design and the video reference frame by frame (ffmpeg fps=60 extraction), keep a delta log, gate. Every script it names exists: palette.mjs, parity-check.mjs (default 10 sizes, confirmed in the script), budget-check, a11y-check, seo-check, tier-check, legacy-scan, qa-harness. Easing names (settle, wipe, snap) match motion-and-scroll-storytelling.

## PROSECUTION
Its WORKFLOW mapping table used phases 0 to 7 while WORKFLOW.md has phases 1 to 10 (QA gate is Phase 9, delivery Phase 10): every phase reference in the skill pointed at the wrong phase. The inspiration paragraph and Sources name a third-party designer's handle. No Figma-specific tooling is named (variables export, Dev Mode); the checklist is tool-neutral, which is honest but thin. Not run end to end on a real Figma file.

## JUDGE
Keep, rewrite the phase table (done): all phase references now follow WORKFLOW.md (Phase 1 strategy, 3 structure, 4 colour, 5 typography, 6 layout, 7 motion, 8 build, 9 quality gate, 10 delivery); version 1.1.0. Open for the critic: drop the third-party handle from the public repo (credit stays as "workflow themes shared publicly", no handle) and mark the skill "not run on a real Figma file".

## CHALLENGES
C38 (critic): UPHELD in full, executed. (1) the frontmatter "phases 0-7" fixed (grep of README, CREDITS, quality-gate, START-HERE: no other "0-7" or "Phase 0"). (2) the frame-by-frame half removed (207 to 82 lines) and pointed at reference-frame-breakdown and reference-to-video. (3) My pick: add the real Figma-side steps and keep the name: Dev Mode, Ready for dev, Variable details with modes and alias chain, code snippets, assets, read from three Figma Help pages on 8 Dec 2026 with URLs and plan/seat limits; stated plainly "not run on a real Figma file". Designer handle and the "inspired by" description removed from SKILL.md and CREDITS.md. (4) parity-check, a11y-check, tier-check and the rest are labelled "referenced only", not run here (they have their own skills and tests).

## FINAL RULING
rewrite (executed)
