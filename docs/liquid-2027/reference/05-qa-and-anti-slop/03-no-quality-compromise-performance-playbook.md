# No-Quality-Compromise Performance Playbook

Performance improvements must preserve the visual and interaction quality of the experience. Use this sequence before considering a visibly simpler presentation.

## 1. Measure First

Record target device, OS/browser, viewport, network profile, route, and interaction tested. Inspect load behavior, main-thread work, animation frame pacing, image/font cost, GPU/texture memory, and idle activity. Keep baseline and post-change notes.

## 2. Optimize Delivery

- Serve responsive image sizes and modern formats where supported.
- Compress assets without visible artifacts; preserve sharpness and correct crop.
- Preload only critical hero assets and fonts; lazy-load non-critical media.
- Split code by route/feature and defer non-critical 3D/shader modules.
- Cache immutable assets and avoid duplicate network requests.
- Reserve layout space to prevent shifts.

## 3. Optimize Runtime

- Reuse Canvas/WebGL renderers, geometry, textures, materials, and shaders.
- Avoid per-frame allocations, repeated DOM measurements, and synchronous heavy work on input handlers.
- Batch draw calls and state updates; bound particles and caches.
- Pause off-screen or idle simulations and resume without visual glitches.
- Avoid multiple independent animation loops doing the same work.
- Dispose GPU resources, observers, listeners, timers, and object URLs.

## 4. Preserve Perceived Fidelity

- Do not casually lower image resolution, remove material detail, flatten the composition, remove signature interactions, or replace premium assets with crude geometry.
- If a rendering technique is unavailable, use a designed equivalent with matching silhouette, palette, lighting, depth, and response.
- Reduce invisible work before visible quality: idle particles, redundant blur, duplicate simulations, off-screen rendering, unneeded frame updates.
- Any adaptive change must be deliberate and visually reviewed on the actual target device.

## 5. Report Honestly

State what was measured, how it changed, and what was not tested. Do not claim guaranteed 60 FPS or improved web vitals without actual measurements. A good performance result is one that is repeatable and achieved without weakening the intended experience.
