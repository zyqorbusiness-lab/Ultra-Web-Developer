# Scrub video

Scrolling drives the video clock in a pinned stage. Seeks are coalesced so fast flicks stay smooth, the poster holds until a real frame paints, and a slider plus Play button cover keyboard and touch.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/scrub-video/](https://zyqor-concepts.sites.tab.bot/components/scrub-video/) (desktop and phone)

## Files

- `index.html` (demo page)
- `scrub-video.css`
- `scrub-video.js`
- `media/demo.mp4` and `media/poster.webp` (generated demo clip, see the `.credit.json` files next to them)

To use it, copy `scrub-video.js` and `scrub-video.css` and point the video at your own clip. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="scrub-video.css">
<div class="sv" data-scrub-video>
  <div class="sv-pin">
    <div class="sv-stage">
      <img class="sv-poster" src="poster.webp" alt="">
      <video class="sv-video" src="clip.mp4" poster="poster.webp"
             muted playsinline preload="auto"
             aria-label="What the clip shows"></video>
    </div>
    <div class="sv-controls">
      <button class="sv-play" type="button" data-sv-play aria-pressed="false">
        <span data-sv-play-label>Play</span>
      </button>
      <input class="sv-range" type="range" min="0" max="1000" value="0"
             data-sv-range aria-label="Clip position">
      <div class="sv-bar" aria-hidden="true"><span class="sv-fill"></span></div>
      <p data-sv-status aria-live="polite"></p>
    </div>
  </div>
</div>
<script src="scrub-video.js"></script>

<!-- or by hand -->
<script>
  var ctl = ZyqorComponents.scrubVideo(document.querySelector('.sv'), {
    scroll: 2.2,
    onProgress: function (p) { /* 0..1 */ }
  });
  // ctl.seek(0.5) / ctl.destroy()
</script>
```

Encode clips for scrubbing: short keyframe interval, no audio, faststart. For example `ffmpeg -i in.mp4 -c:v libx264 -crf 20 -g 4 -movflags +faststart -an clip.mp4`. Seek cost on a phone decoder is dominated by frames from the nearest keyframe, so a tight GOP scrubs far smoother than a long one.

## Options

| Option | Default | What it does |
|---|---|---|
| `scroll` (JS) | 2.2 | Extra viewport heights of scroll the flight takes. Bigger means a slower, longer flight. Also settable as `--sv-scroll` in CSS. |
| `onProgress` (JS) | none | Called with progress 0..1 on every scroll read. |
| Seek step (JS) | 0.008s (0.02s touch) | Smallest time change worth a decode. Coarser on phones keeps scrubbing smooth. |
| `.sv-stage` aspect | 16:9 (4:5 phone) | Stage shape. Match your clip, or keep 16:9 and let `object-fit: cover` crop. |

## States

| State | What you see | How |
|---|---|---|
| Poster | Still image, badge, controls | Before the first frame paints (`.sv-poster` on top) |
| Scrubbing | Clip follows scroll with a soft lag | `.has-clip` after the first `seeked` event |
| Playing | Clip on its native clock, button reads Pause | Play button, `aria-pressed="true"` |
| Focus-visible | 2px deep outline offset 3px | `:focus-visible` in CSS |
| Reduced motion | Unpinned stage, no scrubbing | `prefers-reduced-motion` in CSS and JS; slider and Play still work |

## Behaviour (desktop, phone, keyboard, reduced motion)

- Scroll progress through the tall section maps to the clip clock. The current time lerps toward the target (0.18 per frame), so the flight feels weighted instead of locked to the scrollbar.
- Seeks are coalesced: while the decoder reports `seeking`, no new seek is issued. The target keeps moving, so the clip snaps to the latest position the moment the decoder frees up.
- The poster image stays visible until the first `seeked` event, so phones never flash a blank stage. On the first touch the clip is primed with a muted play and pause, which is what iOS needs before it will paint seeked frames.
- The scrub loop sleeps when the clip has caught up and wakes on the next scroll, so an idle page does no per-frame work.
- Keyboard and touch: the range slider sets the frame directly (arrow keys included), and Play runs the clip on its native clock. The status line announces progress with `aria-live="polite"`.
- prefers-reduced-motion: the section unpins and scroll scrubbing is off. The poster shows, the slider still sets the frame, and Play still plays.

## Animation

- **What moves:** the video frame itself (the clip clock), plus the progress fill bar and the slider thumb, which track the same progress.
- **How it moves:** scroll position becomes a 0..1 target; each animation frame the shown time lerps 18% of the way to the target and seeks only when the decoder is free and the gap is bigger than the seek step. The result is a weighted flight that settles instead of snapping. The poster crossfades out over 300ms once the first real frame paints.
- **What triggers it:** scrolling through the pinned section (primary), dragging the slider (direct set, no lag), or pressing Play (native playback, progress follows `timeupdate`). Under reduced motion none of the scroll-driven motion runs; only direct slider sets and native play remain.

## Why this tech

CSS owns the pinned stage, the poster frame and the controls chrome. JS owns the scrub maths (eased currentTime, seek coalescing, the idle sleep) because scroll position has to become a video time, and no CSS feature can seek a video. The range input is native HTML so keyboard and touch work without extra code.

## Credits

- Technique adapted from the scroll-scrubbed camera flight in `site/scrub-engine.js` of the Zyqor Studio portfolio source (Sujon Hoque, MIT), which itself builds on scroll-world by cyw (MIT). Written as a clean standalone component; no site files copied.
- The demo clip and poster are generated in code for this component (see `media/*.credit.json`). No third-party footage.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
