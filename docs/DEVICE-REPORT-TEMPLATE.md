# Device report: <site> on <device>

Copy this file to the build's own folder, fill the table, then run `node tools/device-report.mjs <this file>`. The tool
refuses a report that says a physical device was used and does not carry the numbers: `PASS` means every field the
protocol asks for is filled, `FAIL` lists the ones that are empty or a placeholder, and `NOT RUN` means there is no
physical device evidence at all. The protocol is [DEVICE-TESTING-PROTOCOL.md](DEVICE-TESTING-PROTOCOL.md); R-28 in
[ISSUE-REGISTER.md](../ISSUE-REGISTER.md) records the state of this repo's own device verification.

Do not fill a row you did not measure. "Not measurable" is an honest answer for memory and battery only, because the
browser or the platform may not expose them; for every other row it is a missing measurement.

## The device and the build

| Field | Value |
| --- | --- |
| Physical device | no |
| Device model | <manufacturer and model> |
| Browser and version | <browser and build> |
| Display resolution | <width x height in CSS px> |
| Refresh rate | <Hz> |
| Device pixel ratio | <DPR> |
| Site and commit | <url or folder> at <commit> |
| Test date | <YYYY-MM-DD> |
| Tester | <who ran it> |

## Load

Two runs each, and say which is which: cold is the first load with an empty cache, warm is a reload with the cache
already warm. Report the number the browser's own performance panel gives, not an estimate.

| Field | Value |
| --- | --- |
| Cold load | <time to the page being usable, ms> |
| Warm load | <same, ms> |

## Frame time

Record a ten-second capture of the main animation or scroll and read the distribution off it. p50, p95 and p99, not an
average: an average hides the long frames that are what a visitor feels.

| Field | Value |
| --- | --- |
| Frame time p50 | <ms> |
| Frame time p95 | <ms> |
| Frame time p99 | <ms> |
| Long tasks | <count of tasks over 50 ms> |
| Memory | <peak JS heap, or "not measurable"> |

## Interaction and the GPU

| Field | Value |
| --- | --- |
| Scroll performance | <what the scroll pass measured, and how it felt> |
| WebGL context loss | <lost and recovered, or not lost, and how it was forced> |
| Thermal | <device temperature before and after, and whether it throttled> |
| Battery | <drain over the run, or "not measurable"> |

## What this report is not

A browser simulation with CPU throttling is category A in the protocol and does not belong in this table. A visual
inspection is category C. This file is category B only: numbers from a device in a hand.
