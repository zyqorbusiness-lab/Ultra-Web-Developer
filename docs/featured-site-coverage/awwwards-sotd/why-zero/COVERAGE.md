# Why Zero - coverage

**Awwwards:** https://www.awwwards.com/sites/why-zero - Site of the Day Sep 7, 2026, jury score 7.73/10 (verified 8 Dec 2026 with `award-refs.mjs verify`; award date read from its own Awwwards page on 8 Dec 2026)
**Note:** design notes by observation (screenshots and page reads in a cloud browser, 6 Dec 2026), not measured, except where a number is stated.
**Live site:** https://why.zero.university/ - "Zero - Human Infrastructure to Get Hired"
**Covered on:** 6 Dec 2026, desktop 1920x993, Chrome (cloud browser)
**Credits:** Studio credit shown on the Awwwards listing: Sindhur Dutta. Screenshots in `screenshots/` are of the live site, taken for study with credit.

## Views captured (interactive 3D experience, no page scroll)

1. **Intro** (`screenshots/intro-draw-zero.png`): aerial, map-like view of a desaturated green-grey terrain. A glossy bright-green 3D landmass (liquid/terrain hybrid render) rises from it. Centre prompt "DRAW A ZERO" with a thin white circular progress arc. Hand-drawn "re" style wordmark bottom-left. The page exposes a "ZERO interactive 3D experience" region with a loading progress bar and stage buttons: -100 BZ, -75 BZ, -50 BZ, -25 BZ, 0 BZ ("BZ" = Before Zero, a timeline of eras). Two `<video>` elements are present in the DOM.
2. **Stage 0 BZ** (`screenshots/stage-0bz.png`): the landmass has rotated and grown - more saturated green terrain with a blue-green lower region; a grab-hand cursor sits over the peak. Same "DRAW A ZERO" prompt.
3. **Drawing interaction** (`screenshots/draw-trail.png`): dragging a circle leaves a glowing white neon trail across the terrain (the interaction the prompt asks for). A full circle was not completed in this session, so the payoff state after a completed zero is unverified.

## Animation / motion notes

- **Single interactive 3D scene**: the whole site is one WebGL/3D canvas experience with video textures (two video elements). The document does not scroll.
- **Loading sequence**: a numeric progress bar (0-99 with digit columns) gates entry; stage buttons appear in the controls region from the start.
- **Stage transitions**: clicking a stage button animates the terrain to a new formation (rotation + terrain growth between intro and 0 BZ). Duration/easing not measured.
- **Draw mechanic**: pointer drawing renders a glowing trail in the 3D scene; a circular "zero" gesture is the intended input. Completion threshold and resulting animation: unverified.

## Design / UI / UX notes

- **Concept first**: "Human Infrastructure to Get Hired" - the site is a metaphor (draw a zero, move through "Before Zero" eras) rather than a page of sections. Content lives inside the experience stages.
- **Palette**: desaturated sage/grey map base against one saturated glossy green for the 3D form - the same one-accent-colour discipline seen across award sites.
- **Typography**: small technical/mono-style labels for UI ("DRAW A ZERO", stage labels) against the maximal 3D scene.
- **Accessibility surface**: stage navigation is exposed as real buttons with names ("Go to stage -100 BZ"), unusual and good for a WebGL experience.

## Unverified

- What a completed "zero" drawing triggers; the content of stages -100 to -25 BZ; video contents.
- Animation durations/easings; audio; mobile layout.
