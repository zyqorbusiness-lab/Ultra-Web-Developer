# Coverage report: what was seen, what was not (as of 2026-12-05 15:50 IST)

Rule for this file: a reel or video counts as "complete" only when the line says so. Four kinds of evidence are kept apart:
- TRANSCRIPT/CAPTION: auto-generated speech text or the written post caption.
- FRAMES: contact sheet of 12 evenly spaced frames viewed. Not committed (public repo).
- CLAIM: what the creator says about himself or his results. Not checked.
- PROMO: sponsored or promotional content. Not used or tested.

## Instagram reels (38 downloaded in total: 8 + 10 + 2 + 9 + 9)
The Gmail, Maps, Strava and Duolingo reels of Mahsa are among the 8 redesign reels.
| Group | Count | Transcript | Caption | Frames | Written up in |
|---|---|---|---|---|---|
| Mahsa redesign reels (8) | 8 | yes | partly | yes | app-redesign-system/references/frame-by-frame-storyboards.md, mahsa-redesign-notes.md |
| Mahsa talk reels, batch 2 (9) | 8 with speech, 1 none | 8 | yes | 1 (the no-speech showreel) | mahsa-talk-reels.md |
| Ayaz reels with frame notes | 10 IDs in ayaz-frame-by-frame.md | yes | not all recorded | yes | ayaz-frame-by-frame.md |
| Ayaz talk reels DNarG3HiCg_, DgT3iHIzPob | 2 | yes | not recorded | contact sheets exist, no notes written | reel-notes.md, strategy-map.md |
| Ayaz older reels (9) | 9 | 8 | 4 | 5 | older-ayaz-reels.md |

Honest gaps:
- Frames not viewed: the 8 Mahsa talk reels, De1O3orC9x5, De1hUdFCgEJ, De4O02zCl1T, DewJ2cQCP6j. These are talking-head reels or reels whose frames were not opened. They are transcript/caption only.
- The two no-speech reels (DfeqbjGMu8j on Mahsa's tab, DeyfWguCIs2 on Ayaz's tab): frames were viewed at 15:50, so they are frame-reviewed but not speech-read. DeyfWguCIs2 earlier appeared as "not read"; that is corrected. A third no-speech reel, DgK9GVniL80, has its caption read and frames noted; the caption says he uses AI daily.
- 8 image-only carousel posts: 7 are @uidesignmahsa posts (earlier text wrongly said Ayaz) and 1 is an Ayaz studio announcement. Captions read for all 8 and every slide viewed (37 slides total; read from the post page's embedded image addresses after the Next button stalled at slide 2). Notes in app-redesign-system/references/mahsa-carousel-posts.md. Status: fully read (captions + all slides).
- Instagram frames for several reels were sampled at 12 per reel, so fast cuts between samples are not seen.

## YouTube (370 transcript files from the @ayzz.thedesigner channel)
Counts come from a script over the saved files. "Has speech" means more than 25 words including the title/description header, so the threshold is rough.
| Group | Count |
|---|---|
| Has speech and its ID is cited in a repo note | 96 |
| Has speech and its ID is not cited in any repo note | 63 counted by the script, of which 1 is a parsing leftover (not a video), so 62 videos. 20 of the 62 were read at 15:55 (uncited-youtube-notes.md; 3 of them limited and 2 lyrics only). The other 42 were read at 16:00 (youtube-short-tips-batch2.md; 12 are lyrics or film audio with no design content). All 62 are now read at transcript level only. |
| Little or no speech (music, on-screen text only) | 211, of which 16 are cited |
- A cited ID means the repo names it; it does not prove the whole transcript was read. The log lists the long videos read in full and the ones read in passages.
- Long-form videos: transcripts only. Video frames were NOT obtained (YouTube blocks the downloader without a login; the browser did not play the video). So no frame review exists for any YouTube video, including the Figma Motion and 3D tutorials.
- The uncited speech videos are listed in references/uncited-youtube-list.md with a read / NOT read status each. all 62 are now read at transcript level (no frames).
- Older shorts read only in passages: stays flagged in source-log.md.
- 11 transcripts are song lyrics only and are unusable.
- 2026-12-06 update: 12 newer shorts not in the original transcript harvest were frame-reviewed via cloud-browser contact sheets and written up in references/youtube-shorts-batch3.md. 11 of 12 are fully covered (frames + caption/description); the 12th ID (CwwoJ_OFY) is invalid and unreadable. Gaps inside batch 3 (step 4 of the portfolio short, exact grid numbers, spoken-only pairing rules) are marked UNVERIFIED in that file.

## 3D and mockup items
- Instagram: DfeqbjGMu8j (mockup showreel, frames viewed, no rule), DfP4WCOC2Hq (PROMO, 3D and CAD software, frames viewed), Ayaz reels in ayaz-frame-by-frame.md that show 3D or AI asset tools (several PROMO or CLAIM).
- YouTube: NDcT7VcNQl0, WKSlGhgSEUE, m2E9HWJmxlQ, z9MxuidLZnE have speech; read at 15:55 and written in uncited-youtube-notes.md as tool tips (CLAIM level, not tested).
- Mahsa's LinkedIn lists two public posts about mockup tools; they were not read in full.
- No 3D or mockup tool was used or tested. No paid tool was used.

## Separate checks
- ZIP parity: the user matched the initial import (b916af7) of the six-part ZIP's non-ignored files. Parity of current main with the ZIP is a separate check and is NOT done.
- Repo visibility: public. No change made. No raw frames or images were added.
- Tests: see docs/verification/2026-12-05/test-evidence.md. They are local saved output only.
