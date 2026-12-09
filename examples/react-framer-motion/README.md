# React + framer-motion starter

This toolkit is static/vanilla first. This example is the React route:
framer-motion (installed here, `npm install` in this folder) driving the
same three product-hero patterns as the vanilla components —
[colourway-morph](../../components/colourway-morph/README.md),
[travelling-product](../../components/travelling-product/README.md),
[orbit-fan](../../components/orbit-fan/README.md).

## Run it

```sh
cd examples/react-framer-motion
npm install
npm run dev
```

React, ReactDOM and Vite are declared in this folder's `package.json` (not
installed at the repo root; the root has no npm dependencies at all).

## What each demo shows

| Demo | framer-motion feature | Vanilla equivalent |
|---|---|---|
| Colourway morph | `animate` + spring `transition`, `layoutId` pill indicator, `AnimatePresence` | [colourway-morph](../../components/colourway-morph/README.md) |
| Travelling product | `useScroll` + `useTransform` + `useSpring` on a pinned section | [travelling-product](../../components/travelling-product/README.md) |
| Orbit fan | `drag` gesture + `whileHover`/`whileTap` springs, `useMotionValue` spread | [orbit-fan](../../components/orbit-fan/README.md) |

Animation notes (what moves / how / trigger) are in the code comments in
`src/App.jsx`. Reduced motion is respected via `useReducedMotion` and
`MotionConfig reducedMotion="user"`.

## Which route when

- **React project** → framer-motion (this example). Springs, layout
  animations, gestures and scroll-linked values are declarative.
- **Static/vanilla site** (the default here) → the repo's vanilla spring
  engine in the components, or the `motion` package (the vanilla build of
  the same library, https://motion.dev) — see `vanilla-route.js` in this
  folder for the equivalent calls (`animate`, `scroll`, `spring`) with no
  framework. Do not pull React into a static build just for motion.

## Bundle size

A production build (`npm run build`) ships about 397 KB raw / 131 KB gzip of
JavaScript: the React runtime plus framer-motion. That is above the NORMAL
tier JS budget (80 KB gzip) and inside ADVANCED (250 KB); see
[skills/premium-tiers-normal-advanced-premium](../../skills/premium-tiers-normal-advanced-premium/SKILL.md).
Treat this starter as a starting point to tree-shake, not a shippable NORMAL site.

House rules still apply: structure first, one saturated colour per screen,
animation documented, nothing ships without the quality gate
([owner-rules](../../docs/owner-rules.md)).

## Credits

- framer-motion — MIT, by Framer (Matt Perry). https://www.framer.com/motion/
- motion (vanilla route) — MIT, https://motion.dev
- React — MIT, Meta. Vite — MIT.
- Demo code in this folder is original to this repo (Zyqor Studio).

## SEO

This is a starter, not a site. `index.html` carries a title, description, canonical and an H1 so `seo-check` reports 0 errors; the Open Graph tags are left out on purpose (warnings). Replace `https://starter.example/` and add them when you build a real site from it. `robots.txt` and `sitemap.xml` use that placeholder base.
