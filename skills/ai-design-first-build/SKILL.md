---
name: ai-design-first-build
description: Ayaz's design-first workflow for building an animated landing page with an AI coding assistant - finish the design and the motion in Figma first, give the assistant fonts, colours, assets and a screen recording of the motion, build section by section, fix mobile separately, hand-fix AI mistakes, and never ask the AI to design the section. Includes his Figma motion basics (opacity, position, scale keyframes, custom bezier easing, smart animate).
when_to_use: turning a Figma design into code with AI, writing an animation brief for an AI assistant, stopping AI output from looking generic, planning mobile behaviour for hover-heavy desktop sites
license: MIT (text). Sources credited in CREDITS.md.
version: 1.0.0
---

# AI build, design first (Ayaz)

Sources: Ayaz on YouTube: kau9QOV1G8E (a complete animated landing page built with an AI coding assistant) and cMeq99fUCao (a cargo website built the same way); both read in full on 5 Dec 2026, except about 7 thousand characters in the middle of cMeq, which repeat the same prompts, RqDLSy5NjWY and jB4eWjiaxIE (not read in full / music-only), JXlwfKpDwDI and E_6Z7EUSFu4 (Figma prototype and Figma Motion tutorials, keyword-filtered read). Auto-generated transcripts, 5 Dec 2026.

## Two workflows he warns against
1. One prompt, let the AI design it. It looks "vibe coded" because there is no creative direction, and the same section gets produced for many brands.
2. Pasting a teacher's pre-made component library. Same result.

## His workflow (staged to the START-HERE order)
The Figma work happens in the same stages as the [START-HERE](../../START-HERE.md) order, not all at once:
- **Structure step (Step 3):** a structure-only, unstyled Figma wireframe - frames, section order, spacing, no
  colour or type styling yet.
- **After palette, typography and layout (Steps 4-6):** the styled layout - fonts, colours and the design system
  applied to the wireframe. List fonts and colours in the prompt so the assistant knows the design system.
- **Motion step (Step 7):** the motion references - a screen recording of the animation you want (made in Figma
  prototype, Figma Motion, a motion tool, or After Effects), or a reference site recording. He says if you let
  the AI choose the animation, it does it badly.
- **Build step (Step 8):** the prompts, section by section, with the assets and motion references attached.

1. Design in Figma in the stages above: unstyled structure wireframe first, styled layout after the tokens
   exist, motion prototype at the motion step.
2. List fonts and colours in the prompt so the assistant knows the design system.
3. Give assets (exported images or through a Figma connection).
4. Give the motion references described above at the motion step, not during the structure pass.
5. Prompt section by section with the exact animation wanted: hero text entering word by word from below with rising opacity, headline entering, buttons scaling up, a card ring rotating in 3D on scroll, horizontal scroll sections, mild parallax, a cursor mask reveal, a loader that really goes 0 to 100 percent. Libraries he names: Lenis for smooth scroll, GSAP, Three.js.
6. Let the assistant check in a browser, then fix specific problems yourself by naming them (overlapping cut-outs, a glow that looks fake, wrong heading alignment). In one case he redrew the glow in Figma as SVG and had it rebuilt.
7. Mobile as a separate pass: first ask for a responsive version and inspect it; for better control, make mobile frames in Figma and give them over. Mobile has no hover, so content that appeared on hover must be visible by default.
8. Taste is the skill: spot which section of a site is good and reuse the idea.

## Figma motion basics (E_6Z7EUSFu4, JXlwfKpDwDI)
- Timeline with position, opacity and scale keyframes; start from the "before" state or the "after" state.
- Use a custom bezier easing, not linear; the same time feels much smoother.
- Typical numbers he uses: 100 to 600 ms for small entrances, about 1 second for a section scroll.
- Entrance pattern: element starts lower, at zero or low opacity, then rises to full opacity. Stagger elements.
- Scroll is faked in Figma by moving the first section up and bringing the second in. Smart animate connects two frames in a prototype.
- He says Figma covers most web animation; shaders and 3D need code (stated figure in an earlier clip: 70 to 80 percent, unverified).
- Layout tip: decide what the hero will showcase before building the layout. Background depth: low-opacity colour blob behind with heavy blur, soft shadow.

## Check
- [ ] Design and motion approved before any code.
- [ ] Fonts, colours, assets and motion recording given to the assistant.
- [ ] No section designed by the assistant.
- [ ] Mobile pass done, hover content visible by default.
- [ ] Loader and scroll tested in a real browser.


## The full loop as he recaps it (kau9QOV1G8E, end of video)
1. Design the site in Figma (mood boarding, site map and all creative decisions stay the same as in his normal process).
2. Connect Figma to the coding assistant through its Figma connector, create a workspace folder so code is saved in a folder you own, and paste the Figma file's share link.
3. First prompt: the stack (he suggests Next.js, a smooth-scroll library such as Lenis, GSAP, Three.js for 3D), then every animation, element by element, in plain spoken language "as you would explain to a designer". No special prompt format. More detail on the first prompt gives a better first result.
4. Let it build, then review it yourself section by section. Expect a good first version with errors: overlapping elements, a cut-out edge showing, a glow that looks like a flat gradient, a loader that jumps, a hover that rotates the wrong part.
5. Fix with references, not adjectives: a screenshot of the target, a video made in Figma Motion or a prototype, a screen recording of a site you like (from Awwwards or similar), or a link plus "take this animation for this section". His point: if you can show an animation, the assistant can copy it, just as it copies a design.
6. Give exact numbers where you can: spacing change, scale from 0 percent to 100 percent, which element stays still.
7. Redo hand-made assets in Figma when the assistant's version looks fake (his glow made from several vector layers), and drop in real video for a section that needs it (a scroll-played video instead of a picture).
8. Mobile: ask for a responsive version first. Where it errs, make a rough wireframe frame in Figma for that section and give it as a screenshot. Say "no hover on mobile, so show hover content by default".
9. Make it live: connect the code to a Git host and a deploy host, then a domain, and optionally a content system so the client can edit text. He offered a separate tutorial on this and does not cover it in this video.

## Specific prompts he wrote (paraphrased)
- Hero: header drops in from above, buttons scale up, text enters word by word from below with rising opacity (he calls it the Apple-style text reveal), the portrait scales from 0 to 100 percent, background cards scroll along a path and scale down behind the portrait and up as they leave it.
- Second section: an endless horizontal text line that keeps moving while scrolling; five cards placed in the centre rotating in 3D like a ring as you scroll; the hero portrait drops into the first card and the cards form from it; the fourth card expands into the next section.
- Case studies: horizontal scroll, light parallax on floating pictures, camera moves into a glowing 3D logo and the process section reveals after it. Process steps connect with an SVG line that fills in on scroll, and each step number scales from 0 when the line reaches it.
- Testimonials: folder icons that open on hover (give the assistant both the closed and the open state as two frames so it knows the start and end states), and only the plus icon rotates into a cross.
- Footer: same text reveal, tapes rising and scaling slightly for parallax.
- Loader: characters rise one by one while a logo fills with the brand colour from 0 to 100 percent, then the loader leaves upward. He gave a screenshot of a grey logo and a yellow logo as the start and end.

Unverified: the model name and settings he mentions are his product details and may be mis-transcribed; none are needed to use the method.
