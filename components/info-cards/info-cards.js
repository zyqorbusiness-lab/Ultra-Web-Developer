/* info-cards.js: Zyqor Components (MIT). No dependencies.
   infoCards(el, opts) or auto: every [data-info-cards] on DOMContentLoaded.
   A delivery / info 3-card row: each card head is a real button that expands
   a short proof list (aria-expanded / aria-controls). One card open at a time
   by default. Keyboard: Tab reaches each card; arrow keys, Home and End move
   between card heads. Touch: the whole head is the tap target (44px+).
   Reduced motion: the chevron turn is instant (CSS). */

export function infoCards(el, opts = {}) {
  const o = { singleOpen: true, ...opts };
  const heads = [...el.querySelectorAll('.ic-head')];
  const regions = heads.map((h) => {
    const id = h.getAttribute('aria-controls');
    return id ? document.getElementById(id) : h.closest('.ic-card')?.querySelector('.ic-more');
  });
  const cleanups = [];

  const setOpen = (i, open) => {
    const region = regions[i];
    if (!region) return;
    region.hidden = !open;
    heads[i].setAttribute('aria-expanded', String(open));
  };
  const toggle = (i) => {
    const willOpen = regions[i] && regions[i].hidden;
    if (o.singleOpen && willOpen) heads.forEach((_, k) => { if (k !== i) setOpen(k, false); });
    setOpen(i, willOpen);
  };

  heads.forEach((head, i) => {
    const region = regions[i];
    if (region && !region.id) region.id = 'ic-more-' + Math.random().toString(36).slice(2, 8);
    if (region) head.setAttribute('aria-controls', region.id);
    head.setAttribute('aria-expanded', String(region ? !region.hidden : false));
    const onClick = () => toggle(i);
    const onKeydown = (e) => {
      const n = heads.length;
      const k = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      heads[(k + n) % n].focus();
    };
    head.addEventListener('click', onClick);
    head.addEventListener('keydown', onKeydown);
    cleanups.push(() => {
      head.removeEventListener('click', onClick);
      head.removeEventListener('keydown', onKeydown);
    });
  });

  return {
    toggle,
    destroy() { cleanups.forEach((fn) => fn()); },
  };
}

if (typeof document !== 'undefined') {
  const init = () => document.querySelectorAll('[data-info-cards]').forEach((el) => { if (!el.__ic) el.__ic = infoCards(el); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
}
