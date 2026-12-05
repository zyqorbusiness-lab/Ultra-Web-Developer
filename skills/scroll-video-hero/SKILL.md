---
name: scroll-video-hero
description: The scroll-scrubbed video hero at the top of the Zyqor portfolio, as a downloadable skill. The visitor's scroll drives a video frame by frame (a camera flight, a product turning, a fly-through), with copy that rises in at chosen points. Covers getting a clip without AI renders, encoding it so scrubbing is smooth, a desktop and a phone cut of the same shot, a 4 KB vanilla engine, fallbacks and QA.
when_to_use: "make the video at the top move with scroll", "scroll-world style hero", "Apple-style scroll video", "the camera flies in when I scroll", any landing page whose first screen is one strong shot
license: MIT (code and text). The example clip is a render of a CC0 model; see example/*.credit.json.
version: 1.0.0
---

# Scroll video hero

The first screen of [the Zyqor portfolio](https://zyqor-portfolio.sites.tab.bot/) is a camera flight that moves only when you scroll. This skill is that technique on its own, small enough to drop into any site: **one video, its timeline mapped to the scroll position of a tall section, with a sticky frame and copy beats on top.**

Open `example/index.html` (any static server, e.g. `npx serve example`) to see it: a 4-second, 120-frame flight around a real scanned pair of binoculars, a desktop cut and a phone cut, 576 KB and 373 KB.

Credit: the idea and the original multi-scene engine come from **[scroll-world](https://github.com/oso95/scroll-world) by cyw (MIT)**. The portfolio uses an adapted copy of that engine (`site/scrub-engine.js` in this repo, licence kept). `scroll-video.js` here is a short rewrite for a single hero clip.

## 1. Get a clip (no AI renders)

Good scroll clips are one continuous move with no cuts: a dolly-in, an orbit, a fly-through, a product turning. 3 to 6 seconds is plenty; the scroll length decides how long it feels.

- **Your own footage**: a phone on a gimbal, one slow move, locked exposure, 30 or 60 fps.
- **A render of a real model**: a CC0/CC-BY scan (Poly Haven, Sketchfab with a licence you have checked), lit with an HDRI, rendered frame by frame. The example was rendered in three.js in a headless browser: load the model and HDRI, move the camera along an eased path for t = 0..1, call `renderer.render()` and save `canvas.toDataURL()` for each of 120 frames. Blender works the same way.
- **Licensed stock** only if the licence allows web use and editing, and only with a credit file next to the clip.
- Not: AI-generated video. It flickers when scrubbed backwards, details melt between frames, and clients can tell.

Render or cut the shot **twice**: 16:9 (or 3:2) for desktop and 9:16 for phones, with the camera framed for each. A phone should not get a cropped desktop clip; that is where most scroll heroes look cheap.

## 2. Encode it for scrubbing

Seeking to a frame means decoding from the previous keyframe, so keyframes must be close together:

```bash
# desktop, H.264, a keyframe every 4 frames, no audio, fast start
ffmpeg -framerate 30 -i frames/f%04d.jpg -c:v libx264 -pix_fmt yuv420p -preset slow -crf 24 \
  -g 4 -keyint_min 4 -sc_threshold 0 -movflags +faststart -an clip-d.mp4

# optional VP9 copy for browsers without H.264 (some Linux Chromium builds)
ffmpeg -framerate 30 -i frames/f%04d.jpg -c:v libvpx-vp9 -b:v 0 -crf 36 -g 4 -row-mt 1 -an clip-d.webm

# poster = first frame
ffmpeg -i frames/f0000.jpg -q:v 80 poster-d.webp
```

Measured on the example clip (120 frames, 1280x720): `-g 1` (every frame a keyframe) 1,306 KB, `-g 4` 576 KB, `-g 10` 425 KB. `-g 4` scrubs smoothly in Chrome, Safari and Firefox; `-g 10` starts to stutter on fast scrolls backwards. From footage instead of frames, replace the input with `-i shot.mov -vf "scale=1280:-2,fps=30"`.

Budgets that keep the first screen fast: desktop clip under 2 MB, phone clip under 1.2 MB, poster under 60 KB. The clip loads only when the section is near the screen; the poster shows instantly.

## 3. Mount it

```html
<link rel="stylesheet" href="scroll-video.css">
<section class="sv" data-scroll-video data-webm
         data-src-desktop="clip-d.mp4" data-src-phone="clip-m.mp4"
         data-poster-desktop="poster-d.webp" data-poster-phone="poster-m.webp">
  <div class="sv-pin">
    <video muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
    <div class="sv-beat" data-at="0" data-len="0.3"><h1>First line</h1></div>
    <div class="sv-beat" data-at="0.5" data-len="0.25"><h2>Second line</h2></div>
    <div class="sv-bar" aria-hidden="true"><i></i></div>
  </div>
</section>
<script type="module" src="scroll-video.js"></script>
```

- `--sv-length` on `.sv` sets the scroll distance (default `420vh`: about four screens of scroll for the whole clip).
- `.sv-beat` `data-at` is where the line appears (0 to 1 of the section), `data-len` how long it stays. Position each beat with your own CSS (`top`, `bottom`, alignment).
- `--sv-fit: contain` when the clip's background matches the page (no crop on any screen); the default `cover` is for full-bleed footage.
- The phone clip is used on portrait or narrow screens (`max-aspect-ratio: 4/5` or `max-width: 700px`), and switches if the phone is rotated.

How the engine stays smooth: scroll only sets a target time; every animation frame the shown time eases toward it, and a new seek is sent only after the previous one finished (`video.seeking` is false). It never queues a backlog of seeks, which is what makes cheap scroll videos stutter. On iOS a muted `playsinline` video is unlocked by `play()` then `pause()` on the first touch, after which seeking works.

## 4. Fallbacks (they are part of the design)

- **Reduced motion, Save-Data, or the clip fails to load**: the section becomes a normal block with the poster image and all beats as plain text, in order. Nothing is hidden.
- **No JavaScript**: the poster is the pin's background, so the first screen still shows the shot.
- The copy is real HTML text over the video, so it is readable, translatable and indexed.

## 5. QA

At 1440x900, 390x844 and 360x740, plus a reduced-motion run:
- 0 console errors (aborted range requests while seeking are normal media behaviour, not errors);
- `video.currentTime` follows the scroll (the example reports 0, 1.18, 2.37, 3.74 s at 0, 30, 60 and 95 % of the section);
- no horizontal overflow; the phone uses the phone clip;
- reduced motion shows the still layout with every beat visible.
The repo's [`qa-harness`](../qa-harness/) skill runs these checks on any page.

## Worked example A — single product flight (this skill's engine)

The shipped `example/` page: one 4-second camera flight around a pair of
binoculars (CC0 model, rendered frame by frame), copy beats rising as the
camera closes in. Structure:

```text
<section class="sv">            tall scroll track (420vh)
  <div class="sv-pin">          sticky 100svh frame
    <video>                     desktop or phone cut, scrubbed by scroll
    .sv-beat × 4                headline lines at 0 / 26 / 52 / 78 % of the track
    .sv-bar                     progress hairline
```

Code skeleton (full page in `example/index.html`):

```html
<link rel="preload" as="image" href="poster-d.webp" media="(min-aspect-ratio: 4/5) and (min-width: 701px)">
<link rel="preload" as="image" href="poster-m.webp" media="(max-aspect-ratio: 4/5), (max-width: 700px)">
<link rel="stylesheet" href="scroll-video.css">
<section class="sv" data-scroll-video data-webm
         data-src-desktop="clip-d.mp4" data-src-phone="clip-m.mp4"
         data-poster-desktop="poster-d.webp" data-poster-phone="poster-m.webp"
         aria-label="Scroll to fly in">
  <div class="sv-pin">
    <video muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
    <div class="sv-beat" data-at="-0.08" data-len="0.3"><h1>See the far side.</h1><p>Scroll, and the camera flies in.</p></div>
    <div class="sv-beat" data-at="0.26" data-len="0.24"><h2>Every angle, at your pace.</h2></div>
    <div class="sv-beat" data-at="0.52" data-len="0.24"><h2>Stop anywhere. Reverse.</h2></div>
    <div class="sv-beat" data-at="0.78" data-len="0.3"><h2>Right up to the glass.</h2></div>
    <div class="sv-bar" aria-hidden="true"><i></i></div>
  </div>
</section>
<script type="module" src="scroll-video.js"></script>
```

Numbers from the example: desktop clip 1280×720, 120 frames, 576 KB;
phone clip 720×1280, 373 KB; both `-g 4` H.264 + VP9 twins. QA measured
`video.currentTime` at 0 / 1.18 / 2.37 / 3.74 s for 0 / 30 / 60 / 95 % of
the section — scroll position *is* the timeline. Use this pattern when the
hero is one shot and one idea; it is the whole skill in one file.

## Worked example B — multi-scene "worlds" journey (owner's scrub-engine)

The Zyqor portfolio hero is not one clip but a chain: five "worlds" (dive
clips), joined by short connector flights, each world with its own accent
colour and one line of copy. The engine is the owner's
`site/scrub-engine.js` in `zyqorbusiness-lab/best-website-designer`
(based on scroll-world by cyw, MIT; owner modifications MIT). It is *not*
vendored in this skill — study the technique here, take the code from the
owner's repo with its licence header intact.

How it differs from example A:

- **Segment chain, not one video.** `mountScrollWorld(container, config)`
  interleaves dives and connectors (`dive0, conn0, dive1, …`). Each dive
  gets `diveScroll` viewport-heights of scroll (default 1.3), each
  connector `connScroll` (default 0.9); a per-section `scroll` override
  stretches one world's dwell. Connector endpoints are the neighbouring
  dives' actual frames, so the flight is continuous; a missing connector
  (`null`) simply crossfades (`crossfade` 0.12 vh dissolve).
- **Linger remap.** A per-section `linger` (0–0.6) remaps scroll→time so
  the camera settles mid-scene — exactly where the copy peaks — and moves
  quicker at the seams. Endpoints stay exact (`f(0)=0, f(1)=1`), so seams
  never jump.
- **Blob loading + queue.** Clips load as Blobs (always seekable, no
  byte-range dependency; byte-split `.part` files are fetched in parallel
  and rejoined). Only the first clip loads until the visitor engages
  (scroll/touch/key); then a queue keeps the current scene plus two ahead
  and one behind, one clip in flight. A head-preloaded first clip
  (`window.__swPre`) is reused so the first screen fetches exactly once.
- **Seek coalescing.** The rAF scrub loop never issues a new `currentTime`
  while the decoder is `seeking`; `cur` keeps lerping (0.18) toward the
  target and snaps when free. Phone epsilon is coarser (0.02 vs 0.008) =
  fewer decodes. The loop sleeps when every visible clip is on target.
- **Still-first reveal.** Each scene's still (poster) stays up until the
  video paints a real frame (`seeked` event) — on iOS a seeked-but-never-
  played muted video stays blank, so hiding the still on metadata alone
  would flash an empty scene. Under reduced motion, clips never load at
  all: stills cross-dissolve as you scroll.
- **Copy choreography.** First copy greets on landing and fades by 62 %,
  middle copies peak at 50 %, last copy holds the CTA. Route dots + top
  nav jump via Lenis `scrollTo` (1.6 s) or native smooth scroll.

Code skeleton (API shape only — full engine in the owner's repo):

```html
<div id="world"></div>
<script src="scrub-engine.js"></script>
<script>
mountScrollWorld(document.getElementById('world'), {
  brand: { name: 'Zyqor Studio', href: '#top' },
  diveScroll: 1.3, connScroll: 0.9, hint: 'scroll to fly in', nav: true,
  sections: [
    { id:'w1', label:'Lagoon', still:'w1.jpg', stillMobile:'w1-m.jpg',
      clip:'w1-d.mp4', clipMobile:'w1-m.mp4', accent:'#0E7C86', linger:0.4,
      eyebrow:'01', title:'One line.', body:'One short line per world.', tags:['…'] },
    // … one object per world; last section carries cta:{primary,secondary}
  ],
  connectors: ['c1-d.mp4', null, 'c3-d.mp4', 'c4-d.mp4'],        // sections.length - 1
  connectorsMobile: ['c1-m.mp4', null, 'c3-m.mp4', 'c4-m.mp4'],
});
</script>
```

Asset requirements (from the engine header): native-res clips, crf ~20,
`-g 8`, `+faststart`, no audio; mobile variants ~720p, `-g 4` (seek cost
on a phone decoder is dominated by frames-from-keyframe). Encode commands
in §2 above apply per clip. Use this pattern when the story needs several
worlds/variants; use example A when one shot carries the hero.

## Phone fallback pattern (poster + reduced motion)

Phones get a *designed* fallback, not a shrunken desktop. Both engines
above implement the same pattern; copy it exactly:

1. **Separate phone encode, framed for portrait.** Render/cut the shot
   again at 9:16 (never centre-crop the desktop clip). Encode lighter and
   tighter-GOP (`-g 4`, ~720p, under 1.2 MB) so seeks stay cheap on a
   phone decoder. Ship a matching portrait poster (first frame), chosen
   once at mount so the poster never flashes from a landscape crop.
2. **Poster first, video when it can paint.** The poster is the pin's
   background and shows instantly; the video fades in only after a real
   frame paints (`seeked`/`loadeddata`). The clip loads only when the
   section nears the screen (IntersectionObserver, 600 px root margin)
   or, in the multi-scene engine, via the engage queue.
3. **iOS priming.** On the first touch/pointer gesture, `play()` then
   `pause()` each muted `playsinline` video once. Without this, iOS shows
   a blank scene before the first seek.
4. **Reduced motion / Save-Data = still layout.** No clip is fetched at
   all. The section becomes a normal block: poster image (16:9 desktop,
   4:5 phone) + every copy beat as plain text, in order. Nothing is
   hidden, no scroll-jacking. In the multi-scene engine, stills
   cross-dissolve instead of scrubbing.
5. **No-JS still works.** Poster as background + real HTML copy: the first
   screen shows the shot and the headline with zero JavaScript.
6. **Phone performance guards.** Coarser seek epsilon, no particles on
   coarse pointers, ignore URL-bar-only resizes (no scroll jump), one
   clip in flight at a time. Test on a real phone: fast flicks must not
   freeze the clip (seek coalescing is what prevents it).

QA the fallback explicitly (see §5): reduced-motion run shows every beat,
phone width uses the phone clip, 0 console errors, no horizontal overflow.

## Files

- `scroll-video.js` (4 KB) and `scroll-video.css`: the engine. MIT.
- `example/`: the binoculars demo (clips, posters, credit files, page).

## Credits

- Technique and original engine: [scroll-world](https://github.com/oso95/scroll-world) by cyw, MIT.
- Example model: "Binoculars" by Derek Wight, [Poly Haven](https://polyhaven.com/a/binoculars), CC0 1.0. Lighting: "Studio Small 09" HDRI by Sergej Majboroda, Poly Haven, CC0 1.0. Rendered by Zyqor Studio.
- Fieldglass is a fictional brand made for the example.
