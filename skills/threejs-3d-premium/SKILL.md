---
name: threejs-3d-premium
description: Premium 3D on the web with three.js - when 3D earns its place, a real or cleaned-up model instead of a generic placeholder (sourcing, licences, optimisation), renderer defaults (ACES/AgX, exposure, colour space, DPR), HDRI image-based lighting plus a key/rim rig, PBR materials that look real (clearcoat, transmission, sheen, anisotropy), contact shadows, camera framing for desktop and portrait phones, scroll-driven camera beats, the finish studio configurator, post-processing, render-on-demand and pausing, the no-WebGL poster, and the five-chapter product arc. Desktop at maximum quality, phone with the same model compressed. Tested demo: a vase built in code, lit by a CC0 HDRI.
when_to_use: "add a 3D model", "three.js hero", "product turns with scroll", "make the 3D look real / premium / less fake", "lighting looks flat", "model looks plastic", "3D on mobile", "configurator / swatches", any WebGL scene on a website
license: MIT (text and code). The demo HDRI is CC0 (Poly Haven); three.js is MIT.
version: 1.1.0
---

# Premium 3D with three.js

Cheap 3D on websites looks the same everywhere: a grey torus knot, a wireframe icosahedron, a field of glowing
particles, flat lighting, a model floating with no shadow. One house rule kills all of it at once: **a real, premium-looking model (client's own, CC0/CC-BY credited, or a generated or code-built one cleaned up to the same bar), never a generic placeholder**, and **the phone gets the same model**.
The strongest 3D work is *a real object, lit like a photo, doing one thing.*

```
does the idea need 3D? (section 1) -> source a real model + licence (2) -> optimise once for both devices (3)
   -> renderer defaults (4) -> HDRI + rig (5) -> materials (6) -> contact shadow (7) -> camera + framing (8)
   -> scroll beats / configurator (9-10) -> performance + pausing (11) -> poster fallback (12) -> QA (14)
```

`examples/index.html` is a working stage built on these rules: a vase built in code (a lathe profile), a CC0 studio
HDRI, ACES tone mapping, key + rim lights, a soft contact shadow, three scroll-driven camera beats, a finish studio
with real buttons, real loading progress, pause off-screen and when the tab is hidden, and a poster when WebGL is
unavailable. It runs inside this repo (the example's import map loads three.js r187 from the repo copy in `vendor/three/`).

---

## 0. Desktop quality bar

On desktop:

1. **`renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`**: full retina sharpness, antialias on.
2. **The highest texture set** the model ships with (2K-4K for the hero), 1K HDRI or larger for reflections.
3. **Shadows on, soft** (PCFSoft or a baked contact shadow), physical materials (clearcoat, transmission) where the
   object has them, post-processing (SMAA or MSAA, subtle bloom only on real highlights) if it improves the image.
4. **60 fps at 1440 x 900** with all of the above. If it drops, remove waste (draw calls, overdraw, oversized
   shadow maps, rendering when nothing changes), never quality.

### Phone parity (same models, same quality, compressed)

- **The same GLB file** (meshopt geometry + WebP/KTX2 textures make it small enough for both). Never a decimated
  "mobile mesh".
- DPR capped at 1.5-2 on phones; shadow map 1024 instead of 2048 if the frame budget needs it; same HDRI.
- **Portrait framing**: compute the camera distance from the model's bounding sphere and the portrait aspect, so the
  object fills the phone frame like it fills the desktop (section 8).
- Lazy-load the stage when it nears the viewport; pause when off-screen.
- A static poster only when WebGL fails or the visitor asked for reduced motion: never the phone default.

---

## 1. Does this site need 3D?

Use 3D when the idea needs the visitor to **see an object from several sides, take it apart, change its finish, or
travel through a space**. Otherwise a great photograph is better and lighter (house rule: *"the simplest technique that
can produce the desired result... a simple scene executed brilliantly is better than a complicated scene executed
badly"*).

| Need | Technique |
|---|---|
| One object, one turn | scroll-scrubbed video of our own render (scroll-video-hero skill) or a live model |
| See all sides, change finish | live three.js model + finish studio |
| Take it apart | live model with separable parts (check the asset has them) |
| Travel through a world | pre-rendered flight scrubbed by scroll (motion skill §7) |
| Decorative background | **no 3D**: it is the AI look |

---

## 2. Getting a model (nothing is bundled; make or fetch one per project)

This repo ships no 3D model files (this repo's rule). For each project, get the model the project needs, in this order:

1. **The client's own product** (scan or CAD export). Best for PREMIUM.
2. **A free AI generator, from a photo or concept image of the object.** Free browser tools (none of these were tested; read each site's own terms and limits before relying on it):

| Tool | Link | Note |
|---|---|---|
| Hyper3D | https://hyper3d.ai | free tier; limits change, read the site's page |
| imageto3d.com | https://imageto3d.com | free tier; limits change, read the site's page |
| TRELLIS.2 (Hugging Face Space) | https://huggingface.co/spaces/microsoft/TRELLIS.2 | shared Space, can queue; limits change, read the Space page |
| Meshy | https://meshy.ai | free plan of 100 monthly credits; assets from the free plan are CC BY 4.0 (commercial use with attribution), per https://www.meshy.ai/pricing read 8 Dec 2026; credit the generator |

   Not planned without the hardware: TRELLIS local (https://github.com/microsoft/TRELLIS; its README asks for an NVIDIA GPU with at least 16 GB of memory) and Hunyuan3D 2.1 local (https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1; its README lists 10 GB VRAM for shape, 21 GB for texture, 29 GB for both; both read 8 Dec 2026). TRELLIS.2, the model behind the Hugging Face Space above, may need different hardware: see its README.
   Treat the result as a raw mesh. Check the generator's terms for commercial use before a client delivery, then clean it up: fix scale and pivot, cut stray geometry, reduce triangles, rebuild or fix materials as PBR, and run the optimise step (section 3 and `model-optimisation-phone`). Write the generator and date in the credit file. A generated mesh that still looks melted or plastic is not shipped; try another generator or build it in code.
3. **Build it in code or Blender** for simple or stylised objects (lathe, extrude, instancing; see section 18 and `motion-graphics-blender`). It must still look real: bevels, real materials, a contact shadow.
4. **Download a free licensed model** from the sources below, only when the project needs a specific real-world object.

Free licensed sources:

| Source | Licence | Notes |
|---|---|---|
| Poly Haven models (https://polyhaven.com/models) | CC0 1.0 | photogrammetry quality, PBR textures up to 8K, glTF download |
| Khronos glTF Sample Assets (https://github.com/KhronosGroup/glTF-Sample-Assets) | per model (`metadata.json`): many CC0/CC-BY 4.0 | **leave out** models with non-free parts: DamagedHelmet (CC-BY-NC part), Sponza (CryEngine agreement), Stanford dragons, Duck (SCEA), VirtualCity, BrainStem; paint out Khronos/UX3D/Cesium logos |
| Smithsonian 3D (https://3d.si.edu) | CC0 for items marked so | museum scans, check each item |
| Sketchfab (downloadable, CC-BY or CC0) | per model | read the licence on the model page; CC-BY needs the exact attribution; "Editorial" or NC licences are not for client sites |
| A client's real product | theirs | the best option for PREMIUM: a scan or CAD export |
| Our own modelling | own work | for simple objects; must still look real (materials, bevels) |

Rules: write a credit file next to every model (`model.glb.credit.json`: title, author, source URL, licence, licence
URL, attribution, changes, date). Paint out maker logos and text on scans and replace them with the fictional brand
mark. Generated and code-built models are allowed (this repo's rule). What stays banned is the generic placeholder hero: the procedural torus-knot + icosahedron +
1,200-particle scene with no connection to the brief.

---

## 3. Optimise once, ship the same file to both devices

```bash
# gltf-transform (MIT). Never the bare `optimize` command: its defaults simplify and join geometry, merge
# materials and lossy-compress the normal maps too (banned in model-optimisation-phone section 2). The safe recipe:
bash skills/model-optimisation-phone/starter/recipe.sh in.glb out.glb   # or starter/optimise.mjs for guards + report + budget
npx @gltf-transform/cli inspect out.glb      # triangles, draw calls, texture sizes, extensions
```

Budgets that hold up (same file desktop and phone): hero model 150-900 KB as GLB after
meshopt + WebP; 20k-200k triangles for a detailed scan (a clean scan of that size holds up full-screen); under 30 draw calls per scene. For heavy scans, decimate with a normal-map bake rather than
dropping below what reads at full-screen. The [`model-optimisation-phone`](../model-optimisation-phone/) skill has the
full pipeline and side-by-side proof renders.

Loader setup (meshopt and KTX2 decoders self-hosted, no CDN):

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
const manager = new THREE.LoadingManager();
manager.onProgress = (url, loaded, total) => setProgress(loaded / total);   // REAL progress, never a fake timer
const gltf = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder);
```

---

## 4. Renderer defaults

```js
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
const coarse = matchMedia('(pointer: coarse)').matches;
renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.75 : 2));     // desktop: full 2x
renderer.outputColorSpace = THREE.SRGBColorSpace;                          // default since r152; set it anyway
renderer.toneMapping = THREE.ACESFilmicToneMapping;                        // or THREE.AgXToneMapping for less hue shift
renderer.toneMappingExposure = 1.0;                                        // tune per HDRI: 0.8-1.3
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
// Colour pipeline: textures that are seen (albedo, emissive) get texture.colorSpace = THREE.SRGBColorSpace; data maps
// (normal, roughness, metalness, AO) stay NoColorSpace. UI-like materials that must keep exact colours: material.toneMapped = false.
// Never apply tone mapping twice (renderer plus your own shader or post pass). Palette first, then grade the 3D to it (colour-systems).
```

| Setting | Value | Why |
|---|---|---|
| Tone mapping | ACES Filmic or AgX | film-like highlight roll-off; linear output looks like a game engine from 2008 |
| Exposure | 1.0 start, about 1.2 for a hero; tune by eye per HDRI | the HDRI decides brightness |
| Colour space | sRGB output, sRGB colour textures, linear data textures (normal, roughness) | wrong spaces = washed-out or crushed colours |
| DPR | min(dpr, 2) desktop; 1.5-2 phone | sharpness without 3x/4x fill cost |
| Clear colour | transparent (`alpha: true`) over the page canvas colour | the scene sits in the page palette, not a black box |

---

## 5. Lighting: HDRI + a rig, one logic for the whole site

```js
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
const pmrem = new THREE.PMREMGenerator(renderer);
const hdr = await new HDRLoader().loadAsync('studio_1k.hdr');
scene.environment = pmrem.fromEquirectangular(hdr).texture;   // reflections + diffuse light for every PBR material
hdr.dispose(); pmrem.dispose();
scene.environmentIntensity = 1.0;                             // r163+; balance against the rig

const key = new THREE.DirectionalLight(0xfff4e6, 2.2);  key.position.set(3, 4, 2);  key.castShadow = true;
key.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048); key.shadow.radius = 6; key.shadow.bias = -0.0005;
const rim = new THREE.DirectionalLight(0xdfe9ff, 1.4);  rim.position.set(-3, 2, -3);  // separates the silhouette from the page
scene.add(key, rim);
```

Rules (house rule): define key, rim, ambient (the HDRI), accent, shadow direction, intensity and contrast
**once** and keep it across every scene; the DOM's own highlights (glass edges, type shadows) come from the same
direction. Warm key + cool rim is the classic product look. Studio HDRIs for products, interior/outdoor HDRIs only
when the object belongs in that place. Never light with a single ambient light (flat, plastic).

One shared look per site (scroll-world's "style preamble", translated): the same HDRI, rig, tone mapping, material
palette, lens and grade for every scene, so separate scenes read as one world.

---

## 6. Materials that look real

Scans come with good PBR textures; keep them. When you author or tweak:

| Surface | Material settings (MeshPhysicalMaterial) |
|---|---|
| Lacquer, car paint, piano black (not pure black: use the palette's deep colour) | `metalness 0, roughness 0.35, clearcoat 1, clearcoatRoughness 0.04` |
| Brushed metal | `metalness 1, roughness 0.3, anisotropy 0.6, anisotropyRotation` along the brush direction |
| Polished metal | `metalness 1, roughness 0.08`; needs a good HDRI or it looks grey |
| Glass | `transmission 1, thickness 0.5, ior 1.5, roughness 0.02, attenuationColor` tinted from the palette |
| Ceramic glaze | `roughness 0.2-0.35, clearcoat 0.6, clearcoatRoughness 0.15` |
| Fabric, velvet | `roughness 0.9, sheen 1, sheenRoughness 0.5, sheenColor` |
| Skin, wax, soap | `transmission 0.2-0.4, thickness 1` (cheap subsurface look) |

Never "clay" grey on a hero (a mistake seen on real projects). Colour accents in the model come from the site's three colours
(colour-systems skill): one part in the accent, the rest true to the material.

---

## 7. Contact shadow: grounding the object

Every grounded object needs a soft shadow where it touches (house rule: *"contact shadows... Do not make objects look
like they were pasted on top"*).

```js
const ground = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.ShadowMaterial({ opacity: 0.22 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = box.min.y; ground.receiveShadow = true; scene.add(ground);
model.traverse((o) => { if (o.isMesh) o.castShadow = true; });
```
Alternatives: a baked AO plane (a blurred dark ellipse texture under the object, zero runtime cost), or a
render-target contact shadow (blurred depth from below) for moving objects. Floating objects (product in a world,
product-in-a-scene) still get a soft shadow below them that grows and fades with the float height.

---

## 8. Camera and framing (desktop and portrait)

- **Product lens**: FOV 25-35° (less distortion, the "telephoto" look of product photography). Interiors 45-60°.
- **Frame from the bounding sphere**, so any model and any aspect is framed the same:

```js
function frame(camera, object, fill = 0.72) {             // fill = share of the frame the object occupies
  const sphere = new THREE.Box3().setFromObject(object).getBoundingSphere(new THREE.Sphere());
  const vfov = THREE.MathUtils.degToRad(camera.fov);
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
  const fov = Math.min(vfov, hfov);                       // portrait phones: the horizontal FOV is the tight one
  const dist = sphere.radius / Math.sin(fov / 2) / fill;
  camera.position.copy(sphere.center).add(new THREE.Vector3(0, sphere.radius * 0.25, dist));
  camera.near = dist / 100; camera.far = dist * 10; camera.updateProjectionMatrix(); camera.lookAt(sphere.center);
  return { center: sphere.center, dist };
}
```
- **Compose for the centre** (scroll-world T18): keep the subject centred with headroom; nothing essential at the
  edges; the same rule makes 16:9 and 9:16 renders both work.
- Camera grammar by idea (unique-idea skill §4): product = slow half-orbit; interiors = steadicam; industrial = low lateral track; travel = rise and reveal; food = push in on the hands. The full table is the unique-idea skill's section 4.

---

## 9. Scroll-driven camera beats (the five-chapter product arc)

House rule: a fixed full-viewport canvas synced with Lenis and ScrollTrigger
(scrub 1.2), about 500vh in five chapters:

| Chapter | Camera / object | UI |
|---|---|---|
| 1 Silhouette | object dark against rim light, oversized type behind it | headline only |
| 2 Orbit | 90° orbit, macro on the material | a glass HUD card with one spec |
| 3 Exploded | parts separate along their axes | 1px SVG leader lines to labelled parts |
| 4 Finish studio | pinned; swatches change material and studio light | swatch buttons |
| 5 Spec sheet | object settles, smaller | spec ledger + sticky reservation bar |

Implement beats as **keyframes on one progress value** (0-1), eased per segment, so scrolling backwards plays the
story backwards:

```js
const beats = [ { p: 0, az: -0.6, el: 0.15, d: 1.0 }, { p: 0.5, az: 0.9, el: 0.35, d: 0.75 }, { p: 1, az: 2.4, el: 0.1, d: 1.1 } ];
const ease = (t) => 1 - Math.pow(1 - t, 3);
function cameraAt(progress) {
  let i = 0; while (i < beats.length - 2 && progress > beats[i + 1].p) i++;
  const a = beats[i], b = beats[i + 1], t = ease((progress - a.p) / (b.p - a.p));
  const lerp = (x, y) => x + (y - x) * t;
  return { az: lerp(a.az, b.az), el: lerp(a.el, b.el), d: lerp(a.d, b.d) };
}
```
Seams between chapters: never reverse direction across a beat boundary (scroll-world T6); ease into a slow constant
drift at the end of each beat.

---

## 10. The finish studio (configurator)

Swatches that change the material **and** the light. Real `<button>`s with `aria-pressed`, labels, keyboard
focus; the change animates over 600-700 ms on the settle curve; the page's colour tokens can flood with the finish
(colour-systems §9).

```js
const finishes = { glaze: { color: 0xffffff, roughness: 0.25 }, clay: { color: 0xd9a58a, roughness: 0.6 }, celadon: { color: 0xb9d3c4, roughness: 0.18 } };
function setFinish(name) {
  const f = finishes[name]; const to = new THREE.Color(f.color);
  model.traverse((o) => { if (!o.isMesh) return; const m = o.material; const from = m.color.clone(), r0 = m.roughness; let t0 = null;
    const step = (now) => { t0 ??= now; const k = Math.min(1, (now - t0) / 650), e = 1 - Math.pow(1 - k, 4);
      m.color.lerpColors(from, to, e); m.roughness = r0 + (f.roughness - r0) * e; requestRender(); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); });
}
```

---

## 11. Performance without lowering quality

- **Render on demand**: render when the camera, a material or the scroll changed; stop the loop when idle.
- **Pause off-screen and in hidden tabs**: `IntersectionObserver` on the canvas; `document.visibilitychange`.
- **One renderer per page** (scissor viewports if several views).
- **Lazy-create**: import three.js and the loaders when the stage is about 1 viewport away (dynamic `import()`).
- **Instancing** for repeats (`InstancedMesh`), merged static geometry, texture atlases.
- **Dispose** geometries, materials, textures and the PMREM target on teardown.
- Budgets: draw calls under 30 per scene (the section 3 budget; split a heavier scene before raising it), textures 2K for heroes (4K only for a macro chapter), shadow map 2048 desktop.
- Measure: `renderer.info.render.calls`, `renderer.info.render.triangles`, Performance panel at 1440 and a 4x CPU
  throttled 390 run.

---

## 12. The no-WebGL poster (never a blank canvas)

```js
function webglOK(){ try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; } }
if (!webglOK() || matchMedia('(prefers-reduced-motion: reduce)').matches) stage.classList.add('is-poster');   // show <img class="poster">
```
The poster is **our own render of the same model** (same lighting, same framing), saved as WebP for desktop and a
portrait one for phone. house rule: *"Disable WebGL... pass if a static image or simple layout appears. No blank
screen."* Under reduced motion you may keep the live model static (no auto-rotation, no scroll camera) instead of the
poster; both are acceptable.

---

## 13. Post-processing and shaders (sparingly)

- Post-processing (EffectComposer, or pmndrs `postprocessing`): SMAA/MSAA for crisp edges; bloom only on real
  emissive highlights (threshold above 1.0); a subtle vignette; film grain matches the page grain (colour skill §7).
  Every pass costs a full-screen draw: verify 60 fps after each.
- Shader portals and liquid backdrops belong to ADVANCED sites where the effect is the point, tinted
  from the site's three colours, paused off-screen, never the default hero. Chromatic aberration subtle or none.
- Banned: decorative particle fields, glowing orbs, wireframe shells, constant pulsing.

---

## 14. Tiers

| | NORMAL | ADVANCED | PREMIUM |
|---|---|---|---|
| 3D | none, or one light model (<= 400 KB) | real model tied to scroll or drag; or a scrubbed render | detailed scan/authored model that holds a close-up crop |
| Lighting | RoomEnvironment or 1K HDRI, ACES | 1K HDRI + key/rim, contact shadow | art-directed HDRI + rig, day/night if used, contact shadow, shared light with DOM |
| Materials | as shipped | tuned PBR | clearcoat/transmission/sheen/anisotropy where the object has them |
| Motion | gentle turn on scroll | 3-4 camera beats, pinned | five-chapter arc, exploded view, finish studio |
| Post | none | SMAA | SMAA + subtle bloom on real highlights, grain |
| Phone | same model | same model, portrait framing | same model, portrait framing, side-by-side proof |
| Budget (own files) | <= 1.5 MB | <= 3 MB | <= 8 MB after a finished poster |

---

## 15. Do and don't

| Do | Because |
|---|---|
| Use a real scanned or authored model with a credit file | house rule: real assets; it looks real because it is |
| Light with an HDRI plus a key and a rim | reflections + shape + separation |
| Ground every object with a contact shadow | otherwise it floats like a sticker |
| Frame from the bounding sphere for each aspect | the phone gets the same composition |
| Drive progress from real loading | house rule: no fake "97%" |
| Render on demand and pause off-screen | 60 fps where it matters, cool phones |

| Don't | Because |
|---|---|
| Torus knots, icosahedra, particle fields as heroes | the code-made AI look |
| Grey clay or default MeshStandardMaterial grey | lifeless, reads unfinished |
| A separate low-poly mobile model | phone = same quality |
| Linear tone mapping with no environment | flat, game-like, wrong colours |
| An auto-rotating model that never stops | an endless loop (house rule) |
| A blank canvas when WebGL fails | house rule |

---

## 16. Pre-ship checklist

- [ ] The model is real, credited (`.credit.json` + visible credits), logos painted out.
- [ ] `gltf-transform inspect`: triangles, draw calls, texture sizes noted; same GLB on phone and desktop.
- [ ] ACES (or AgX), sRGB output, exposure tuned; HDRI environment set; key + rim lights; contact shadow.
- [ ] Materials match the real surfaces; no grey clay.
- [ ] Framing from the bounding sphere checked at 1440 x 900, 390 x 844 and 360 x 740.
- [ ] Loading progress is real; a finished poster shows until the first frame renders.
- [ ] Render on demand; paused off-screen and on hidden tabs (check with the Performance panel).
- [ ] No-WebGL and reduced-motion runs show the poster or a static model, never a blank canvas.
- [ ] Finish swatches are buttons with labels, focus and `aria-pressed`.
- [ ] 60 fps desktop; >= 45 fps on a throttled phone run; 0 console errors or shader warnings at all three sizes.

## 17. Files

| File | What |
|---|---|
| `examples/index.html` | the stage: a vase built in code, CC0 HDRI, ACES, rig, contact shadow, bounding-sphere framing, three scroll beats, finish studio, real progress, pause/resume, poster fallback, self-tests |


## 18. Technique: a product modelled in code, driven by scroll
Brief for this technique: a launch page for a fictional product (three keys, a knurled dial, a light bar), desktop with no compromise and a phone page that tells the same story. The product is about 110 lines of model code and the page about 155 lines of scroll code; no downloaded model.

### Why model it in code
- A fictional product has no scan to download, and code gives exact control of every part.
- Every part is a separate mesh with a name, so the story (take it apart, press a key, turn the dial, change the light) is just moving named meshes.
- The whole model costs about 25 KB of JavaScript. No GLB, no decoder, nothing to compress.

### Building blocks that read as real
| part | geometry | material | the detail that sells it |
|---|---|---|---|
| case | `RoundedBoxGeometry(w, h, d, 6, r)` | `MeshPhysicalMaterial` metalness 0.78, roughness 0.48, clearcoat 0.2 | rounded radius ~4 % of width; a hard box reads as a render |
| top plate | thin rounded box | metalness 0.55, roughness 0.5, a lighter warm grey | a different roughness from the case so the seam shows |
| switches | small boxes, sunk mostly below the plate | plastic, roughness 0.6 | visible only in the exploded view |
| keycaps | `RoundedBoxGeometry` with a 0.6 mm dish pushed into the top vertices | `MeshPhysicalMaterial` roughness 0.66-0.72 with a little `sheen` (0.2) for PBT-like plastic | cap bottoms just above the plate; caps floating over visible switch housings read as toys |
| dial | `CylinderGeometry` with 96 segments | metal with a **canvas normal map** for the knurl | knurl drawn as a height field, then converted to a tangent normal map; `normalScale` 0.2, not 0.5 (a deep knurl looks like mesh fabric) |
| light bar | thin rounded box, `MeshPhysicalMaterial` with `transmission` 0.55 and emissive | emissive colour + intensity animated | change the emissive colour and a matching `PointLight` (in front, low) together, so the light also lands on the table |
| shadow | one plane with a 256 px canvas radial gradient | `MeshBasicMaterial`, transparent, depthWrite false | no shadow maps; the soft contact patch is what grounds it |

### Explode by data, not by hand-written tweens
Each layer group (caps, switches, pcb, case) stores its rest height in `userData.y0`. One eased value per layer, staggered so the stack opens top-down:
```js
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lift = (i) => ss(0.15 + i * 0.08, 0.6 + i * 0.08, ex);    // ex = progress through the #explode section
L.caps.position.y     = L.caps.userData.y0     + 2.6 * lift(0);
L.switches.position.y = L.switches.userData.y0 + 1.6 * lift(1);
L.pcb.position.y      = L.pcb.userData.y0      + 0.4 * lift(2);
```
The case stays put, so the eye has an anchor. The layer names are an HTML list beside the canvas whose items light up with the same `lift` values (no 3D text).

### Camera: one keyframe per section, eased between them
```js
const K = {
  hero:    { pos: V(14, 12, 24),   tgt: V(0, 0.8, 0),  sx: 0.2,  sy: 0.02 },
  explode: { pos: V(24, 11, 19),   tgt: V(0, 2.4, 0),  sx: 0.21, sy: 0 },
  keys:    { pos: V(6, 21, 21),    tgt: V(-0.6, 1.2, 0), sx: 0.17, sy: 0 },
  dial:    { pos: V(19, 13, 15),   tgt: V(2.2, 1.4, 0), sx: 0.21, sy: 0 },
  light:   { pos: V(0.01, 40, 11), tgt: V(0, 0, 0.6),  sx: 0.21, sy: 0 }
};
```
Each frame: find the active section and the previous one, blend the two keyframes by the section's progress, then lerp the live camera towards the blend (factor 0.12 per frame; 1 under `prefers-reduced-motion`).

**Framing rule: shift the picture, never the look direction.** A common mistake is to put the model on the right by aiming the camera at a point left of the model (`tgt.x = -8`). In the top-down light shot that rolled the whole product about 20 degrees, and in close shots it pushed the pad off the edge. The fix is a screen-space shift:
```js
cam.position.copy(pos); cam.lookAt(tgt);               // tgt = the part you are talking about
cam.setViewOffset(innerWidth, innerHeight, -sx * innerWidth, -sy * innerHeight, innerWidth, innerHeight);
```
`sx = 0.2` moves the product a fifth of the screen to the right, leaving the left for copy. Interpolate `sx`/`sy` like the camera. Remember `clearViewOffset()` if a section wants the model centred.

### Phone: same story, different distance
A portrait screen has about half the horizontal field of view. Copying the desktop camera cropped the pad on every section. Starting values (tune per model):
- multiply each camera position by **1.9** (hero, explode) or **1.7** (close sections);
- `sx = 0`, `sy = -0.2`: the product sits in the top half, the copy card in the bottom half;
- check the phone at 390 and 360 px; the 360 shot is where a tight crop shows first.

### The CLS trap in a canvas page
A page whose canvas never moves can still score a bad CLS. The cause: inline `<svg>` icons with only a `viewBox` render at full container width for one frame before the CSS arrives, then collapse, and the hero section shifts by its full height. Two fixes, both needed:
- give every inline SVG a `width` and `height` attribute;
- load the shared kit CSS as render-blocking `<link>`s in the head, not injected by JavaScript.
Then measure CLS at 1440, 390 and 360 (the shift sources are listed by `performance-desktop-max-and-mobile`).

### Poster from the real scene
The poster (shown before WebGL starts, and as the no-WebGL fallback) must be the same model, not a mock-up. Open the page headless at 1600 x 1000, wait for the first frames, hide everything except the canvas (`document.querySelectorAll('body > *:not(.tp-stage)').forEach(e => e.style.visibility = 'hidden')`), screenshot, save WebP q82. Give it a `.credit.json` that says "own render".

### QA to run on every build
- section-by-section screenshots at 1440 and 390 in one contact sheet (catches cropped close-ups and a rolled top-down shot);
- CLS with the shift sources listed (catches the SVG flash);
- a run with reduced motion at 360 px, clicking the finish and light buttons;
- console errors and failed requests: none, locally and on the live host.

### DOM-anchored scroll camera

Use one fixed full-screen transparent canvas. Each frame, read the rect of a DOM anchor: the hero stage for state A, the colour disc in the next section for state B. Turn its centre and size into world units at z=0 (`visH = 2·d·tan(fov/2)`). Then lerp position, scale and quaternion between A and B by section progress. The 3D lands exactly on the layout's slot at 1440, 390 and 360 without any per-breakpoint numbers. After landing, a second progress value orbits the object round its side (camera feel), driven by the anchor's scroll. Hide the canvas and stop rendering once both anchors are off screen. Reduced motion: snap to A or B (no flight) and turn off idle spin.

## 19. Known glass pitfalls

Observed on a glass-lens scene (a real glTF frame, a procedural tortoiseshell shader, a lens slider over a photo). Each was found on a screenshot; confirm on your own scene before relying on it.

| Problem seen | Cause | Fix that worked |
|---|---|---|
| Clear lenses looked milky grey on the paper canvas | ACES tone-maps the transmitted colour, but a `scene.background` colour is not tone-mapped, so paper seen through glass is darker than paper around it | `renderer.toneMapping = THREE.NeutralToneMapping` for product-on-paper scenes with glass |
| The street photo never appeared inside the lenses (lenses went dark) | three.js renders **only opaque objects** into the transmission pass; a `transparent: true` plane is skipped | keep the plane opaque; fade it in and out with a paper-coloured transparent veil in front of it (the lenses keep seeing the street while the veil fades) |
| Sun lens was pure black | both lens surfaces (outer + inner shell) were tinted, so the tint multiplied twice; and hex colours are sRGB, so `#27302a` is about 2% in linear light | tint the outer surface only; pick the tint by its linear value (`#56665b` is about 10% through, like a real category-3 sun lens) |
| White smudges in the middle of every lens | `RoomEnvironment` light boxes reflect as soft white rectangles on near-zero roughness glass | give the glass its own environment: `pmrem.fromScene()` of a big back-side sphere with a dark-to-light vertical gradient; keep RoomEnvironment for the frame |
| Magenta streaks on the Sun lens | `iridescence` under a studio env paints pink/purple (and purple is off-palette, colour-systems R5) | drop iridescence; a mirror look, if wanted, comes from env intensity, not a thin-film coat |
| Frame cut off on phones | one fit width for every aspect | each camera key carries `w` (desktop) and `wm` (portrait) world widths; the distance is solved from the width: `dist = (w/2)/tan(hfov/2)` with `hfov = 2*atan(tan(vfov/2)*aspect)`; the try-on lineup switches to 3-over-2 on portrait |

## 20. Scroll-scene review habits

- **A build-up must look finished at every frame, not only at the end.** A layer that is "raw" until a uniform reaches 1 reads as a defect mid-scroll. Make each layer one continuous object from the first frame and let the build be a spread or growth, not a state change.
- **Copy never overlaps the 3D object, on any scroll frame.** A fixed canvas plus scrolling copy collides on phone during transitions. Fix it in code: every frame, project the object's bounding ring (24 points, two heights) with the live camera to a screen box and fade any copy block that intersects it.
- **End a scene wide, not inside the set.** A final camera push-in reads as a crop on a portrait screen. End on a slow pull-back to a three-quarter view; check the last 30 frames on 390 and 360.
- **Plain extruded shapes read as plastic.** A small procedural shader (hashed colour per brick, mortar lines by smoothstep) or a normal map makes them read as a material without a texture download.
- **Review the recording, not the stills.** Record about 7 s of the real scroll at 30 fps (virtual clock) and read a 4 fps contact sheet of the whole run. Some bugs are invisible in every screenshot and obvious in the sheet.
- **Off-centre framing without moving the world:** `camera.setViewOffset(w, h, (0.5 - fx) * w, (0.5 - fy) * h, w, h)`. On phone, compute `fy` from the bottom edge of the copy block so the product sits in the free space below the headline at 390 and 360, and check each camera key against the copy at 0, 0.3, 0.6 and 0.9 of the section.
- **Glass and metal need an environment.** Light them with `PMREMGenerator.fromScene(new RoomEnvironment())` (from `vendor/three/addons/environments/`); without an env map, transmission glass renders flat grey.
- **Call `init()` at the end of the module.** `const root = ...; if (root) init(root);` at the top throws "Cannot access 'clamp' before initialization" when `const` helpers are declared below it.
- **Pick the reduced-motion still progress and the poster progress together**, so the no-WebGL poster (a headless render of the scene with the copy hidden) shows the same moment.

## 21. GPU lifecycle checklist from the tactile-liquid-2027 kit

The kit in `docs/liquid-2027/reference/` states the lifecycle rules this
skill relies on, in one list worth checking before a scene ships:

- Choose CSS, SVG, Canvas or WebGL from the visual result and the complexity. Do not force WebGL for a shape
  CSS draws.
- Reuse programs, buffers, geometry, materials and textures. No allocations inside the frame loop.
- Bound device pixel ratio and texture sizes from tests on the target devices, not from a guess.
- Pause when hidden or off-screen and resume without a visual jump; handle context loss; dispose every resource
  you created.
- Keep a considered fallback that preserves the composition and the material character, not just any fallback.
- Optimize redundant GPU work before reducing the visible quality of the signature effect.

Sections 11 and 12 cover the same ground in depth; this is the short list to check against.

Reference: `docs/liquid-2027/reference/02-ai-skills/kinetic-physics-and-shaders/SKILL.md` and
`docs/liquid-2027/reference/05-qa-and-anti-slop/03-no-quality-compromise-performance-playbook.md`.


## Sources

- Zyqor Studio house rules: real models, phone parity, no endless loops, PC no compromise.
- scroll-world by cyw (MIT), https://github.com/oso95/scroll-world: seam and velocity laws (T5, T6), camera grammar (T7), one shared look (T17), compose for the centre (T18), previz before final (T20).
- three.js r187 documentation (WebGLRenderer, PMREMGenerator, MeshPhysicalMaterial, LoadingManager), https://threejs.org/docs/ ; glTF-Transform, https://gltf-transform.dev ; Poly Haven, https://polyhaven.com ; Khronos glTF Sample Assets.
- Demo asset: "Studio Small 09" HDRI by Sergej Majboroda, Poly Haven, CC0 1.0.
