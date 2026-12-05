---
name: ai-design-first-build
description: Ayaz's design-first workflow for building an animated landing page with an AI coding assistant - finish the design and the motion in Figma first, give the assistant fonts, colours, assets and a screen recording of the motion, build section by section, fix mobile separately, hand-fix AI mistakes, and never ask the AI to design the section. Includes his Figma motion basics (opacity, position, scale keyframes, custom bezier easing, smart animate).
when_to_use: turning a Figma design into code with AI, writing an animation brief for an AI assistant, stopping AI output from looking generic, planning mobile behaviour for hover-heavy desktop sites
license: MIT (text). Sources credited in CREDITS.md.
version: 1.0.0
---

# AI build, design first (Ayaz)

Sources: Ayaz on YouTube: kau9QOV1G8E and cMeq99fUCao (AI build walkthroughs, about 25 to 33 minutes; I read only the parts quoted as a keyword-filtered pass, not every minute), RqDLSy5NjWY and jB4eWjiaxIE (not read in full / music-only), JXlwfKpDwDI and E_6Z7EUSFu4 (Figma prototype and Figma Motion tutorials, keyword-filtered read). Auto-generated transcripts, 5 Dec 2026.

## Two workflows he warns against
1. One prompt, let the AI design it. It looks "vibe coded" because there is no creative direction, and the same section gets produced for many brands.
2. Pasting a teacher's pre-made component library. Same result.

## His workflow
1. Design and decide everything in Figma first: layout, fonts, colours.
2. List fonts and colours in the prompt so the assistant knows the design system.
3. Give assets (exported images or through a Figma connection).
4. Give motion references: a screen recording of the animation you want (made in Figma prototype, Figma Motion, a motion tool, or After Effects), or a reference site recording. He says if you let the AI choose the animation, it does it badly.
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
