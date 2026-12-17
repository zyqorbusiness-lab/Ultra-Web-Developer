# Real-device testing protocol

The defect this protocol exists for: Chromium's CPU throttling is a simulation, not a low-end Android phone. A page that
holds 60 fps at 4x throttle on a desktop CPU can still stutter on a two-year-old mid-range phone, because the differences
are not only instructions per second: the GPU, the memory bandwidth, the panel refresh rate, the thermal budget and the
browser build all differ. So this repo separates three kinds of evidence and never lets one stand in for another.

## The three categories, kept apart

| | What it is | What it can prove | Where it runs |
| --- | --- | --- | --- |
| **A. Automated browser simulation** | Chromium on a desktop CPU, viewport and DPR emulated, optional CPU throttling | That the page loads, that the layout and accessibility checks pass, that a regression exists between two commits. A frame budget under throttling is an indicator, not a device measurement. | `tools/ship-gate.mjs`, `skills/qa-harness/qa.mjs`, `skills/performance-desktop-max-and-mobile/scripts/budget-check.mjs` |
| **B. Physical-device measurements** | A real phone or tablet, real panel, real GPU, real thermal budget | How the page actually performs for the person holding the device | A person, with [DEVICE-REPORT-TEMPLATE.md](DEVICE-REPORT-TEMPLATE.md), checked by `node tools/device-report.mjs <report>` |
| **C. Manual visual inspection** | Eyes on the page, on the device or in the browser | That it looks right: composition, type, motion taste, what a screenshot cannot judge | A person; recorded in the critique card, not in the device report |

A build's status names which of the three it has. "Performance verified" with only category A behind it is a false claim,
and the validator exists so a category B claim cannot be made without the numbers in the file.

## Scenarios (run every one, in this order, on a charged device above 50%)

1. **Cold load.** Force-stop the browser, clear the site data for the origin, load the page, and record the time until the
   main content is usable. Repeat once; keep both numbers.
2. **Warm load.** Reload with the cache warm. Record the same.
3. **Main animation.** Ten-second capture of whatever the page is built around - the hero shader, the scroll story, the
   product viewer. Frame-time distribution, not an average.
4. **Scroll.** One full top-to-bottom pass, then one fast flick to the bottom. Record long tasks and how it felt.
5. **Interaction.** Every control that does something: menus, carousels, form fields, the configurator if there is one.
   Note any input that lags behind the finger.
6. **GPU context loss and recovery.** Force it - in Chrome, `chrome://gpu` and a backgrounding cycle, or a WebGL context
   loss extension - and record whether the page recovers or goes blank.
7. **Thermal run.** Five minutes of the main animation with the device out of a case, on a table, not in a hand. Record
   the temperature before and after, and whether the frame time degrades as it heats.
8. **Battery.** Note the percentage before and after the thermal run. Where the platform will not report it, write
   "not measurable" rather than guessing.

## What to record, and why each field is there

- **Device model, browser and version, resolution, refresh rate, DPR.** Without these the numbers cannot be compared to
  anyone else's, and a 120 Hz panel will report frame times a 60 Hz panel cannot.
- **Cold and warm load.** A page can be fast warm and slow cold; the first visit is the one that decides whether someone
  stays.
- **Frame time p50, p95, p99.** The average hides the long frames. p99 is what a visitor feels as a stutter.
- **Long tasks.** A single 300 ms task freezes input for a third of a second, which frame time alone does not show.
- **Memory, where measurable.** A leak shows up here first; `performance.memory` is Chromium-only, which is why this row
  accepts "not measurable".
- **Context loss and recovery.** A phone loses the GPU context when the app is backgrounded. A page that does not recover
  comes back blank, and no desktop check will ever see it.
- **Scroll performance.** Scroll is the interaction every visitor performs and the one most often broken by a scroll
  listener that reads layout every frame.
- **Thermal, battery.** A phone that holds 60 fps for ten seconds and 40 fps after three minutes has a thermal problem,
  not a code problem, and the fix is different.

## Minimum device matrix

One device is not a matrix. The floor is one mid-range Android phone on the current Chrome, one iPhone on the current
Safari, and one desktop browser; a tablet is added when the build has a tablet layout. Record every device as its own
report; do not average across them.

## The rule this protocol is written to enforce

**Never claim physical testing was completed unless a filled report exists.** If no device was available, the status is
`NOT RUN`, written down, with what was run instead and what it cannot show. `node tools/device-report.mjs <report>`
enforces the mechanical half: a report that says a physical device was used must carry every field above, and a report
that does not is `NOT RUN` with exit code 3.

## This repository's own status

**NOT RUN.** No physical device is available in the environment this repo is built in, so every category B row for the
showcase pages is `NOT RUN`. What has run is category A: the ship gate's browser checks, `budget-check.mjs`'s delivered
bytes and timings, and the qa-harness passes. Those are recorded as what they are. R-28 in
[ISSUE-REGISTER.md](../ISSUE-REGISTER.md) carries this status and the manual steps a person with a device would follow.
