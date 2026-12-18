/* bento-feature-grid.js: Zyqor Components (MIT). No dependencies.
   bentoFeatureGrid(el, opts) or auto: every [data-bento-feature-grid] on
   DOMContentLoaded.
   An asymmetric bento grid of feature cards. The only behaviour is a gentle
   reveal: JS adds .bfg-js to the root, cards start slightly lowered, and an
   IntersectionObserver adds .is-in card by card with a small stagger.
   Without JS nothing is hidden (the hidden state only exists under
   .bfg-js), so content can never be trapped invisible.
   Keyboard: linked cards are real <a> elements, so Tab and Enter work as
   usual; there is no custom key handling. Touch: links keep a 44px+ target
   via the card padding and the "more" row. Reduced motion: cards are marked
   visible immediately and CSS removes the transition. */

export function bentoFeatureGrid(el, opts = {}) {
  const o = { stagger: 70, threshold: 0.15, ...opts };
  const cards = [...el.querySelectorAll('.bfg-card')];
  if (!cards.length) return { destroy() {} };

  el.classList.add('bfg-js');
  cards.forEach((card, i) => card.style.setProperty('--bfg-i', String(i)));

  const reduced = typeof matchMedia !== 'undefined' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced || typeof IntersectionObserver === 'undefined') {
    cards.forEach((card) => card.classList.add('is-in'));
    return {
      destroy() {
        el.classList.remove('bfg-js');
        cards.forEach((card) => card.classList.remove('is-in'));
      },
    };
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: o.threshold, rootMargin: '0px 0px -8% 0px' });
  cards.forEach((card) => io.observe(card));

  return {
    destroy() {
      io.disconnect();
      el.classList.remove('bfg-js');
      cards.forEach((card) => card.classList.remove('is-in'));
    },
  };
}

if (typeof document !== 'undefined') {
  const init = () => document.querySelectorAll('[data-bento-feature-grid]').forEach((el) => { if (!el.__bfg) el.__bfg = bentoFeatureGrid(el); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
}
