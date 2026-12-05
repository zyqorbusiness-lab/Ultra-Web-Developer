# Aurora

A WebGL aurora background: fractal noise warped into slow colour curtains that bend toward your pointer. Half-resolution rendering, pauses off screen, one static frame under reduced motion, and a CSS fallback when WebGL is unavailable.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/aurora/](https://zyqor-concepts.sites.tab.bot/components/aurora/) (desktop and phone)

## Files

- `index.html` (demo page)
- `aurora.css`
- `aurora.js`

To use it, copy `aurora.js` and `aurora.css` and drop the markup into a section. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="aurora.css">
<div class="au" data-aurora>
  <canvas class="au-canvas" aria-hidden="true"></canvas>
  <div class="au-css" aria-hidden="true"></div>
  <div class="au-in">
    <p class="au-k">Contact finale</p>
    <h3>Let us make the next one together.</h3>
    <p>Copy sits on the calm part of the field.</p>
    <a class="au-cta" href="mailto:you@example.com">Start</a>
  </div>
  <div class="au-bar">
    <button class="au-btn" type="button" data-au-toggle aria-pressed="false">
      <span data-au-toggle-label>Pause</span>
    </button>
    <button class="au-btn" type="button" data-au-palette="pine" aria-pressed="true">Pine gold</button>
    <button class="au-btn" type="button" data-au-palette="dusk" aria-pressed="false">Dusk rose</button>
    <p data-au-status aria-live="polite"></p>
  </div>
</div>
<script src="aurora.js"></script>

<!-- or by hand -->
<script>
  var ctl = ZyqorComponents.aurora(document.querySelector('.au'), {
    palette: 'pine', speed: 1, scale: 0.5
  });
  // ctl.setPalette('dusk') / ctl.destroy()
</script>
```

## Options

| Option | Default | What it does |
|---|---|---|
| `palette` (JS) | pine | Shader colours: `pine` (pine, teal, aqua gold) or `dusk` (plum, rose, peach). |
| `speed` (JS) | 1 | Time multiplier. Lower is calmer. The shader already runs at 0.06x internally. |
| `scale` (JS) | 0.5 | Render resolution as a fraction of CSS size. Half is plenty for a background. |
| `.au` min-height | 520px | Section height floor. The canvas always fills the section. |

## States

| State | What you see | How |
|---|---|---|
| Running | Slow drifting curtains, pointer bend | WebGL loop while on screen |
| Paused | Last frame held | Pause button, `aria-pressed="true"` |
| CSS fallback | Blurred colour fields drifting slowly | No WebGL, shader link failure, or lost context (`.is-css`) |
| Palette active | Button filled ivory | `[aria-pressed="true"]` on the palette button |
| Focus-visible | 2px accent outline offset 3px | `:focus-visible` in CSS |
| Reduced motion | One static frame, no drift | `prefers-reduced-motion` in CSS and JS |

## Behaviour (desktop, phone, keyboard, reduced motion)

- One fullscreen triangle, one fragment shader: four octaves of value noise, domain-warped twice, mapped through four palette colours with a soft vignette. Time advances slowly (0.06x), so the curtains drift rather than churn.
- The pointer bends the field: the mouse uniform is lerped at 0.04 per frame, so the warp follows with a lazy lag and settles when you stop.
- Rendering runs at half resolution (option `scale`) and only while the section intersects the viewport. A lost WebGL context switches to the CSS fallback in place.
- Pause button stops the loop and keeps the last frame. Palette buttons swap the four shader colours without recompiling.
- prefers-reduced-motion: a single frame at a fixed time value, no loop, no pointer work. The CSS fallback also stops drifting.

## Animation

- **What moves:** the colour field itself. Curtains of teal, aqua and gold fold through each other continuously, and the whole warp leans toward the pointer. In the CSS fallback, three blurred colour fields drift and rotate on a 14 second alternate loop.
- **How it moves:** the shader time uniform advances at 0.06x real time, so one full noise cycle takes long enough to feel like weather, not a screensaver. The pointer uniform lerps 4% per frame toward its target, giving the bend a soft, trailing feel. Palette swaps are instant uniform changes; the field keeps its shape and only the colours change.
- **What triggers it:** the section entering the viewport starts the loop; leaving pauses it. Pointer movement bends the field. The Pause button freezes the last frame. Under reduced motion nothing moves: one frame renders at time 12 and stays.

## Why this tech

The aurora field is a WebGL fragment shader because layered noise warping per pixel is exactly what a GPU does well and what CSS gradients cannot fake at this quality. JS is only the host: it sizes the canvas at half resolution, feeds time and pointer uniforms, and pauses off-screen. CSS provides the blurred colour-field fallback when WebGL is missing.

## Credits

- Shader and structure adapted from the contact finale aurora in `site/fx.js` and `site/fx.css` of the Zyqor Studio portfolio source (Sujon Hoque, MIT): the fbm domain warp, half-resolution render, pointer uniform, intersection pause and CSS fallback. Palette colours became uniforms and a second palette was added. No site files copied wholesale.
- No external assets. The fallback fields are pure CSS gradients.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
