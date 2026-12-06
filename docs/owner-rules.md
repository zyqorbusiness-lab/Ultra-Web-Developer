# Owner rules (Sujon Hoque, Zyqor Studio)

Rules given by the owner in chat (2026-12-04/05). Every agent using this repo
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

- Combined taste: clean, product-focused, animated hero, clear hierarchy.
  Giant type behind the subject, floating glass cards, stat chips, bento
  sections, pill buttons, one saturated colour per screen, rounded browser
  card, side icon nav, marquee strips.
- **Only two reference IDs** (all agents take website reference from these):
  - [@ayzz.thedesigner](https://www.instagram.com/ayzz.thedesigner) — website design
  - [@uidesignmahsa](https://www.instagram.com/uidesignmahsa) — app redesign
- The owner's own live portfolio (https://zyqor-portfolio.vercel.app) is the
  structure standard: 5-world scroll hero, numbered sections (01)–(06),
  one line per world, real projects with live links.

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
note. **Overridden 2026-12-06:** the owner decided the 14 reference
photos stay in the public repo, and allowed screenshots of sites
featured by the two reference accounts (see
`docs/featured-site-coverage/`). The earlier rule was "never upload them
to GitHub" (2026-12-04); it no longer applies to these two sets. For any
other third-party images, ask first. Technique and structure only —
never copy others' models, copy, photos or legal text.

## 8. Repo stays public

Never make this repo private — all of the owner's agents use it.

## 9. Honesty

Say what was verified and what was not. Never declare a build "premium"
yourself — the owner judges from screenshots and video. Report real
shortfalls (render quality, missing captures, placeholder links) plainly.

## 10. Deploy rule

Never publish or deploy a site (Vercel or anywhere) without the owner's
explicit say-so. Source code goes public on GitHub instead — the portfolio
lives in `zyqorbusiness-lab/best-website-designer`. Local builds stay local
until the owner decides.

## 11. Source of truth

For portfolio work, the base is the owner's own source
(`best-website-designer` repo / live portfolio): his three.js/GSAP/Lenis
scroll worlds, 13 Lab concepts, liquid-glass UI, real captures and links.
Merge new polish into that base — do not rebuild from scratch and do not
replace his real assets with typographic placeholders.

## 12. Animation everywhere, researched and unique

Every element animates: buttons, cards, links, nav, section transitions,
scroll, hover, load — all smooth (Lenis + springs, 60 fps discipline).
Research unique components/animations from the references (the
taste-matched set; the 552 breakdowns were removed 2026-12-06 at the
owner's request) and the owner's source, and implement the best fits. Document
each animation (what moves, how, what triggers it).

## 13. Owner facts (use these, never placeholders)

- Name: Sujon Hoque, Zyqor Studio, West Bengal, India
- Email: zyqorbusiness@gmail.com
- Instagram: @yoo_zyqor (not @zyqor_og)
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
