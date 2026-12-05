/*
 * Static-site route: the `motion` package (vanilla build of the same
 * library as framer-motion). Use this on Beast static/vanilla builds —
 * no React needed.
 *
 * Install in a static project:  npm i motion
 * Or load the ESM build from a CDN in a module script.
 * Docs: https://motion.dev
 *
 * The three calls below mirror the React example in src/App.jsx.
 * This file is a documented snippet, not wired into the Vite app.
 */

import { animate, scroll, spring } from "motion";

// 1. Colourway morph — spring the panel colour on click.
// What: panel background. How: spring. Trigger: click.
document.querySelectorAll("[data-colourway]").forEach((btn) => {
  btn.addEventListener("click", () => {
    animate(
      ".morph-panel",
      { backgroundColor: btn.dataset.colourway },
      { type: spring, stiffness: 120, damping: 22 },
    );
  });
});

// 2. Travelling product — scroll-linked travel + turn.
// What: product card x + rotate. How: scroll progress. Trigger: scroll.
scroll(
  animate(".travel-card", { x: ["4%", "72%"], rotate: [0, 180] }),
  { target: document.querySelector(".travel-track") },
);

// 3. Press spring on any button.
// What: scale. How: spring. Trigger: pointer down/up.
document.querySelectorAll(".pill").forEach((el) => {
  el.addEventListener("pointerdown", () =>
    animate(el, { scale: 0.96 }, { type: spring, stiffness: 420, damping: 34 }),
  );
  el.addEventListener("pointerup", () =>
    animate(el, { scale: 1 }, { type: spring, stiffness: 420, damping: 34 }),
  );
});
