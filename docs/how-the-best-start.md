# How the best start: strategy → colour → structure → 3D → animation → QA

Owner ask (Sujon Hoque, 2026-12-05): *sabse pehle ek achhi strategy banayein
aur phir colour theory seekhein — jo bhi best rahe, sabse pehle waisa hi
karein.* Deep-research how the world's top premium/3D creators actually
START, in detail, in the repo.

This doc answers that from documented process, not from screenshots.
Studios studied: **Abeto** (Igloo Inc, Awwwards Site of the Year 2024),
**Bruno Simon** (drivable portfolio, 2019 + 2025 rebuild), **Lusion**
(Bristol; FWA/Awwwards/CSSDA Site of the Year for its own site),
**Active Theory** (Venice, CA; WebGL studio since 2012), **basement.studio**
(Mar del Plata; Next.js + WebGL). Plus one jury-side playbook (Hon Tran,
Awwwards juror) and the performance/colour pipeline sources.

How to read the evidence tags:

- **[Documented]** — the studio/creator says this about their own process.
- **[Inferred]** — read from a case study's artefacts; labelled, not fact.
- **[Single source]** — only one source found; treat as weaker.

Technique only. Nothing here copies anyone's work, copy or assets.
Owner rules still govern every build: [owner-rules.md](owner-rules.md).
Companion docs: [how-top-designers-build-unique-sites.md](how-top-designers-build-unique-sites.md)
(what winners look like), [quality-gate.md](quality-gate.md) (the gate).

---

## The order the best actually work in

Every documented process below converges on the same order. Nobody starts
with a 3D model or an effect. They start with a job, a story and a budget.

```
1 Strategy    the job, the audience, the one feeling, the constraints
2 Concept     one sentence + one signature moment + what to cut
3 Colour      palette from brand/product, locked before modelling
4 Structure   journey map, grey mockups, previs — before final visuals
5 3D          blockout in browser, materials/light graded to the palette
6 Animation   one clock (scroll + camera + UI), springs/timelines planned
7 QA          performance measured during the build, real devices, polish week
```

The Beast spec already forces this order
([`build-spec-and-storyboard`](../skills/build-spec-and-storyboard/SKILL.md)).
What follows is the evidence for each step, and what to do first inside it.

---

## Step 1 — Strategy first: job, audience, feeling, constraints

**What the best do.** Active Theory's ECD spends "roughly 50 to 60% of my
time on strategy, growth, management and leadership" and the rest on
creative direction and pitch work **[Documented]** — strategy is not a
warm-up, it is half the job at the top. Their pitch logic is explicit:
find "where to build features that serve success metrics while adding
surgical, delightful micro-interactions that build brand awareness"
**[Documented]**.
Source: [Top Interactive Agencies interview, Louis Ansa (accessed 2026-12-05)](https://www.topinteractiveagencies.com/digital/agency/leaders/ai-gets-you-to-80-of-the-work-weve-always-been-interested-in-the-magic-of-the-remaining-20-louis-ansa-on-active-theory-fueled-by-curiosity/).

**Constraints are found in discovery, not in production.** Active Theory:
"because of this deep knowledge of the tech, constraints get identified
very early in the pitch or discovery process. Once identified… limitations
that would normally stop you sometimes lead to some of our most innovative
work" **[Documented]** (same interview). Cross-check: Bruno Simon's 2025
rebuild began by naming the constraint — no client, no deadline — and
fixing it with a release goal (end of 2025) plus public devlogs
**[Documented]**.
Source: [Bruno's Portfolio Case Study, Awwwards (accessed 2026-12-05)](https://www.awwwards.com/brunos-portfolio-case-study.html).

**Performance budget is a strategy decision.** WebGL teams "treat the
frame budget — roughly 16 milliseconds at 60 FPS — as a design constraint
from the first concept sketch" and "write the performance budget into the
creative brief: target devices, target frame rate, maximum initial
payload, and the one interaction that must never stutter" **[Documented
practice, practitioner source]**.
Source: [Alpha Expansion, WebGL Performance Optimization (accessed 2026-12-05)](https://alphaexpansion.io/blog/webgl-performance-optimization-10000-objects).

**Do this first (Beast):** write the brief as five lines before any
reference board — product, audience, the one job, the one feeling, the
constraints (devices, payload, deadline). Then name the one interaction
that must never stutter. If you cannot name it, the strategy is not done.

## Step 2 — Concept: one sentence, one signature moment, then cut

**Story before code.** Active Theory on *The Notturno Experience* (luxury
spirits launch): "We started with story before touching any code. We wrote
a tale…" — a hooded figure, a monolith door shaped like the bottle cork, a
cathedral, a transformation. "The tech had to serve that story, not
decorate it" **[Documented]** (interview above).

**One sentence or it does not ship.** Jury-side, Hon Tran (Awwwards juror,
19 international awards): "Every winner I've worked on started with one
sentence, not a Figma file." His three questions: What is the one idea?
What is the signature moment (the one interaction people screenshot)? What
can I cut? **[Documented practitioner method]**.
Source: [Hon Tran, How to Build an Award-Winning Portfolio Site (accessed 2026-12-05)](https://www.hontran.dev/blog/how-to-build-an-award-winning-portfolio-site).

**Personal, not trending.** Bruno Simon (2019): "the portfolio should be
something very personal… entirely by myself and by not following the
trends", structured as 5 sections (intro, crossroads, projects,
information, playground) **[Documented]**. He chose a bird's-eye car game
over first-person because first-person "would be too hard for a non player
visitor" — concept filtered by usability on day one **[Documented]**.
Source: [Bruno Simon, Site of the Month, Awwwards (accessed 2026-12-05)](https://www.awwwards.com/bruno-simon-portfolio-wins-site-of-the-month-november.html).

**Why it matters commercially:** Awwwards juries score Design 40% +
Usability 30% + Creativity 20% + Content 10% (18+ jurors). Design +
Usability = 70% — "build the fundamentals first; spend the creativity
budget where it earns the most" **[Documented scoring, jury source]**
(Hon Tran, above; also measured in
[how-top-designers-build-unique-sites.md](how-top-designers-build-unique-sites.md)).

**Do this (Beast):** three concept candidates as "[product] as [physical
thing or place]", score each on originality / fit / feasibility, pick one,
write the signature moment in one line, and write the cut list. This is
[`build-spec-and-storyboard`](../skills/build-spec-and-storyboard/SKILL.md)
§3, idea row — now with the jury maths behind it.

## Step 3 — Colour theory second: palette from the product, locked early

The owner's order is right, and the evidence backs it: colour is decided
from brand/product **before** modelling, then the 3D scene is graded to
match — never the reverse.

**Moodboard sets tone before design.** Abeto on Igloo Inc: "After Bureaux
supplied us with moodboards to set the tone and style, some of their own
renders and 3D assets, and a general outline of the site's content, we
began designing our first concept" **[Documented]**. Colour/tone arrives
with the brief; the first concept is already inside it.
Source: [Igloo Inc Case Study, Awwwards (accessed 2026-12-05)](http://www.awwwards.com:8080/igloo-inc-case-study.html).

**One material, one colour world.** Igloo's site lives in one cold range
(blue-grey to snow white, loading on `#A0A5B1`); the only saturated colour
is the chromatic-aberration flash during transitions — colour as an event,
not decoration **[Inferred from case study + site study]**. The studio
discovered the effect while prototyping and promoted it into materials:
"we discovered that chromatic aberration aligned perfectly with the
aesthetic we aimed to achieve, so we decided to incorporate it into a few
elements and materials" **[Documented]** (case study above).

**Palette as data, shared by DOM and 3D.** Bruno Simon (2025): "colors are
preserved using a palette technique. The palette is a texture that contains
all the scene's colors, and each model retrieves its color through UV
mapping" — one palette texture drives every merged geometry **[Documented]**
([case study](https://www.awwwards.com/brunos-portfolio-case-study.html)).
This is the 3D version of the Beast rule: name colours by job, one source
of truth ([`colour-systems`](../skills/colour-systems/SKILL.md)).

**Colour in 3D is light, not paint.** A designer's mental model: base
colour (albedo) is "the hue you'd pick in a swatch"; the look comes from
image-based lighting (an HDRI — "the biggest leap in quality"), direct
lights for shadows/drama, and tone mapping as "the last step of light…
the way film stocks do [moods]" **[Documented practitioner guide]**.
Source: [Laarpi, WebGL for Designers (accessed 2026-12-05)](https://www.laarpi.com/guides/webgl-for-designers).

**The pipeline order (get this wrong and every colour is wrong):**
textures → material → renderer tone mapping → output colour space.
Visual textures must be `SRGBColorSpace`; data maps (normal/roughness)
stay linear; ACES Filmic is the cinematic default, Khronos Neutral
preserves product albedo; UI/screen materials use `toneMapped = false`
**[Documented, multiple technical sources]**.
Sources: [three.js forum, ShaderMaterial and Colormanagement (accessed 2026-12-05)](https://discourse.threejs.org/t/shadermaterial-and-colormanagement/78130);
[Three.js Course — Post-Processing, Tone Mapping, Color Management (accessed 2026-12-05)](https://invokfung.github.io/blog/2025/09/03/threejs_10_post_processing/).

**Do this (Beast):** seed hue from the hero material (brass, pine,
terracotta — [`colour-systems`](../skills/colour-systems/SKILL.md) §2.2),
lock the 3-colour palette with `palette.mjs`, then grade the 3D scene to
it: HDRI tint + key-light colour + ACES/Neutral choice written into the
spec's hero table. One saturated colour per screen (owner taste) — in 3D
that means one material owns the saturation; everything else stays quiet.

## Step 4 — Structure: grey mockups and previs before final visuals

**Journey first, pixels later.** Abeto: "At this stage, we prefer using
grey mockups and sketches to communicate our ideas. The focus here is on
mapping out the user journey, along with key interactions and navigation
elements." For anything static mocks cannot show: "simple 'previs'
animations… quick, untextured renders designed to clarify our ideas and
get everyone on the same page before we dive into execution"
**[Documented]** ([Igloo case study](http://www.awwwards.com:8080/igloo-inc-case-study.html)).
Cross-check: the same order appears in basement.studio's HQ build — first
idea (office sectors linked to pages) was tested, found slow, and replaced
by point-and-click navigation through the 3D environment **[Documented]**.
Source: [basement.studio, New Digital HQ pt 1 (accessed 2026-12-05)](https://basement.studio/ai/post/new-digital-hq-pt-1).

**The challenge is named early.** Igloo had only three sections, so "one
of our biggest challenges would be creating a scrolling experience that
kept users engaged" — structure designed against boredom, not against a
template **[Documented]** (case study above).

**Do this (Beast):** pre-build map + grey storyboard frames (real fonts,
grey boxes for 3D) before any textured render. The Beast storyboard gate
is exactly this step, with numbers. See
[`build-spec-and-storyboard`](../skills/build-spec-and-storyboard/SKILL.md)
§4–§5.

## Step 5 — 3D: build in the browser, iterate live, own one material

**Code and 3D art simultaneously, in the browser.** Abeto: "our next step
is to start working on both the code and 3D art simultaneously, directly
in the browser. We have custom tools that make it possible to update
changes to shaders, textures, and models in real time." Bonus: "we can
continuously measure performance during development… to ensure smooth
navigation on low-end devices" **[Documented]** (Igloo case study).
Cross-check: basement.studio built the same loop differently — every model,
camera and sound lives in their CMS (BaseHub), so "3D artists were able to
iterate on the models as many times as needed, directly in the browser and
in real-time, without involving development" **[Documented]**
([HQ post](https://basement.studio/ai/post/new-digital-hq-pt-1)).

**Build from scratch, per project.** Lusion: "We like building things from
scratch… the best ideas usually fall apart the moment you force them into
a template. So every project gets its own system, its own logic, and its
own flavour" **[Documented]**.
Source: [Codrops, Lusion: Where Digital Craft Meets Ambitious Experimentation (accessed 2026-12-05)](https://tympanus.net/codrops/2026/04/13/lusion-where-digital-craft-meets-ambitious-experimentation/).
Their site process line: "blends creative direction, 3D craft, and
interactive development" **[Documented, studio site]**.
Source: [lusion.co (accessed 2026-12-05)](https://lusion.co/).

**Procedural only when it pays.** Igloo's ice blocks are grown by a custom
crystal-growth algorithm (pick a container shape, grow ice inside) because
more projects would be added later: "Procedural approaches need to be
chosen carefully, since setting them up can take a significant amount of
time" — weigh setup cost against modelling time and future volume
**[Documented]** (Igloo case study).

**The world is authored in Blender, behaviour by naming.** Bruno Simon
built the entire 2025 world in Blender; object names drive behaviour
(`refLandingPhysicalFixed` → fixed physics body exposed in JS as
"landing"), Empties mark collisions/respawn/boundaries, and the Blender
preview is dressed (grass, tiles, dirt, water) so it "closely matches the
final output" **[Documented]** ([case study](https://www.awwwards.com/brunos-portfolio-case-study.html)).

**Tools the top actually use (documented stacks):**

| Studio | 3D / art | Runtime | Motion |
|---|---|---|---|
| Abeto (Igloo) | Houdini, Blender; Figma/Photoshop/Affinity for UI | Three.js, Svelte, Vite, vanilla JS; custom exporters | GSAP; real-time in-engine intro (code + shaders) |
| Bruno Simon | Blender (whole world), palette texture | Three.js + TSL (WebGPU with WebGL fallback), Rapier physics (2025) / Cannon.js (2019) | code-driven; sound spatialised |
| basement.studio | low-poly + light-maps + custom shader; face scans | Next.js, Three.js, BaseHub CMS, gltf-transform KTX (ETC1S) | GSAP |
| Active Theory | — (own framework) | WebGL, internal JS framework "Hydra" | internal pipelines since 2012 |
| Lusion | Houdini-baked vertex animation **[Single source]** | Three.js | — |

Sources: Igloo case study (tools list); Bruno case studies (2019 + 2025);
basement HQ post + [basement.studio FAQ (accessed 2026-12-05)](https://basement.studio/faq);
[Webby Awards, Active Theory (accessed 2026-12-05)](https://www.webbyawards.com/crafted-with-code/active-theory/);
[WebGPU showcase, Lusion (accessed 2026-12-05)](https://webgpu.com/showcase/lusion-real-time-3d-wizardry/) **[Single source for Houdini detail]**.

**Do this (Beast):** one hero material owned completely (ice, brass,
glass, clay — pick one and render it better than anyone), blockout grey
in-browser first, palette texture or shared tokens for colour, naming
conventions in Blender that map to JS behaviour. Performance techniques
are in Step 7 — they are planned here, not bolted on later.

## Step 6 — Animation: planned as one clock, documented per element

**One clock for scroll, DOM and shaders.** Hon Tran's "single most
important architectural decision": drive Lenis from GSAP's ticker so
scroll position, DOM tweens and shader uniforms update on the same tick —
"the difference between buttery and janky" **[Documented practitioner
method]** ([Hon Tran](https://www.hontran.dev/blog/how-to-build-an-award-winning-portfolio-site)).

**Scroll is the camera / the projector.** Igloo: GSAP ties scroll to the
camera path through one frozen world **[Inferred from case study + bundle
study]**; the intro is real-time (not video) so it "flows seamlessly into
the rest of the experience", keeps file size down and stays editable
without re-renders **[Documented]** (Igloo case study). Active Theory v5
grew from 3 planned environments to 8 because transitions between scenes
carried the storytelling **[Documented]**
([Webby interview](https://www.webbyawards.com/crafted-with-code/active-theory/)).

**Sound is part of animation, opt-in.** Bruno Simon: "sound is one of the
most powerful ways to convey emotion… Beyond atmosphere, sound is also a
powerful UX tool [that] provides cues, feedback, and clarity" — commissioned
music (CC0), environmental layers, spatialised object sounds, one UI click
**[Documented]** ([2025 case study](https://www.awwwards.com/brunos-portfolio-case-study.html)).
Abeto matched particle motion with music/SFX from Bureaux **[Documented]**
(Igloo case study).

**Document every animation (owner rule):** what moves, how it moves, what
triggers it (load / scroll / hover / drag). For each Beast build, the
scroll timeline table in the spec *is* this documentation — written before
code, not after.

**Do this (Beast):** Lenis + GSAP (or the vanilla spring engine) on one
ticker; camera moves on scroll, UI answers on hover/press with springs;
reduced-motion path designed, not patched. Motion serves navigation —
"motion has to serve navigation, not fight it" (Hon Tran).

## Step 7 — QA: performance measured during, polish week at the end

**Measure while building.** Abeto measures performance continuously in the
browser loop and adjusts for low-end devices **[Documented]** (Igloo case
study). Bruno Simon: "performance is the real constraint on creativity…
if the experience runs at 10 FPS, no one will stick around" — instancing
everywhere, frustum culling, merged geometry, palette texture, ETC1S/UASTC
textures, DRACO models, automatic lower quality preset on mobile (water
blur + depth-of-field off, smaller shadow maps) **[Documented]**
([2025 case study](https://www.awwwards.com/brunos-portfolio-case-study.html)).
basement.studio: KTX/ETC1S via gltf-transform, light-maps instead of
real-time lighting, one custom shader for nearly every element, offscreen
canvas so loading never chokes the main thread **[Documented]**
([HQ post](https://basement.studio/ai/post/new-digital-hq-pt-1)).

**The frame-budget checklist (practitioner consensus):** cut draw calls
(merge + instancing), KTX2/Basis textures, cap device pixel ratio
(≤ 2), pause rendering offscreen/hidden, keep fragment shaders cheap,
dispose GPU resources, profile first (`renderer.info`, Spector.js)
**[Documented practice]**.
Sources: [AETumi, WebGL Performance Optimization checklist (accessed 2026-12-05)](https://www.aetumi.app/news/webgl-performance-optimization/);
[Alpha Expansion (accessed 2026-12-05)](https://alphaexpansion.io/blog/webgl-performance-optimization-10000-objects).

**Timelines are honest and long.** Bruno's rebuild: "a little over a
year" solo **[Documented]**. Hon Tran's solo award portfolio: 4–8 weeks
(≈1 week concept/design, 2–4 build/motion, final week performance/polish/
cross-device QA — "the polish week is non-negotiable") **[Documented
practitioner estimate]**. Lusion's Porsche CG film: "an intense 3 week
production… learned, designed, and built in parallel" **[Documented]**
([Codrops](https://tympanus.net/codrops/2026/04/13/lusion-where-digital-craft-meets-ambitious-experimentation/)).
Award-circuit 3D builds are campaign productions — budget accordingly
**[Inferred from multiple case studies]**.

**Team shape:** small, technical-artist heavy. Abeto: "a small,
specialised team of technical artists" **[Documented]**. Lusion: "a close
knit team… keep communication simple and effective" plus internal R&D
(Lusion Labs monthly experiments) feeding client work **[Documented]**
(Codrops). basement.studio: "Design and engineering live in the same team…
performance treated as part of the design" **[Documented]**
([FAQ](https://basement.studio/faq)). Active Theory: internal frameworks
and pipelines built since 2012 "ensure our projects can be produced
quickly and to the highest quality possible" **[Documented]**
([Webby](https://www.webbyawards.com/crafted-with-code/active-theory/)).

**Do this (Beast):** QA harness at 1440/390/360 during the build, not
after; FPS + payload numbers in the spec; mobile quality preset defined
up front; final polish pass against
[quality-gate.md](quality-gate.md) — owner judges from screenshots/video.

---

## Top topics: what to master, ranked by leverage

Ranked for premium/3D website work. "Why" is the jury/process evidence
above; learn in this order.

| # | Topic | Why it ranks here | First exercise |
|---|---|---|---|
| 1 | **Strategy + concept in one sentence** | Decides the score before code exists; Design+Usability = 70% of jury marks; story-before-code is documented at Active Theory and Bruno | Write 3 "[product] as [thing]" concepts; pick one; name the signature moment + cut list |
| 2 | **Colour theory as a system** (OKLCH, 3-colour jobs, contrast maths) | Owner's step 2; every winner runs 2–3 colours; palette locked before modelling at Abeto/Bruno | Seed from hero material → `palette.mjs` PASS → tokens by job |
| 3 | **Colour in 3D**: albedo vs light, HDRI, tone mapping (ACES/Neutral), sRGB pipeline | The #1 reason 3D looks "AI": wrong colour space or tone mapping. Palette texture = DOM↔3D match | One model, studio HDRI, ACES vs Neutral stills; check `colorSpace` on every texture |
| 4 | **Structure + previs** (journey map, grey mockups, untextured previs) | Abeto + basement both structure before visuals; cheapest place to be wrong | Grey storyboard frames + scroll timeline table before any texture |
| 5 | **Scroll choreography on one clock** (Lenis + GSAP ticker, pin/scrub, camera paths) | "Buttery vs janky" decision; scroll-as-camera is the Igloo/Bruno signature | One pinned section, scrub 0.8–1.4, camera + copy on the same ticker |
| 6 | **Real-time 3D craft**: one material owned completely, PBR (roughness/metalness/transmission), shaders | Igloo owns ice; winners own one substance. Shaders are where premium lives | One material study: glass or metal, roughness sweep, in-browser |
| 7 | **Performance engineering**: frame budget, instancing, Draco/Meshopt, KTX2, DPR cap, offscreen pause | "Performance is the real constraint on creativity" (Bruno); measured during build at Abeto/basement | `renderer.info` audit: draw calls, triangles, payload vs budget |
| 8 | **Motion design**: springs, easing families, micro-interactions, sound (opt-in) | Surgical micro-interactions build brand awareness (Active Theory); sound = emotion + UX cues (Bruno) | Button/card/nav springs; one sound cue with mute; reduced-motion path |
| 9 | **Typography as layout** (grotesk + serif, giant type, split-text reveals) | Most winners pair a grotesk with an editorial serif; type is 40%-Design weight | Display font test at 1440 + 390 with real copy (spec §3) |
| 10 | **Internal R&D / Labs habit** (monthly experiments, own framework) | Lusion Labs + Active Theory pipelines since 2012: experiments become client techniques | One small experiment per month; keep what works as a component |

Honest note on ranking: 1–4 are documented as *starting* steps by the
studios themselves. 5–8 are documented as build disciplines. 9 is
measured across 20 winners in
[how-top-designers-build-unique-sites.md](how-top-designers-build-unique-sites.md).
10 is documented culture at Lusion/Active Theory **[Inferred as leverage]**.

## What could not be verified

- Lusion's internal step-by-step order (brief → colour → structure) is not
  published; only philosophy ("from scratch, own system per project") and
  project stories are documented. Their Houdini pipeline detail is
  **[Single source]** (showcase write-up, not Lusion itself).
- No studio publishes day-by-day timelines or colour-decision minutes;
  timelines above are project totals stated by the creators.
- Igloo case-study URL is served via Awwwards' case-study path as crawled
  2026-12-05; content quoted is from that page.
- Social/reel sources (the owner's Instagram reel) could not be retrieved;
  this doc works from the owner's words + web sources above.

## Sources (all accessed 2026-12-05)

- Abeto, *Igloo Inc: Case Study*, Awwwards — moodboards → grey mockups →
  previs → in-browser iteration → procedural ice → tools (Houdini, Blender,
  Three.js, GSAP): http://www.awwwards.com:8080/igloo-inc-case-study.html
- Bruno Simon, *Bruno's Portfolio Case Study* (2025 rebuild), Awwwards —
  Blender world, naming conventions, palette texture, performance,
  sound: https://www.awwwards.com/brunos-portfolio-case-study.html
- Bruno Simon, *Portfolio Wins Site of the Month* (2019), Awwwards —
  personal concept, 5 sections, Blender + Three.js + Cannon.js, DRACO:
  https://www.awwwards.com/bruno-simon-portfolio-wins-site-of-the-month-november.html
- Lusion, *Where Digital Craft Meets Ambitious Experimentation*, Codrops —
  from-scratch philosophy, Labs R&D, Porsche 3-week production:
  https://tympanus.net/codrops/2026/04/13/lusion-where-digital-craft-meets-ambitious-experimentation/
- Lusion studio site — process line (creative direction, 3D craft,
  interactive development): https://lusion.co/
- Active Theory (Louis Ansa interview), Top Interactive Agencies —
  strategy share, constraint-first discovery, story-before-code (Notturno):
  https://www.topinteractiveagencies.com/digital/agency/leaders/ai-gets-you-to-80-of-the-work-weve-always-been-interested-in-the-magic-of-the-remaining-20-louis-ansa-on-active-theory-fueled-by-curiosity/
- Active Theory, Webby Awards *Crafted with Code* — Hydra framework,
  pipelines since 2012, 3→8 environments:
  https://www.webbyawards.com/crafted-with-code/active-theory/
- basement.studio, *New Digital HQ — pt 1* — PS2 constraints, light-maps,
  CMS-driven iteration, KTX/ETC1S, offscreen canvas:
  https://basement.studio/ai/post/new-digital-hq-pt-1
- basement.studio FAQ — design+engineering same team, Next.js/WebGL/GSAP:
  https://basement.studio/faq
- Hon Tran, *How to Build an Award-Winning Portfolio Site* — jury weights,
  concept-before-code, one-clock Lenis+GSAP, polish week:
  https://www.hontran.dev/blog/how-to-build-an-award-winning-portfolio-site
- Laarpi, *WebGL for Designers* — scene/camera/material/HDRI/tone-mapping
  mental model, cost table: https://www.laarpi.com/guides/webgl-for-designers
- Alpha Expansion, *WebGL Performance Optimization* — frame budget in the
  brief, instancing: https://alphaexpansion.io/blog/webgl-performance-optimization-10000-objects
- AETumi, *WebGL Performance Optimization: A Production Checklist* —
  draw calls, KTX2, DPR cap, profiling: https://www.aetumi.app/news/webgl-performance-optimization/
- three.js forum, *ShaderMaterial and Colormanagement* — linear HDR +
  tone mapping pass: https://discourse.threejs.org/t/shadermaterial-and-colormanagement/78130
- *Three.js Course — Post-Processing, Tone Mapping, Color Management* —
  ACES vs Neutral, pipeline order: https://invokfung.github.io/blog/2025/09/03/threejs_10_post_processing/
- WebGPU showcase, *Lusion: Real-Time 3D Wizardry* — Three.js + Houdini
  detail **[Single source]**: https://webgpu.com/showcase/lusion-real-time-3d-wizardry/

All studio names, sites and work belong to their owners. Techniques
described; nothing copied.
