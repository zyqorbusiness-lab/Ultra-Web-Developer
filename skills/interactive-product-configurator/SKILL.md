---
name: interactive-product-configurator
description: Drag-to-build and customise-your-product experiences (pizza builders, bowl builders, gift boxes, sneaker colourways, furniture finishes) - the anatomy, real photo layers cut from CC0 photos, pointer-event drag with a snap ring, tap-to-add on phones, spaced random placement and layer order, the live order ticket with an odometer, the "bake / finish" transition, honest order forms, accessibility for drag, and the QA script that drags, taps and fires.
when_to_use: "build your own pizza / bowl / box", "product configurator", "drag and drop ingredients", "customise the product", "add to cart with a live price", "interactive ordering site", any site where the visitor assembles the product
license: MIT (text and code). Demo photos: Wikimedia Commons (CC0, CC BY 2.0 and CC BY 3.0) and Poly Haven (CC0), credited in CREDITS.md.
version: 1.2.0
---

# Interactive product configurator (drag-to-build)

The pattern: a tray of real-photo ingredient bowls, the visitor drags sauce, pepperoni and basil onto a real base in a box, the product builds layer by layer, a finished state follows, and an order card sits on the right.

`examples/index.html` is the runnable part. The numbers below are from a pizza build; scale them to your product.

```
the product + its parts (section 1) -> real photo layers, cut out once (2) -> stage: base, layers, z-order (3)
   -> input: drag with snap ring (desktop), tap-to-add (phone), click/Enter (keyboard) (4) -> placement (5)
   -> live ticket (6) -> the finish transition (7) -> honest order (9) -> a11y (10) -> QA script (11)
```

`examples/index.html` is a compact working builder on the shipped photo layers (drag, click, tap, remove,
fire, reduced motion, self-tests).

---

## 0. Layout

1. **Three columns at 1440**: tray (about 30%), the product stage (about 45%, as large as the height allows:
   `min(100%, 78vh, 820px)`), the order ticket (about 25%). The product is the hero.
2. **Real drag**: pointer events with capture, a ghost of the bowl following the cursor, a dashed snap ring on the
   product that turns solid when the pointer is over it, a fly-back if dropped outside.
3. **Every landing animates**: each piece flies from the drop point to its own spot with a 35-40 ms stagger, a short
   overshoot (scale 1.06) and a drop shadow that tightens as it settles.
4. **Hover**: bowls lift 2 px and their contents shift (pointer: fine only).

### Phone parity

- **Same photos, same pieces, same finish transition** (m.html).
- **Tap to add** instead of drag (drag fights page scrolling on touch): the pieces fly from the tapped bowl to the
  product so the cause is still visible.
- Recomposed: title, product, then a horizontal tray row directly under it, all inside the first screen at 390 x 844
  (checked with `parity-check.mjs`); the ticket follows; a sticky bottom bar carries the total and the main action.

---

## 1. Anatomy

| Part | Pizza example | General rule |
|---|---|---|
| Intro | closed box, "Start your order" | optional; one tap, never a blocking loader |
| Base | real pizza base in an open box | the product photographed top-down or at the angle it is used |
| Tray | 6 bowls of real ingredients | 4-8 options; each shows the real thing, name and price |
| Build | drag onto the base, layers stack | every option is a layer with its own z-order |
| Finish | "baked" state, box closes, "Good taste. Great choice." + order number | one transition that changes the whole product, then a confirmation |
| Order | card with items | the ticket mirrors exactly what is on the product, with a live total |

Good subjects: pizza, poke/salad bowl, burger, sandwich, cake decoration, gift box, flower bouquet, cocktail,
skincare set, sneaker colourway (finish swaps instead of pieces), furniture finish (threejs skill §10).

---

## 2. Real photo layers

- Source **top-down photos** (CC0/CC BY) of the base and of each part (imagery skill §2). Example sources: a CC0
  marinara pizza shot at an angle (rectified to top-down by stretching the ellipse into a circle), a CC0 top-down
  pepperoni pizza (single slices cut out), a CC0 cherry-tomato photo on white, a CC0 basil leaf, a CC BY 3.0 mozzarella
  photo.
- Cut pieces with masks (Pillow + scipy): colour masks (red for pepperoni and tomato, near-white for mozzarella, green
  for basil), opened/closed, holes filled, the component under the centre kept, a 1.2-1.5 px feather. Distance-transform
  peaks separate touching round objects (tomatoes, mozzarella balls).
- Re-tone pieces that were lit differently (a back-lit basil leaf: mapped to a front-lit green ramp).
- Export WebP with alpha: base 1200 px (~200 KB), pieces 200-360 px (3-17 KB each). Credit every file (imagery skill §4).
- **No AI images, no code-drawn food.** If good photos do not exist, use real CC0 3D models rendered by us.

```python
def disc_sprite(im, cx, cy, r, maskfn):                 # one round piece (pepperoni) from a photo
    t = im.crop((cx - r*1.15, cy - r*1.15, cx + r*1.15, cy + r*1.15)); A = np.asarray(t).astype(float)
    yy, xx = np.mgrid[0:A.shape[0], 0:A.shape[1]]; dist = np.hypot(yy - A.shape[0]/2, xx - A.shape[1]/2)
    m = maskfn(A) & (dist < r*1.1); m = ndi.binary_fill_holes(ndi.binary_closing(m, iterations=3))
    lab, n = ndi.label(m); m = lab == lab[A.shape[0]//2, A.shape[1]//2]           # the piece under the centre
    t.putalpha(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.5))); return t.crop(t.getbbox())
```

---

## 3. The stage: base, layers, z-order

```html
<div class="board" id="board" role="img" aria-label="Your pizza: marinara base">
  <img class="board-wood" src="img/board.webp" alt="">
  <div class="pie" id="pie">
    <img class="pie-base" src="img/base.webp" alt="" fetchpriority="high">
    <div class="pie-layer" data-z="mozzarella"></div><div class="pie-layer" data-z="tomato"></div>
    <div class="pie-layer" data-z="pepperoni"></div><div class="pie-layer" data-z="basil"></div>
  </div>
  <span class="drop-ring" aria-hidden="true"></span>
</div>
```
- One absolutely positioned layer per option, in real-world order (cheese under tomato under pepperoni under basil),
  so a piece added later can still sit under an earlier one.
- Pieces are `<img>` with CSS variables: `left:var(--x); top:var(--y); width:var(--s); transform:translate(-50%,-50%)
  rotate(var(--r)) scale(calc(var(--f)*var(--m,1)),var(--m,1))`. `--f` flips half the pieces; `--m` is the melt/shrink
  factor the finish transition changes.
- Sizes as a share of the base diameter (pepperoni 12-14%, mozzarella 9.5-12.5%, tomato 8.5-10%, basil 10-12.5%).
- `aria-label` on the stage is rewritten after every change ("Your pizza: marinara base, pepperoni x2, basil").

---

## 4. Input: drag, tap, keyboard

```js
dish.addEventListener('pointerdown', (e) => { start = { x: e.clientX, y: e.clientY }; dish.setPointerCapture(e.pointerId); });
dish.addEventListener('pointermove', (e) => {
  if (!start) return;
  if (!dragging && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) { dragging = true; ghost.classList.add('is-on'); }
  if (dragging) { ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; board.classList.toggle('is-over', overPie(e.clientX, e.clientY)); }
});
dish.addEventListener('pointerup', (e) => { /* drop: add at the pointer, or fly the ghost back */ });
dish.addEventListener('click', () => { if (!dragging) addPortion(type, centreOf(dish)); });   // click, Enter, Space, tap
const overPie = (x, y) => { const r = pie.getBoundingClientRect(); return Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) < r.width / 2; };
```
- A 6 px threshold separates a click from a drag. The bowl is a real `<button>`, so click, Enter and Space all add.
- Drag only on `(hover: hover) and (pointer: fine)`; touch gets tap-to-add (no `touch-action` fights with scrolling).
- Limits are visible: a counter on each bowl ("x2"), the bowl dims at the maximum, and a message explains it.

---

## 5. Placement: spaced random, per layer

```js
function placeSpots(type, count) {
  const all = Object.values(state.portions).flat(2), same = state.portions[type].flat(), spots = []; let tries = 0;
  while (spots.length < count && tries < 900) {
    tries++; const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.70;          // sqrt = even density over the disc
    const x = Math.cos(a) * r, y = Math.sin(a) * r, minSame = 0.21 - tries / 9000, minAny = 0.1 - tries / 18000;
    if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < minSame)) continue;     // no clumps of one topping
    if (same.some((p) => Math.hypot(p.x - x, p.y - y) < minSame * 0.9)) continue;
    if (all.some((p) => Math.hypot(p.x - x, p.y - y) < minAny)) continue;          // light overlap with others is fine
    spots.push({ x, y });
  }
  return spots;
}
```
Stay inside the sauce (radius 0.70 of the base) so nothing sits on the crust. Relax the spacing as tries grow so a
third handful still finds room. A seeded random keeps a session stable.

---

## 6. The live ticket

- Lines mirror the layers ("Pepperoni x2 $6.00") with a remove button each (44 px target, `aria-label`
  "Remove one handful of Pepperoni"); remove lifts the **last** handful off with a short fade.
- Total rolls with an odometer (easeOutQuart, 600 ms; micro-interactions skill §8), tabular figures.
- The main action ("Fire it") is `aria-disabled` with a visible reason ("Add at least one topping first") instead of
  a dead grey button.
- The order form below receives the summary (hidden field + a visible line), so the order is the pizza on screen.

---

## 7. The finish transition (bake, wrap, print)

The bake, 2.6 s, one class on the stage. This table is the **shortcut the compact demo uses** (CSS filters and `--m` scale on one photo per piece). It reads as a photo filter; a build that must look like one real photo replaces the filter rows with the raw and baked photo pairs of section 8 (R4, R5, R6).

| Element | Change |
|---|---|
| Pizza | one 360° turn on the peel (`cubic-bezier(.76,0,.24,1)`) |
| Base | raw filter (`brightness(1.1) saturate(.84) sepia(.08)`) to the photo as shot |
| Mozzarella | `--m:1.32`, slight blur, lower contrast: melted |
| Pepperoni | `--m:.94`, darker, more saturated: crisped |
| Tomato / basil | darker; basil wilts |
| Board | warm glow (`box-shadow` in the accent), then off |
| Meter | "In the oven: 0-90 s at 485°C" counted during the turn |

Then a confirmation with a ticket number and two actions ("Order this pizza", "Build another"). Under reduced
motion everything switches instantly. Other products: a gift box lid closes, a bouquet is wrapped, a cake is boxed,
a sneaker gets laced; always one change that touches the whole product.

---

## 8. Realism: make it read as ONE real photo

A first build of this pizza did not look real. The pieces were
real photos, but they read as **stickers**: flat cut-outs on raw sauce, no shadow, one scale, cheese as white balls,
and a "bake" that was a CSS filter. Real photos are necessary and not enough. What fixed it, in order of impact:

| # | Rule | Why it matters | Pizza numbers |
|---|------|----------------|--------------|
| R1 | **Cut the pieces out of photos of the finished product**, not of loose ingredients | a patch cut from a real pizza already has the melt, the oil, the lighting and the camera of a pizza photo; a mozzarella ball on a white plate never will | melted mozzarella and basil cut from one CC BY 2.0 Neapolitan pizza photo; pepperoni from a CC0 pepperoni pizza |
| R2 | **One pixel scale for everything**: export every sprite at the base photo's scale and draw it at `naturalWidth * canvasWidth / basePx` | random `width: 12%` per piece is what makes a pepperoni the size of a tomato | base 2048 px (disc radius 960); pepperoni ~280 px, tomato half ~165 px, patches 210-370 px; random scale only ±15 % |
| R3 | **Two shadows per piece, multiplied, one light direction**: a soft one (silhouette blurred ~7 base px, offset down-right) and a tight contact one (~2 px) | the contact shadow is what puts a piece *on* the surface; `multiply` darkens the sauce under it the way a real shadow does, a black `drop-shadow` greys it | soft alpha .5-.75 raw, .1-.6 baked; light from top-left like the base photo |
| R4 | **A raw and a baked photo for every piece, same index**, and crossfade them during the transition | a filter cannot turn white cheese into browned melted cheese; a second real photo can. Pairing by index keeps each piece's identity | raw mozzarella = torn chunks of a real mozzarella ball, baked = melted patches (scale 1.0 -> 1.2, it spreads); pepperoni matte -> glossy, cupped, charred rim (0.92, it shrinks); tomatoes blister; basil wilts (darker, 0.9) |
| R5 | **The base has a raw and a baked state too**, made from the same photo | crossfading two different pizzas reads as a morph; the same crust taken back to pale dough reads as baking | raw = crust re-toned in LAB (L toward 222, chroma x0.4); baked = the real leopard-spotted crust, sauce V x0.8 |
| R6 | **Melt and oil are a tinted soft silhouette under the piece** (`multiply`, golden for cheese, orange for pepperoni), only in the baked state | real pepperoni lets out orange fat and melted cheese runs golden at its edge; this one pass "sinks" the pieces into the pizza | oil alpha .55 x bake progress, silhouette scaled 1.22 |
| R7 | **Scatter inside the sauce, never on the crust**: centre limit = sauce radius - piece radius x 0.9, spacing per type, mirrored + any rotation | a piece on the cornicione is the fastest way to look fake | sauce edge 0.755 of the pie box half-width |
| R8 | **Grade the whole pie once at the end** (one soft-light pass in a warm colour, clipped to the disc) | photos from 4 different cameras need one light to look like one photo | `soft-light`, rgb(255,176,96), alpha .16 x bake |
| R9 | **The oven is light, not a filter**: a warm soft-light swell while it bakes, then steam | steam is the "it's hot, it's real" cue in every food reel | glow alpha sin(pi p) x .55; steam = 1-2 puffs / 70 ms for 14 s, alpha .05-.11, rising 0.42 of the stage |

How to build it (the demo's script in `examples/index.html` is a small version of this):

1. **Render the product on a `<canvas>`** sized `cssWidth x min(devicePixelRatio, 3)` on desktop (no cap below the
   screen's real density: desktop gets the full 2048 px base), keep a plain `<img>` of the raw base underneath as the
   LCP element and no-JS fallback. Redraw only on change (`requestAnimationFrame` while something animates, then stop).
2. **Shadows without `ctx.filter`** (Safari support is patchy): draw the sprite at 1/blur size, fill `source-in` with a
   warm dark brown `rgb(58,34,22)`, and draw that tiny canvas back up at full size; the browser's smoothing is the blur.
   Make it once per sprite at load.
3. **Cut-outs**: rectify the source to top-down (fit the disc, scale it to a circle), then cut each piece with a
   colour mask *times* an organic blob mask (low-frequency radius noise), feather 6-11 px. Colour mask examples that
   worked: melted cheese `smoothstep(G/R, .56, .74) * smoothstep(V, 110, 160)`, basil `G - R > 8 and G - B > 10`.
   Clone-stamp (shifted copy + feathered mask) to remove unwanted bits from a base; Telea inpaint smears on texture.
4. **Torn fresh mozzarella** = a real mozzarella ball photo masked with an irregular blob (angle noise at 24 and 180
   samples), contrast x1.45 around the median, rim darkening over the outer 12 px, light from top-left, a few wet
   highlights where the photo is already brightest. Flat white blobs read as paper.
5. **Judge at 2x on a crop, and at phone size.** A colour that looks fine on a sprite sheet can turn pink at 390 px
   (glossy pepperoni averages toward pink); tame highlights rather than shifting hue (hue shifts went cartoon orange).

Don't:
- don't use CSS `filter` to fake a bake in a real build (the compact demo does, as a labelled shortcut) (`brightness/saturate/blur` on each piece) - it reads as a photo filter;
- don't place pieces at a random % width - it breaks R2;
- don't let the melted size decide placement late: compute the placement radius from the *largest* (baked) size;
- don't draw steam over the product at more than ~.1 alpha - it washes the photo out (.22 did);
- don't ship a CC BY photo without title, author, licence and link visible on the page (the demo footer does this).

Checklist (realism):
- [ ] every piece cut from a photo of the finished product, at the base's pixel scale
- [ ] soft + contact shadow, multiplied, light direction matches the base photo
- [ ] raw and baked photo per piece, crossfade; base raw/baked from the same photo
- [ ] nothing on the crust; random rotation, mirror, scale +-15 %
- [ ] steam/glow off with `prefers-reduced-motion` (bake is instant)
- [ ] screenshot raw, mid-build and baked at 1440 and 390; a stranger would say "that's a real pizza"

## 9. Honest ordering

Concepts say so: "Concept: not sent" success state, a note under the button, fictional brand labels . Real client sites connect the summary to the order system and keep the same states (loading,
success, error) from the micro-interactions skill.

---

## 10. Accessibility for drag interfaces

- Drag is never the only way: every option is a button (WCAG 2.2 SC 2.5.7 Dragging Movements).
- The stage's `aria-label` and the ticket (a list) describe the result; the total is in a live region.
- Focus stays on the bowl after adding; after the finish, focus moves to the confirmation's first action.
- Pieces are decorative (`alt=""`); the meaning lives in the ticket.
- Reduced motion: no flights, no turn, instant state changes.

---

## 11. QA (drag, tap, fire)

A Playwright script written per project (`skills/qa-harness` is the runner): desktop drags the first bowl onto the base with `mouse.down/move/up`,
clicks the others, fires, screenshots each state; phones tap the bowls and the sticky "Fire it". Assert the piece
count per layer, the total, the fired state, the summary text, and 0 console errors. The shipped demo's self-tests add three handfuls, then assert the
piece count (14 pepperoni), the total (17.50), that no piece lands outside the sauce, that remove works, and that Fire
enables and disables honestly.

---

## 12. Tiers

| | NORMAL | ADVANCED | PREMIUM |
|---|---|---|---|
| Options | 3-4, tap/click to add | 4-6, drag + tap, remove | 6-8, drag with snap ring, flights, limits, presets |
| Visuals | product photo + overlay pieces | cut-out real pieces, layers | art-directed photo set or real 3D, finish transition |
| Ticket | total | live lines + odometer | lines, remove, summary into the order form, confirmation number |
| Finish | none | simple state change | full transition (bake/wrap) with timing, sound optional |

---

## 13. Do and don't

| Do | Because |
|---|---|
| Use real photos (or real 3D) of the real parts | real assets beat drawn ones |
| Give every option a button as well as drag | phones, keyboards, WCAG 2.5.7 |
| Keep a layer per option in real-world order | believable stacking |
| Mirror the product exactly in the ticket | trust |
| Make the finish touch the whole product | it reads as a moment, not a toast |

| Don't | Because |
|---|---|
| Draw food with CSS or generate it with AI | the cheap look |
| Drop pieces in clumps or on the crust | looks random, not made |
| Hide limits or disable silently | dead-button feeling |
| Use drag on touch screens | it fights scrolling |
| Copy the reference site's footage or layout pixel for pixel | credit the idea, build your own |

---

## 14. Pre-ship checklist

- [ ] Every photo/piece credited; CC BY authors visible on the page.
- [ ] Drag (desktop), click/Enter (keyboard) and tap (phone) all add; remove works.
- [ ] Pieces spaced, inside the sauce/product, in layer order; sizes look real at 1440 and 390.
- [ ] Ticket mirrors the product; total animates; main action explains when disabled.
- [ ] Finish transition, then confirmation with focus moved; reduced motion instant.
- [ ] Phone: product + tray in the first screen at 390 x 844; sticky total bar; 360 x 740 checked.
- [ ] Interaction QA script: counts, total, fired, 0 errors at 1440 / 390 / 360.

## 15. Files

| File | What |
|---|---|
| `examples/index.html` | compact builder on the shipped photo layers: drag, click, tap, remove, fire, reduced motion, self-tests; checked at 390 px on 8 Dec 2026 (no horizontal scroll, no failed requests, tap path adds layers) |

## Sources

- Photo credits for the demo: [CREDITS.md](CREDITS.md) and the `.credit.json` next to each file.
- W3C WCAG 2.2 SC 2.5.7 Dragging Movements, 2.5.8 Target Size; MDN Pointer Events (`setPointerCapture`), Web Animations API.
