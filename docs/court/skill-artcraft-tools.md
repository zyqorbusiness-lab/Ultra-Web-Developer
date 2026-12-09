# skill: artcraft-tools
Status: cut
Round: 1

## DEFENCE
A dated map of 17 free desktop apps with real value in one place: EffectCraft has a scriptable CLI the reel pipeline uses; the maturity rules ('no Craft app is the only path to a client deliverable', keep a scripted fallback, prefer open formats) are sound; it warns against unofficial download sites.

## PROSECUTION (repo agent, first pass)
244 lines, 8 of 17 apps (Word, Grid, Deck, CAD, Design, Pdf, Light, Film/Sound) have nothing to do with premium web design or reels; the owner's own warning is that most are 'early alpha' or 'in development' at about 45-56% ready, so the skill documents tools we do not recommend for client work. Every maturity row is stamped 5-6 Dec and goes stale weekly; it was already rated down once for stale labels. It lists a generative studio and an agent-drawing MCP server, which sits against the owner's no-AI-mention rule and the repo's no-AI-images rule. Its only working procedure (EffectCraft install, CLI, render, fallbacks) is already in effectcraft-compositing sections 1, 5 and 6. Sources are third-party reviews. 'Sujon sent this list' is provenance, not method.

## JUDGE
Cut. Ports first (grep-checked): effectcraft-compositing has install, CLI, render and ffmpeg fallbacks, so only two lines move there: EffectCraft cannot open .aep files (rebuild as JSX), and the deadline rule 'no Craft app is the only path to a deliverable; keep the scripted or mature fallback until the app has survived that exact job once' plus 'record app version and date in project notes'. TextureCraft and MaterialCraft: not ported (alpha, not used by any skill; Blender and ambientCG cover the job). Then delete skills/artcraft-tools, fix START-HERE line 208, skills/README row and counts (48 -> 47 in AGENTS, README x2, package.json, START-HERE, skills/README, CHANGELOG, GitHub description), and check index-consistency test.

## CHALLENGES
Critic (via main, batch 9): cut CONFIRMED. Extra: link list was incomplete; docs/taste-profile/deep-cards/index.md and polestar.md also named artcraft-tools. UPHELD: both now point at imagery-assets-licensing. CHANGELOG history lines keep the old name (history). C19 (forward note for effectcraft-compositing): recorded, no action yet.

## FINAL RULING
cut (executed). Ports: .aep limit and the no-sole-path fallback rule into effectcraft-compositing section 1.
