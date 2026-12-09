/* travelling-product.js: Zyqor Components (MIT). No dependencies.
   travellingProduct(el, opts) or auto: every [data-travelling-product] on
   DOMContentLoaded. Pinning is pure CSS position: sticky; JavaScript only
   decides which chapter is active (IntersectionObserver at the middle of the
   screen) and writes it to data-chapter on the root, so CSS can rearrange the
   pinned product per chapter. Rail buttons scroll to their chapter and carry
   aria-current="step". Reduced motion: CSS unpins the stage and stacks the
   chapters; rail jumps become instant. */

const reduced = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

export function travellingProduct(el, opts = {}) {
  const o = { onChapter: null, ...opts };
  const chapters = [...el.querySelectorAll('.tp-chapter')];
  const rail = el.querySelector('.tp-rail');
  const status = el.querySelector('[data-tp-status]');
  if (!chapters.length) return { destroy() {} };

  const buttons = chapters.map((ch, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = String(i + 1).padStart(2, '0');
    const title = ch.querySelector('h3');
    b.setAttribute('aria-label', 'Go to chapter ' + (i + 1) + (title ? ': ' + title.textContent.trim() : ''));
    b.addEventListener('click', () => {
      ch.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' });
    });
    if (rail) rail.appendChild(b);
    return b;
  });

  let active = -1;
  const setActive = (i) => {
    if (i === active) return;
    active = i;
    el.dataset.chapter = String(i);
    buttons.forEach((b, j) => {
      if (j === i) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    if (status) status.textContent = 'Chapter ' + (i + 1) + ' of ' + chapters.length;
    if (typeof o.onChapter === 'function') o.onChapter(i, chapters[i]);
  };

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) setActive(chapters.indexOf(e.target));
    }
  }, { rootMargin: '-42% 0px -42% 0px', threshold: 0 });
  chapters.forEach((ch) => io.observe(ch));
  setActive(0);

  return {
    goTo: (i) => { if (chapters[i]) chapters[i].scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' }); },
    destroy() { io.disconnect(); buttons.forEach((b) => b.remove()); },
  };
}

if (typeof document !== 'undefined') {
  const init = () => document.querySelectorAll('[data-travelling-product]').forEach((el) => { if (!el.__tp) el.__tp = travellingProduct(el); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
}
