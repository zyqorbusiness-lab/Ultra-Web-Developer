# Liquid glass card

Edge refraction via SVG displacement (Chromium), blur fallback, specular highlight, tilt, draggable.

**Live demo:** [zyqor-concepts.sites.tab.bot/components/liquid-glass-card/](https://zyqor-concepts.sites.tab.bot/components/liquid-glass-card/) (desktop and phone)

## Files

- `index.html` (demo page)
- `liquid-glass-card.css`
- `liquid-glass-card.js`

To use it, copy `liquid-glass-card.js` and `liquid-glass-card.css`. Everything else is the demo. No framework and no build step. The CSS below the line `/* demo page only */` styles the demo and can be deleted.

## Usage

```html
<link rel="stylesheet" href="liquid-glass-card.css">

<article class="lg" data-lg-drag tabindex="0">
  ...your content...
</article>
<nav class="lg" data-lg-flat>...</nav>  <!-- data-lg-flat: no tilt -->

<script type="module" src="liquid-glass-card.js"></script>

<!-- or by hand -->
<script type="module">
  import { liquidGlass } from './liquid-glass-card.js';
  const ctl = liquidGlass(document.querySelector('.lg'));
  // ctl.destroy() removes the listeners and resets the motion variables
</script>
```

The card needs something behind it to refract: place it over a photo, a
coloured panel or large type (the demo uses oversized words and shapes).
Without JS the card is still glass — the blur, rim and highlight are pure
CSS; the JS only adds refraction, the pointer-following highlight, tilt
and dragging.

## Options

| Option | Default | What it does |
|---|---|---|
| `--lg-tint` | 255 255 255 | RGB triplet of the glass body (use your light palette colour). |
| `--lg-alpha` | .16 | Opacity of the glass body over the backdrop. |
| `--lg-r` | 22px | Corner radius. |
| `--lg-blur` | 16px | Backdrop blur of the frosted fallback (non-Chromium). |
| `--lg-saturate` | 1.5 | Backdrop saturation of the frosted fallback. |
| `--lg-brightness` | 1.04 | Backdrop brightness of the frosted fallback. |
| `--lg-rim` | .55 | Strength of the top rim light (0 to 1). |
| `--lg-spec-size` | 240px | Diameter of the specular light spot. |
| `--lg-spec` | .34 | Strength of the specular spot (0 to 1). |
| `--lg-shadow` | inset rim set | The card shadow (inset rim lines by default, no drop shadow). |
| `--lg-tilt-x / --lg-tilt-y` | 7 / 9 (deg) | Maximum tilt toward the pointer, read by the JS per card. Set 0 to disable tilt without `data-lg-flat`. |
| `data-lg-drag` | off | Card can be dragged (pointer or arrow keys) inside its parent. Needs `tabindex="0"` for keyboard dragging. |
| `data-lg-flat` | off | No tilt (for nav bars and pills). The highlight still follows the pointer. |

Motion state is written by the JS as `--lg-mx / --lg-my` (highlight
position), `--lg-rx / --lg-ry` (tilt) and `--lg-dx / --lg-dy` (drag
offset); you normally never set those by hand.

## Behaviour (desktop, phone, keyboard, reduced motion)

- Real refraction (an SVG displacement map strongest at the edges, like thick glass) in Chromium browsers; everywhere else a frosted blur with the same rim and highlight, so it never looks broken. The filter is generated once and shared by every card on the page.
- Rim light and highlight are inset lines and a soft light spot, not drop shadows.
- Tilt only with a mouse or trackpad; touch gets the same glass without movement.
- Keyboard: a draggable card (`tabindex="0"`) moves 16px per arrow-key press and shows a visible focus outline. Links and buttons inside the card keep their own focus and are never treated as drag handles.
- Dragging is clamped to the card's offset parent, so the card cannot be pulled off its stage.
- `liquidGlass(el)` returns `{ destroy() }`: listeners are removed, the drag class and motion variables are reset. The auto-init stores the controller on the element (`el.__lg`) and never double-initialises.
- prefers-reduced-transparency: an opaque card. prefers-reduced-motion: no tilt.

## Why this tech

An SVG displacement filter inside `backdrop-filter` does the refraction (real edge bending at CSS cost, no WebGL context per card); JS generates the displacement map once and drives highlight/tilt/drag. WebGL would refract better in theory but costs a canvas, a render loop and text rasterisation problems for a card that must hold real HTML.

## Animation

- Specular highlight (trigger: pointer move over the card): a soft 240px light spot (`--lg-spec-size`) tracks the pointer exactly via `--lg-mx / --lg-my`, fading in over 0.4s. It is the main "liquid" cue alongside the refraction.
- Tilt (trigger: pointer move, fine pointers only): the card rotates toward the pointer in a 900px perspective — up to 7 degrees on X and 9 degrees on Y (`--lg-tilt-x / --lg-tilt-y`) — easing over 0.5s with the house ease-out curve `cubic-bezier(.16,1,.3,1)`. Leaving the card eases it back to flat.
- Drag (trigger: pointer down on a `data-lg-drag` card, or arrow keys while focused): the card follows the pointer 1:1 with no transition (`.is-drag`), so the background visibly bends through the glass as it moves; releasing restores the 0.5s ease.
- Refraction itself is static (a displacement map, not an animation): the background distorts at the card edges like thick glass, strongest at the rim.
- prefers-reduced-motion: tilt and the highlight fade are removed; the glass, rim and drag offset still work, with no easing. prefers-reduced-transparency: the card becomes opaque and the backdrop filter is removed entirely.

## Credits

- Look based on Apple's "Liquid Glass" design language (2025) and Sujon's own ask for premium liquid glass (Oct 27). Also see the fuller kit in [skills/liquid-glass-ui](https://github.com/zyqorbusiness-lab/best-website-designer/tree/main/skills/liquid-glass-ui).
- Rifugio Larice is a fictional hut. The background is plain type and shapes, no images.

## Licence

MIT, Zyqor Studio (Sujon Hoque). Third-party models, HDRIs and fonts keep their own licences (see the `.credit.json` file next to each, and the root `CREDITS.md`).
