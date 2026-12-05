---
name: emil-design-engineering
description: Emil Kowalski's design-engineering skill pack (vendored, MIT). 21 sub-skills covering UI polish, animation decisions, layout-shift fixes, gestures, prototyping, taste, and the invisible details that make software feel made. Use when building or reviewing UI interactions, motion and component polish, or when a page feels generic and no narrower skill fits.
when_to_use: Interaction polish, animation review, UI component feel, layout shift, "this looks vibecoded" UI passes on any website or web app build.
when_not_to_use: iOS/Android native-only work (some sub-skills target Swift/Expo; skip those on web jobs).
license: MIT (Emil Kowalski) - see LICENSE in this folder.
source: https://github.com/emilkowalski/skills
---

# Emil Design Engineering (vendored pack)

Vendored unmodified from `github.com/emilkowalski/skills` (MIT, copyright Emil Kowalski) on 4 Dec 2026, added on Sujon's request from the "5 skills that kill AI slop" post.

## How to use

Open the sub-skill that matches the job under `skills/` in this folder. Each sub-skill has its own `SKILL.md` with its own trigger conditions. Web-relevant highlights:

- `skills/emil-design-eng/` - the core philosophy skill: press/hover states, popover origin, tooltip timing, transitions vs keyframes, clip-path, drag details.
- `skills/learn-taste/` and `skills/break-ui/` - spotting and fixing generic-looking UI.
- `skills/improve-animations/`, `skills/review-animations/`, `skills/animation-performance/`, `skills/remove-animations/`, `skills/animation-vocabulary/` - motion quality passes.
- `skills/fix-layout-shift/` - CLS and jank fixes.
- `skills/choreograph/`, `skills/gestures/`, `skills/prototype/`, `skills/find-animation-opportunities/` - planning motion.
- `skills/apple-design/`, `skills/pick-ui-library/` - style direction and library choice.

Native-only sub-skills (`write-swift`, `mobile-native`, `animate-expo`, `ask-sonner`) do not apply to web builds; leave them for completeness.

Two cheat sheets sit next to this file: `ui-cheatsheet.md` and `performance-cheatsheet.md`. They are quick reference, not full skills.

## House rules when applying

- Pair with `../gravitas-thinking/` discipline: ground before mutating, verify in a real browser at 1440 / 390 / 360.
- Animation changes on existing live sites need the site owner's go-ahead unless the site is an active build.
