/* floating-glass-cards.js: Zyqor Components (MIT). No dependencies.
   floatingGlassCards(el, opts) or auto: every [data-floating-glass-cards]
   on DOMContentLoaded.
   Hero overlay glass cards: the staggered entrance and the gentle float
   loop are pure CSS, so the cards are visible with no JS at all. This
   script only adds the optional pointer parallax (up to 6px per card,
   scaled by data-depth) on fine pointers. Keyboard: link cards are real
   links, so Tab and Enter work as usual; plain article cards are not
   focusable. Touch: parallax is off on coarse pointers and the cards
   stack below the stage on a phone (CSS). Reduced motion: no entrance,
   no float, no parallax (CSS and this script both check). */

export function floatingGlassCards(el, opts = {}) {
  if (el.__fgc) return el.__fgc;
  const o = { parallax: true, maxShift: 6, ...opts };
  const cards = [...el.querySelectorAll('.fgc-card')];
  const stage = el.querySelector('.fgc-stage') || el;
  const cleanups = [];
  const reduceMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = typeof matchMedia !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (o.parallax && finePointer && !reduceMotion && cards.length) {
    let frame = 0;
    let lastX = 0;
    let lastY = 0;
    const apply = () => {
      frame = 0;
      cards.forEach((card) => {
        const depth = Number(card.dataset.depth) || 1;
        card.style.setProperty('--fgc-px', (lastX * o.maxShift * depth).toFixed(2) + 'px');
        card.style.setProperty('--fgc-py', (lastY * o.maxShift * depth).toFixed(2) + 'px');
      });
    };
    const onMove = (e) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      lastX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      lastY = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      lastX = 0;
      lastY = 0;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
      if (frame) cancelAnimationFrame(frame);
      cards.forEach((card) => {
        card.style.removeProperty('--fgc-px');
        card.style.removeProperty('--fgc-py');
      });
    });
  }

  const api = {
    destroy() { cleanups.forEach((fn) => fn()); cleanups.length = 0; delete el.__fgc; },
  };
  el.__fgc = api; return api;
}

if (typeof document !== 'undefined') {
  const init = () => document.querySelectorAll('[data-floating-glass-cards]').forEach((el) => { if (!el.__fgc) el.__fgc = floatingGlassCards(el); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
}
