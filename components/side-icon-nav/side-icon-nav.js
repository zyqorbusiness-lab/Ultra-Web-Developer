/* side-icon-nav.js: Zyqor Components (MIT). No dependencies.
   sideIconNav(el, opts) or auto: every [data-side-icon-nav] on
   DOMContentLoaded.
   A slim vertical icon rail (bottom bar on a phone) that switches an
   associated content panel. The active indicator slides between items;
   the panel fades and rises in on switch (CSS). Keyboard: roving
   tabindex, so Tab lands on the active item only; ArrowUp / ArrowDown
   (and ArrowLeft / ArrowRight in the phone bar), Home and End move and
   activate; Enter and Space activate the focused item. Touch: every
   item is at least 44px; labels are always visible in the phone bar.
   Reduced motion: the indicator jumps instantly and panels switch with
   no fade (CSS). */

export function sideIconNav(el, opts = {}) {
  const o = { onChange: null, ...opts };
  const rail = el.querySelector('.sin-rail') || el;
  const btns = [...el.querySelectorAll('.sin-btn')];
  if (!btns.length) return { activate() {}, destroy() {} };
  const cleanups = [];
  let current = btns.findIndex((b) => b.getAttribute('aria-current') === 'page');
  if (current < 0) current = 0;

  let ind = rail.querySelector('.sin-ind');
  if (!ind) {
    ind = document.createElement('span');
    ind.className = 'sin-ind';
    ind.setAttribute('aria-hidden', 'true');
    rail.prepend(ind);
  }

  const panelFor = (btn) => {
    const id = btn.getAttribute('aria-controls');
    return id ? document.getElementById(id) : null;
  };

  const place = (instant) => {
    const btn = btns[current];
    if (!btn) return;
    if (instant) ind.style.transition = 'none';
    ind.style.left = '0px';
    ind.style.top = '0px';
    ind.style.width = btn.offsetWidth + 'px';
    ind.style.height = btn.offsetHeight + 'px';
    ind.style.transform = 'translate(' + btn.offsetLeft + 'px,' + btn.offsetTop + 'px)';
    if (instant) {
      void ind.offsetWidth;
      ind.style.transition = '';
    }
  };

  const activate = (i, focus) => {
    current = i;
    btns.forEach((btn, k) => {
      const on = k === i;
      if (on) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
      btn.tabIndex = on ? 0 : -1;
      const panel = panelFor(btn);
      if (panel) panel.hidden = !on;
    });
    place(false);
    if (focus) btns[i].focus();
    if (typeof o.onChange === 'function') o.onChange(btns[i], i);
  };

  btns.forEach((btn, i) => {
    const onClick = () => activate(i, false);
    const onKeydown = (e) => {
      const n = btns.length;
      const k = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      activate((k + n) % n, true);
    };
    btn.addEventListener('click', onClick);
    btn.addEventListener('keydown', onKeydown);
    cleanups.push(() => {
      btn.removeEventListener('click', onClick);
      btn.removeEventListener('keydown', onKeydown);
    });
  });

  const onResize = () => place(true);
  window.addEventListener('resize', onResize);
  cleanups.push(() => window.removeEventListener('resize', onResize));

  activate(current, false);
  place(true);

  return {
    activate: (i) => activate(i, false),
    destroy() { cleanups.forEach((fn) => fn()); },
  };
}

if (typeof document !== 'undefined') {
  const init = () => document.querySelectorAll('[data-side-icon-nav]').forEach((el) => { if (!el.__sin) el.__sin = sideIconNav(el); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
}
