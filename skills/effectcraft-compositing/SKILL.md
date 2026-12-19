---
name: effectcraft-compositing
description: Reels only, not for website builds. Compositing and effects for reels: glow, RGB split, grain, vignette, whip blur, flash cuts, light leaks, zoom transitions and speed ramps, done first with ffmpeg filters (tested), with EffectCraft (free open-source After Effects-style compositor, JSX scripts from the command line) as an optional second engine for layered comps on top of Blender renders.
when_to_use: "add effects/transitions to a reel", "glow, glitch, RGB split, light leak, zoom transition", "composite the Blender render", "EffectCraft", "After Effects free alternative", scripting an edit end to end without a GUI
license: MIT (code and text)
version: 3.0.0
---

# Compositing for reels: ffmpeg first, EffectCraft optional

This repo builds websites; this skill is for the reels side (see [video-editing-reels](../video-editing-reels/) and
[reference-to-video](../reference-to-video/SKILL.md)). Start with ffmpeg: it is on every machine, scriptable and
needs no install. Reach for EffectCraft only when a shot needs real layers (a 3D render with its own glow,
parented overlays, text per letter) that one filter chain cannot express.

## 1. ffmpeg recipes (rendered and looked at, 8 Dec 2026)
Each recipe was rendered on one frame of a 540x960 photo clip and judged by eye, not only by exit code. **Blend filters must run in RGB (`format=gbrp`): on the default YUV they screen and add the chroma planes and the whole frame turns magenta.** That was the first glow and the first light leak; both looked cheap until fixed.
| effect | filter | looks right at these values? |
|---|---|---|
| glow | `format=gbrp,split[a][b];[b]gblur=sigma=25[g];[a][g]blend=all_mode=screen:all_opacity=0.45` | Yes: soft bloom on the highlights, colours stay true. Add `curves=all='0/0 0.62/0 1/1'` before `gblur` and use opacity 0.8 to glow only the brightest parts (subtler). |
| RGB split hit | `rgbashift=rh=-8:bh=8:enable='between(n,10,13)'` | Yes at 8 px: a clear fringe without breaking the picture. Use for 3 to 4 frames. |
| grain | `noise=alls=6:allf=t` | Subtle: nearly invisible in a still, judge it in motion. Raise `alls` to 10 if it vanishes. |
| vignette | `vignette=PI/5` | Yes: edges darken gently, the subject is untouched. |
| whip blur | `dblur=angle=0:radius=40:enable='between(n,10,14)'` | A hard smear at radius 40, right for 2 to 4 frames each side of a cut, wrong as a held look. |
| flash cut | `eq=brightness=0.3:enable='between(n,10,12)'` | 0.3 reads as a flash. 0.6 bleaches the frame to a pale wash (tested, cheap), keep it to one frame or drop it. |
| light leak | `[0]format=gbrp[a];[1]geq=r='255*exp(-((X-380)*(X-380)+(Y-150)*(Y-150))/60000)':g='140*exp(-((X-380)*(X-380)+(Y-150)*(Y-150))/60000)':b='60*exp(-((X-380)*(X-380)+(Y-150)*(Y-150))/60000)'[l];[a][l]blend=all_mode=addition:all_opacity=0.8` (second input: any 540x960 `color` source; move the blob centre per frame with `X`/`Y` offsets and `T`) | Yes: a warm corner blob. A full-frame blurred orange layer added at 0.35 looked like haze, so it is not recommended. |
| zoom or slide transition | two inputs, `xfade=transition=zoomin:duration=0.3:offset=<end of clip A minus 0.3>`; also `slideleft`, `circleopen`, `pixelize` | Ran clean; the frames in the middle of a transition were not inspected. |
| speed ramp | `setpts='if(lt(T,1),PTS,if(lt(T,2),0.5*PTS+0.5/TB,PTS))'` (2x between 1 s and 2 s) | Ran clean; motion not inspected. |
Order: grade and glow first, transitions, then grain and vignette last so the grain sits over the cuts.
Finish with `-pix_fmt yuv420p` and check the exit code: a chain that works on one clip can fail on the next (odd sizes, pixel format).

## 2. EffectCraft (optional, reels only)
Free and open source (Apache-2.0, https://github.com/storytold/effectcraft, created Oct 2026; homepage https://getartcraft.com/apps/effectcraft).
It ships `effectcraft-cli`, which runs headless and executes After Effects-style JSX (`app.project`, `layers.add`, keyframes, expressions).
It cannot open `.aep` files: rebuild AE projects as JSX. Everything below was measured on `effectcraft-cli` v0.19 and
**has not been re-run since**; it is a young tool, so log the app version and keep section 1 as the fallback until a script has survived the exact job.
- Install: download only from getartcraft.com or the GitHub org above (launcher, or standalone Windows/macOS/Linux builds with the CLI).
- CLI: `effectcraft-cli script comp.jsx` (builds and saves `.ecproj`), `render-frame --project p.ecproj --comp Hero --time 4.6 --out check.png`
  (scrub a dozen frames before a full render), `render --project p.ecproj --comp Hero --out silent.mp4 --format h264 --bitrate 24000`, `exec effect.list --json`.
- Stack, bottom to top: gradient world, light leak (Add blend, transitions only), 3D render (Blender RGBA frames), glow on speculars, sweep, shake, captions, finish adjustment (vignette + grain).
  Working script: [scripts/comp.jsx](scripts/comp.jsx), the 16 s SaaS hero from [motion-graphics-blender](../motion-graphics-blender/).

### Recipes (JSX)
```js
// import a Blender frame sequence (RGBA WebP/PNG). Comp frame N = file N+1.
var io = new ImportOptions(File("renders/f/f_0001.webp")); io.sequence = true;
var r3d = comp.layers.add(app.project.importFile(io)); r3d.property("Scale").setValue([133.33,133.33]);  // rendered at 75 %
// keyframes with ease (AE "easy ease" = influence 33; expo-like = 70-85)
function keys(prop, pairs, infl){ for (var i=0;i<pairs.length;i++) prop.setValueAtTime(pairs[i][0], pairs[i][1]);
  if (infl) for (var k=1;k<=prop.numKeys;k++){ var e=new KeyframeEase(0,infl); try{ prop.setTemporalEaseAtKey(k,[e,e,e],[e,e,e]); }catch(x){ prop.setTemporalEaseAtKey(k,[e],[e]); } } }
```
| effect | how | values that worked |
|---|---|---|
| gradient world | solid + `4-Color Gradient`; colours in group 1 (`g.property(1).property("Color 1")`) | peach/pink/coral #ffe2cf #ffc6da #ff9877 #ffb48f, points drift over the whole video, Blend 180 |
| glow (speculars only) | `Glow` on the 3D layer | threshold **96**, radius 18, intensity 0.25 (threshold 78 washed a white UI out) |
| light sweep | `CC Light Sweep`, animate `Center` across in 0.7 s when something lands | direction −28, width 45, intensity 28, edge 0 |
| zoom-through transition | adjustment layer + `CC Radial Fast Blur` Amount | 0 → 90 → 0 over 0.6 s, peak on the cut |
| whip | adjustment layer + `Directional Blur` (direction = pan) | length 0 → 55 → 0 over 0.4 s |
| RGB split / glitch hit | `VR Chromatic Aberrations` Aberration (Red)/(Blue) | +28 / −28 for 3–4 frames on clicks and slams |
| flash cut | `Exposure` → `.property(2).property("Exposure")` | 0 → 0.55 → 0 over 3 frames |
| light leak | warm blurred-blob image, `layer.blendingMode = BlendingMode.ADD` | opacity 0 → 85 → 0 over 0.8 s, drifting |
| impact shake | expression on Position: decaying sine, 12 px, 0.3 s after each hit | see comp.jsx |
| caption pop | Scale 0 → 112 → 100 in 0.28 s, Rotation −8 → 0, ease 70 | |
| finish | adjustment: `CC Vignette` 22 + `Add Grain` (Viewing Mode 3 = Final Output, intensity 0.35) | |
Other AE-style effects available by the same name: Lens Flare, CC Light Rays, Gradient Wipe, Linear Wipe, Radial Wipe, Card Wipe, Venetian Blinds, Pixel Motion Blur, CC Force Motion Blur, Timewarp, Echo, Turbulent Displace, Wave Warp, Fractal Noise, Particle Playground, CC Particle World, Shatter, Drop Shadow, Bevel Alpha, Lumetri Color, Curves, Hue/Saturation, Key Light, Roto Brush, 3D Camera Tracker (exports the camera to Blender).

### Gotchas (v0.19, Nov 2026)
- `$.fileName` is empty when a script runs from the CLI: hardcode the project folder at the top.
- Scripts cannot write files unless Preferences, Scripting, "Allow Scripts to Write Files" is on: print JSON with `writeLn` and parse stdout.
- Add Grain "Viewing Mode": 3 = Final Output; 2 renders a white matte over the frame. Glow off by default, one focal layer, never on an adjustment layer.
- Grouped parameters (4-Color Gradient, Exposure, Add Grain) are reached with `.property(groupIndex).property(name)`.
- 2D rotation is `"ADBE Rotate Z"`; `"ADBE Rotation"` does not exist. Unknown effect names throw from `addProperty`: wrap probes in try/catch. Missing: "RGB Split", "Pixel Sort", "Light Leak" (use VR Chromatic Aberrations and a blurred image on Add blend).
- Keys closer than one frame (1/30 s) collapse into one; a fade then leaks over seconds.
- `comp.layer("name")` throws; loop `comp.layer(i).name`. New layers land on top: `L.moveBefore(otherLayer)`.
- Missing frames in a sequence render as colour bars: render every Blender frame first. `ImportOptions.sequence = true` takes the whole numbered run; set `startTime` to the first frame's time.
- Parenting works (`child.parent = layer`); children use the parent's pixel space, so overlays stay locked to a card or phone recording. Parent a scene to a Null at [W/2, H/2] for push, spin and zoom rigs.
- Text Range Selector offsets misbehave: one text layer per letter for per-letter animation. Effect points on text/shape layers are comp-size space centred on the layer origin: `[W/2 + x - pos.x, H/2 + y - pos.y]`.
- A Gaussian Blur on a small solid is clipped by its bounds: use a soft PNG. CC Vignette 8 is enough on paper (16 reads heavy). Glow threshold 96 (78 washes white UI out).
- Devanagari text: ttf in `~/.fonts`, PostScript name in the text document; conjuncts and matras shape correctly.
- Speed on a CPU: 1080x1920 with 5 effect layers about 1.5 to 2.7 s a frame; 135 layers, 792 frames about 165 s on 16 CPUs. `--gpu` is faster on a real GPU.
- More recipes and the text/effects kit: [reference-to-video](../reference-to-video/SKILL.md).

Accessibility: composited text keeps 4.5:1 contrast against the brightest frame it sits on (add a scrim or plate rather than trusting the average frame), glow and blur never carry meaning alone, and flash or strobe effects stay under 3 flashes per second (WCAG 2.3.1). The numbers live in [accessibility-and-reduced-motion](../accessibility-and-reduced-motion/SKILL.md).
