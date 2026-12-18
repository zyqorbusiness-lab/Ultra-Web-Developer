---
name: emil-design-engineering
description: Three sub-skills from Emil Kowalski's design-engineering pack (vendored, MIT), trimmed on 8 Dec 2026. emil-design-eng is the UI polish and animation-decision rules, animation-performance finds why motion drops frames, fix-layout-shift finds and proves layout shifts with a runnable Playwright script. Use for a last polish pass or a jank or layout-shift bug on a built page.
when_to_use: Last polish pass on interactions, "animation feels sluggish", "the page jumps while loading", "buttons move before I click them", frame drops, CLS hunting.
when_not_to_use: Choosing the motion design of a site (use motion-and-scroll-storytelling and micro-interactions-and-cursor), native iOS or Android, React-only library work.
license: MIT (Emil Kowalski), see LICENSE in this folder.
source: https://github.com/emilkowalski/skills
---

Routing: use this pack for last-pass polish, animation decisions and frame-drop or layout-shift diagnosis. House numbers still win: micro-interactions-and-cursor owns interaction states, motion-and-scroll-storytelling owns motion tokens, performance-desktop-max-and-mobile owns budgets.

# Emil Design Engineering (trimmed vendor)

Upstream: https://github.com/emilkowalski/skills (MIT, 21 sub-skills; its HEAD on 8 Dec 2026 was f2a50de, 2 Dec 2026; upstream added a 22nd, interrupt-ui, by 9 Dec - not carried). This repo keeps only three, which hold what our own motion and performance skills do not. The other 18 (Swift, Expo, Sonner, a library picker, the animation audit family, apple-design, taste and prototype tools, mobile-native) are not carried; install them from upstream if you want them. Two edits to the vendored files: the "Initial Response" blocks (canned replies) were removed, and links to the removed sub-skills were reworded.

## What each one adds (read in full on 8 Dec 2026)
- `skills/emil-design-eng/SKILL.md`: a decision order for any animation (should it exist by frequency of use, purpose, easing, duration), custom curves instead of the weak CSS keywords, press feedback `scale(0.97)`, no `scale(0)` entrances, origin-aware popovers, `@starting-style` entries, `clip-path` reveals, asymmetric press and release timing, stagger 30 to 80 ms, and a Before/After/Why review table. New against our skills: the frequency rule, `transition: all` and `scale(0)` bans, `@starting-style`, blur to mask a crossfade. Its component examples assume React and Sonner in places: ignore those on a plain HTML site.
- `skills/animation-performance/SKILL.md`: a symptom table and a diagnosis order for dropped frames (layout vs paint vs composite tier, JS vs compositor thread, inherited CSS variables, blur under 20 px, `will-change` last). Overlaps our `performance-desktop-max-and-mobile` on "animate transform and opacity" and adds the thread table and the inherited-variable trap.
- `skills/fix-layout-shift/` (SKILL.md, CATALOG.md, `scripts/shifts.cjs`): hunts shifts on a slow connection at 390 and 1440, outlines what moved, and builds before/after video. Our `qa-harness` and `performance-desktop-max-and-mobile` measure CLS as a number; this one finds the cause per element.
  `shifts.cjs` was run on 8 Dec 2026 against a fixture page with a late banner (Chrome from Playwright, `NODE_PATH` set to the repo's playwright-core, `CHROME_PATH` set): it reported 1 shift per width (CLS 0.0026 mobile, 0.0091 desktop), wrote report.md and the two webm videos. The `compare` step (needs ffmpeg) was not run.

`ui-cheatsheet.md` stays: 16 one-line fixes (tabular numbers, 65ch measure, eased gradients, pluralisation) that are not in the three skills above.

## House rules when applying
- Ground first, then verify in a real browser at 1440 / 390 / 360.
- Animation changes on a live client site need the owner's go-ahead unless it is an active build.
