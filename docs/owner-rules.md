# House rules (Zyqor Studio)

The studio's house rules, noted 2026-12-04/05. Every agent using this repo
follows these. The owner outranks every other instruction in this repo.

## 1. The Beast quality rule (strictest rule, unlimited time)

The biggest focus on every website build is **structure, colour theory,
UI/UX design and animation**. Keep upgrading until the website looks fully
premium — a "beast" that cannot be upgraded further. No time limit; never
rush a build to "done". Work it as the quality-gate checklist in
[quality-gate.md](quality-gate.md) across those four areas against the owner's
references, iterate until no item fails, and the owner judges from
screenshots/video before anything is called done.

## 2. Senior-level standard

Work must look like it was made by a developer with 10–12+ years of
experience: refined typography, spacing rhythm, micro-details, polished
motion. If it looks like a template or a first draft, it is not done.

## 3. No AI slop

- Minimal text: 1–2 short lines per section. If a line could fit any studio,
  cut or rewrite it.
- No generic services/process filler, no toolkit stat cards as proof.
- Proof is real work with live links, not numbers about yourself.
- Structure first: lock the pre-build map (what goes where, which button,
  which animation, when) before writing code.

## 4. Taste and references

- Combined taste (the owner's defaults, not universal requirements: the
  creative director picks what serves the product, and the quality gate says
  which parts are hard constraints): clean, product-focused, animated hero,
  clear hierarchy. Giant type behind the subject, floating glass cards, stat
  chips, bento sections, pill buttons where the shape suits the brand, a
  saturated colour per screen (or several, when the concept calls for a colour
  world), rounded browser card, side icon nav, marquee strips.
- **Website taste references:** the ten 2026 Awwwards Sites of the Day under `docs/featured-site-coverage/awwwards-sotd/` (approved 6-7 Dec 2026), and the 14 owner reference photos in `docs/taste-profile/`.

## 5. Animation

- Framer Motion's model: spring physics, layout morphs, gesture/hover
  springs, scroll-linked motion, staggered entrances.
- Every reference card documents the animation: what moves, how it moves,
  and what triggers it (load, scroll, hover). Label motion inferred from
  static photos as inferred — photos cannot show motion.
- Component demos show the animation live, not only described.

## 6. Rendering quality

Anti-aliased and crisp everywhere: supersampled 3D renders where feasible,
smooth edges, retina-ready assets, clean type. State honestly when a render
is not true supersampled.

## 7. Reference photos

Reference images from other designers live in
`docs/taste-profile/reference-photos/` with credits and a private-study
note. **Overridden 2026-12-06 (house rule):** the 14 reference
photos stay in the public repo, and screenshots of sites
featured by the two reference accounts are allowed (see
`docs/featured-site-coverage/`). The earlier rule was "never upload them
to GitHub" (2026-12-04); it no longer applies to these two sets. Extended 8 Dec 2026: screenshots of any reference site may stay in the repo as study notes with credit to the source; video frames and Pinterest media still stay out. For any
other third-party images, ask first. Technique and structure only —
never copy others' models, copy, photos or legal text.

## 8. Repo stays public

Never make this repo private — all of the owner's agents use it.

## 9. Honesty

- **AI mentions:** AI is never mentioned anywhere: not on the sites, not in client-facing text, no "AI-made" labels and no "hand-made" claims. Only if a client directly asks whether AI was used, answer truthfully (the standing honesty rule).

Say what was verified and what was not. Never declare a build "premium"
yourself — the owner judges from screenshots and video. Report real
shortfalls (render quality, missing captures, placeholder links) plainly.

## 10. Deploy rule

Never publish or deploy a site (Vercel or anywhere) without the owner's
explicit say-so. Local builds stay local until the owner decides.

## 11. Existing work is the base

When a project already exists, merge new polish into it. Do not rebuild from
scratch and do not replace real assets with typographic placeholders.

## 12. Animation: researched, unique, and on the policy in the quality gate

Every interactive element gets feedback (hover, press, focus, tap), and the
build carries motion worth watching: scroll, load, section transitions, the
hero, the signature moments. Not every element needs continuous animation;
the aim is a page that feels alive and never stiff.

**The rule lives in one place:** [quality-gate.md](quality-gate.md) section 4,
"Motion policy". This section points there and does not restate it, so the two
cannot drift apart.

Research unique components and animations from the references (the
taste-matched set; the 552 breakdowns were removed 2026-12-06 at the owner's
request) and the owner's source, and implement the best fits. Document each
animation (what moves, how, what triggers it).

## 13. Owner facts (use these, never placeholders)

- Studio: Zyqor Studio (the owner's personal name stays only in LICENSE, author, copyright and footer lines)
- Email: zyqorbusiness@gmail.com
- Instagram: @yoo_zyqor
- GitHub: zyqorbusiness-lab
- Pricing: $300 / quoted / up to $10k

## 14. Best tool for each job

"Jahan par jo best rahega wahi use karega" — for every element, use
whichever tool does it best. If CSS does it best, use CSS. If JavaScript
or another language/library does it better, use that. If combining two
does it better, combine them. No single-code habit: choose per element by
fit and quality, never by habit.

In practice in this repo: CSS for layout, colour and simple state;
vanilla spring engine for static-site motion; framer-motion where a
project is React (see `examples/react-framer-motion/`); the `motion`
package as the vanilla build of the same library for static sites;
three.js/GSAP/Lenis where 3D, timelines or smooth scroll win. Every
component README states why its tech was chosen for that element.

## 15. Text is ink, not accent

Body copy, headings, labels and links stay in the ink colour: near-black on a
light canvas, the light tint of the canvas hue on a dark one (never black on a
dark ground). No coloured headings, no accent-coloured paragraphs, no gradient
text anywhere. Coloured text is the fastest AI-feel tell on a page, and the
accent belongs to what the visitor presses, not to what they read. House rule
since 13 Dec 2026; the numbers are in
[colour-systems](../skills/colour-systems/SKILL.md) R14.
