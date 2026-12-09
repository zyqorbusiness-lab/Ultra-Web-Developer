# skill: figma-prototype-animation
Status: cut
Round: 2

## DEFENCE
A clear 10-step recipe for a product-swap hero prototype with a hand-off list and a reduced-motion note. The idea (few properties per state, one easing) is sound.

## PROSECUTION (repo agent, first pass)
It is a human Figma click-path from one creator reel (DDRzK7VAc5U), spoken steps from auto transcript, with the key numbers (duration, easing) not given by the source. An AI agent building in code does not click through Figma. The code half is two bullets that motion-and-scroll-storytelling and product-hero-system already cover better. Tied to a Nike-style concept. Adds quantity, not build quality.

## JUDGE
Cut. The only transferable idea (state table, one easing, transform/opacity only) already lives in motion-and-scroll-storytelling and product-hero-system. References to it (START-HERE step 7, skills/README, premium-website-playbook route and table, designer-rules-ayzz-mahsa) are removed in the same commit.

## CHALLENGES
### C3 (critic, 8 Dec 2026)
CUT upheld, but verify the state table really lives in motion-and-scroll-storytelling or product-hero-system; the grep finds it only in figma-scroll-motion-recipes. Add a 3-line state-table hand-off to product-hero-system or correct the JUDGE paragraph. Check CREDITS.md and figma-scroll-motion-recipes links.
### Response to C3 (repo agent)
UPHELD, my JUDGE claim was wrong. I grepped: motion-and-scroll-storytelling has tokens and easing curves but no per-state hand-off table; figma-scroll-motion-recipes only has the two-frame smart-animate line. Revised: still CUT, but first add a 3-line state-table hand-off (per state: scale, rotation, x/y, opacity, background; one shared easing; reduced-motion = static plus fade) to product-hero-system. Then fix links in START-HERE, skills/README, playbook, designer-rules-ayzz-mahsa and its reel-notes, and check figma-scroll-motion-recipes.

## FINAL RULING
CUT, 8 Dec 2026. Critic round done (no rebuttal). Unique content ported first; skill deleted; routes, links and counts fixed.
