# Santioni Spirits - coverage

**Awwwards:** https://www.awwwards.com/sites/santioni-spirits - Site of the Day Oct 5, 2026, jury score 8.09/10 (verified 8 Dec 2026 with `award-refs.mjs verify`; award date read from its own Awwwards page on 8 Dec 2026)
**Note:** design notes by observation (screenshots and page reads in a cloud browser, 6 Dec 2026), not measured, except where a number is stated.
**Live site:** https://santionispirits.com/ - "Cocktails to Indulge Now, Atone Later"
**Covered on:** 6 Dec 2026, desktop 1920x993, Chrome (cloud browser)
**Credits:** Build by [Active Theory](https://activetheory.net/), sound by [Plan8](https://plan8.co/) (both credited in the site's own footer links). Brand: Santioni Spirits. Screenshots in `screenshots/` are of the live site, taken for study with credit.

## Views captured (the site is a WebGL experience, not a scrolling page)

1. **Age gate** (not saved): preloader with a line-drawn stained-glass saint figure and a progress line on black, then "ARE YOU OF LEGAL AGE?" with YES/NO choices. Gate before any content.
2. **Experience title** (`screenshots/experience-title.png`, `experience-title-2.png`): near-black background with faint scratchy hand-drawn texture strokes. Giant white display serif "THE NOTTURNO EXPERIENCE" with an inline "OO" ligature treatment in NOTTURNO. White smoke/fog plumes rise from the bottom edge on a continuous loop (Lottie is bundled). Top-left: saint badge + Santioni Spirits wordmark. Top-right: EXPERIENCE/COLLECTION view toggle. Bottom-right: audio toggle (sound design by Plan8). Thin red progress bar on the right edge.
3. **Collection** (`screenshots/collection-orange-chocolate.png`): full-bleed saturated red. Giant white serif "ORANGE CHOCOLATE & CREAM" set behind a rendered 3D bottle (Santioni, NOTTURNO N.02, 13% ABV, 700 ML). Small stacked side labels left and right (tasting-note style, text too small to read in the capture). Same header and toggle.

## Animation / motion notes

- **Everything renders to a single WebGL canvas** (`<canvas>` + custom `app.js` bundle). The document does not scroll (window scrollY stays 0; the scroll tool reports "nothing to scroll"). Scene changes happen through the EXPERIENCE/COLLECTION toggle, not scrolling.
- **Smoke loop**: the white fog at the bottom of the experience view moves continuously (frames differ between captures ~25s apart). Trigger: on-view, continuous. Duration/easing: not measured (Lottie bundle present, likely a Lottie or shader loop - unverified which).
- **View toggle transition**: EXPERIENCE -> COLLECTION swaps the whole scene (black/type view to red/product view). Transition style between scenes not captured frame-by-frame - unverified.
- Drag and window scroll do not advance the experience; how further experience scenes are reached (wheel, timed, click) is unverified.

## Design / UI / UX notes

- **Two-mood brand system**: black/white for the "experience" story, saturated red + product render for the collection. One accent colour per world, each carried full-bleed.
- **Product-over-giant-type**: the collection view is the classic award composition - display serif behind a 3D bottle render, spec line (N.02 / 13% ABV / 700 ML) under the bottle.
- **Typography**: Charles Rosie (display serif with the "OO" ligature feature), PPNikkeiMaru-Ultrabold, GT-Era-Text-Light (loaded font families).
- **Audio as a first-class feature**: dedicated sound studio credit and a persistent audio toggle.
- **Tone**: religious iconography (stained-glass saint, "Indulge Now, Atone Later") played against cocktail branding.

## Unverified

- Animation durations, delays, easings; whether the smoke is Lottie or shader.
- How the rest of the experience scenes are navigated (no scroll/drag response found).
- Hover states, mobile layout, and any pages beyond the two views.
