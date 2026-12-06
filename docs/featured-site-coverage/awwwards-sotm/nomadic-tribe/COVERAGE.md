# Nomadic Tribe — Awwwards SOTM coverage

- Awwwards page: https://www.awwwards.com/sites/nomadic-tribe
- Live URL: https://2019.makemepulse.com/ — live as of December 6, 2026, and appears to be the awarded build (makemepulse's 2019 new-year interactive tale, matching the Awwwards description)
- Site of the Month: February 2019 (official Awwwards winner article: https://www.awwwards.com/nomadic-tribe-by-makemepulse-wins-site-of-the-month-february.html)
- Site of the Day: February 19, 2019 — score 8.3/10 (Awwwards page; sub-scores 8.48 / 7.96 / 8.54 / 8.19)
- Studio: makemepulse PRO (Awwwards page credits; the studio's own new-year piece)
- Category tags: Art & Illustration, Web & Interactive, Experimental, Animation, Colorful, Unusual Navigation, Illustration, Storytelling, 3D, WebGL
- Awwwards highlights: Hold interaction (Interaction, video), Drag interaction (Interaction, video)
- Awwwards color palette: `#987654`, `#49c5b6`, `#ECD06F`
- Awwwards description: "It's time for the big journey! Experience Nomadic Tribe, our interactive tale for this new year. May it bring us many exciting surprises. Happy 2019 from makemepulse."
- Type: hand-drawn WebGL interactive tale told in comic-book chapters. Captured: December 6, 2026, cloud browser (own screenshots, own-session observation only). All screenshot files are genuine PNG (8-bit RGB, `.png` extension matches content; magic bytes verified locally on 6 Dec 2026).

## Verified on the live site (own captures)

1. `intro-drawing-line.png` — the opening: a grey paper-grain field where a single thin white hand-drawn line draws itself vertically at center (captured mid-stroke); "Best experienced with sound" bottom right, START in the DOM. The loading experience is literally the illustration being inked.
2. `chapter-last-touches-jungle.png` — chapter "LAST TOUCHES" (comic-panel title plate top left): a hand-inked jungle clearing — mint meadow with pen-stroke grass texture, red rocks, teal bushes, hanging vines, spiral ferns — flat color with visible hatching throughout.
3. `chapter-goodbye-words-crystals.png` — chapter "GOODBYE WORDS": three giant floating crystals over a lake, robed tribe figures (one with a spiral-topped staff) at the shore, a waterfall, pink-cloud sky, and a beach with tiny figures and birds in the distance.
4. `chapter-the-journey-bird-flight.png` — chapter "THE JOURNEY": robed figures riding giant mint-and-purple birds through a deep-blue sky streaked with speed lines, the whole scene framed in a circular vignette like a panel irising in.

## Verified from the DOM (text layer)

- Controls across the experience: START, NEXT (chapter advance), "Hold" (the Awwwards Hold-interaction highlight — the prompt is visible at the bird-flight chapter), and the sound notice.

## Patterns worth borrowing

- Comic-book chapter plates: each scene announces itself with a tilted title panel ("LAST TOUCHES", "GOODBYE WORDS", "THE JOURNEY") — the story beats are labeled like comic pages, so users always know where they are in the tale.
- Loading as drawing: the intro inks a line on paper grain instead of showing a spinner — the wait performs the medium.
- One illustrator's hand everywhere: flat colors, pen hatching, grain — the WebGL is in service of the drawing style, not showing off 3D (the 3D tag is there, but the read is 2D storybook).
- Gesture variety per chapter: NEXT to advance, Hold and Drag as chapter interactions (Awwwards highlights; Hold prompt verified in the DOM) — each beat asks a different hand movement, keeping the tale tactile.
- A studio's new-year card as the portfolio piece: no client message, the tale itself demonstrates the studio's craft (like their later annual pieces).

## Unverified / not covered

- The Hold and Drag interactions themselves: the prompts are DOM-verified but the gestures were not exercised (synthetic events only), so the interaction behavior is unverified.
- Chapters beyond the first three (the tale continues past THE JOURNEY), the ending/credits, all sound (notice only), transitions between chapters, the circular-vignette iris effect's motion, mobile layout.
- Whether any 3D/WebGL depth effects appear beyond the flat storybook read captured.
- Independent live verification: not done — all captures are my own browser-session observations.
