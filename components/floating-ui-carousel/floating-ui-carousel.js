/* floating-ui-carousel.js: Zyqor Components (MIT). No dependencies.
   floatingUiCarousel(el, opts) or auto: every [data-floating-ui-carousel]
   on DOMContentLoaded.
   Dashboard cards in a CSS 3D row: the centre card is flat and full size,
   side cards are smaller and angled with rotateY. JS only assigns each
   card a data-pos offset (-2..2); all movement is a 520ms CSS transform
   transition, so changing the index visibly glides the row. No WebGL.
   Controls: previous / next buttons, dot buttons, ArrowLeft / ArrowRight
   (plus Home / End) while the stage is focused, pointer swipe or drag on
   the stage, and clicking a side card to centre it.
   Accessibility: a visually hidden aria-live="polite" region announces
   "Card N of M: title" on every change. Off-centre cards get
   aria-hidden="true" and any focusable children are taken out of the tab
   order (tabindex="-1", restored when the card centres). They stay
   clickable for pointer users who want to centre them.
   Without JS the cards are a plain scroll-snap row and the controls stay
   hidden. Reduced motion: CSS removes the transition, so cards reposition
   instantly; every control still works. */

export function floatingUiCarousel(el, opts = {}) {
  const o = { start: 0, loop: true, onChange: null, ...opts };
  const stage = el.querySelector('.fuc-stage') || el;
  const cards = [...el.querySelectorAll('.fuc-card')];
  const prevBtn = el.querySelector('.fuc-prev');
  const nextBtn = el.querySelector('.fuc-next');
  const dotsWrap = el.querySelector('.fuc-dots');
  const live = el.querySelector('.fuc-live');
  if (!cards.length) return { destroy() {} };

  const n = cards.length;
  const title = (card) => card.dataset.title ||
    (card.querySelector('.fuc-card-title') || {}).textContent?.trim() || '';
  const clamp = (i) => Math.min(Math.max(i, 0), n - 1);
  let index = clamp(o.start || 0);
  const cleanups = [];
  const on = (target, type, fn, options) => {
    target.addEventListener(type, fn, options);
    cleanups.push(() => target.removeEventListener(type, fn, options));
  };

  el.classList.add('fuc-js');

  const dots = cards.map((card, i) => {
    if (!dotsWrap) return null;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'fuc-dot';
    b.setAttribute('aria-label', 'Show card ' + (i + 1) + ': ' + title(card));
    on(b, 'click', () => goTo(i));
    dotsWrap.appendChild(b);
    return b;
  });

  const offset = (i) => {
    let off = i - index;
    if (o.loop) {
      off = ((off % n) + n) % n;
      if (off > n / 2) off -= n;
    }
    return off;
  };

  const render = () => {
    cards.forEach((card, i) => {
      const off = offset(i);
      const centre = off === 0;
      card.dataset.pos = String(off);
      card.classList.toggle('is-centre', centre);
      card.setAttribute('aria-hidden', String(!centre));
      card.querySelectorAll('a,button,input,select,textarea,[tabindex]').forEach((f) => {
        if (centre) {
          if (f.dataset.fucTab === 'none') { f.removeAttribute('tabindex'); delete f.dataset.fucTab; }
        } else {
          if (!f.hasAttribute('tabindex')) f.dataset.fucTab = 'none';
          f.setAttribute('tabindex', '-1');
        }
      });
    });
    dots.forEach((d, i) => {
      if (!d) return;
      if (i === index) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    if (prevBtn) prevBtn.disabled = !o.loop && index === 0;
    if (nextBtn) nextBtn.disabled = !o.loop && index === n - 1;
    if (live) live.textContent = 'Card ' + (index + 1) + ' of ' + n + ': ' + title(cards[index]);
  };

  const goTo = (i) => {
    const next = o.loop ? ((i % n) + n) % n : clamp(i);
    if (next === index) { render(); return; }
    index = next;
    render();
    if (typeof o.onChange === 'function') o.onChange(index);
  };
  const next = () => goTo(index + 1);
  const prev = () => goTo(index - 1);

  if (prevBtn) on(prevBtn, 'click', prev);
  if (nextBtn) on(nextBtn, 'click', next);

  on(stage, 'keydown', (e) => {
    const k = { ArrowRight: next, ArrowLeft: prev, Home: () => goTo(0), End: () => goTo(n - 1) }[e.key];
    if (!k) return;
    e.preventDefault();
    k();
  });

  let dragX = null;
  let dragged = false;
  on(stage, 'pointerdown', (e) => { dragX = e.clientX; dragged = false; });
  on(stage, 'pointermove', (e) => {
    if (dragX !== null && Math.abs(e.clientX - dragX) > 8) dragged = true;
  });
  on(stage, 'pointerup', (e) => {
    if (dragX === null) return;
    const dx = e.clientX - dragX;
    dragX = null;
    if (Math.abs(dx) > 40) { dragged = true; dx < 0 ? next() : prev(); }
  });
  on(stage, 'pointercancel', () => { dragX = null; });

  cards.forEach((card, i) => {
    on(card, 'click', () => {
      if (dragged) { dragged = false; return; }
      if (i !== index) goTo(i);
    });
  });

  render();

  return {
    next,
    prev,
    goTo,
    destroy() {
      cleanups.forEach((fn) => fn());
      dots.forEach((d) => d && d.remove());
      el.classList.remove('fuc-js');
      cards.forEach((card) => {
        delete card.dataset.pos;
        card.classList.remove('is-centre');
        card.removeAttribute('aria-hidden');
        card.querySelectorAll('[data-fuc-tab="none"]').forEach((f) => {
          f.removeAttribute('tabindex');
          delete f.dataset.fucTab;
        });
      });
    },
  };
}

if (typeof document !== 'undefined') {
  const init = () => document.querySelectorAll('[data-floating-ui-carousel]').forEach((el) => { if (!el.__fuc) el.__fuc = floatingUiCarousel(el); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
}
