/* bottom-nav.js: Zyqor Components (MIT). No dependencies.
   bottomNav(el, opts) or auto: every [data-bottom-nav] on DOMContentLoaded.
   An iOS-style bottom tab bar: real links, aria-current="page" on the active
   tab, filled icon for the active state, safe-area padding in CSS.
   Keyboard: Tab reaches every tab; Left/Right arrows, Home and End move
   between tabs and activate (app-tab behaviour). Without JS the links still
   jump to their panels. Reduced motion: colour/fill changes are instant. */

export function bottomNav(el, opts = {}) {
  const o = { onChange: null, ...opts };
  const tabs = [...el.querySelectorAll('.bn-tab')];
  if (!tabs.length) return { destroy() {} };
  const cleanups = [];
  let current = tabs.findIndex((t) => t.getAttribute('aria-current') === 'page');
  if (current < 0) current = 0;

  const panelFor = (tab) => {
    const href = tab.getAttribute('href');
    if (!href) return null;
    const doc = el.ownerDocument;
    try {
      const here = new URL(doc.URL);
      const target = new URL(href, here);
      if (target.origin !== here.origin || target.pathname !== here.pathname || !target.hash) return null;
      const id = decodeURIComponent(target.hash.slice(1));
      return el.querySelector(`#${CSS.escape(id)}`) || doc.getElementById(id);
    } catch {
      return null;
    }
  };

  const activate = (i, focus) => {
    current = i;
    tabs.forEach((t, k) => {
      const on = k === i;
      if (on) t.setAttribute('aria-current', 'page');
      else t.removeAttribute('aria-current');
      const panel = panelFor(t);
      if (panel) panel.hidden = !on;
    });
    if (focus) tabs[i].focus();
    if (typeof o.onChange === 'function') o.onChange(tabs[i], i);
  };

  tabs.forEach((tab, i) => {
    const onClick = (e) => {
      if (panelFor(tab)) e.preventDefault();
      activate(i, false);
    };
    const onKeydown = (e) => {
      const n = tabs.length;
      const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      activate((k + n) % n, true);
    };
    tab.addEventListener('click', onClick);
    tab.addEventListener('keydown', onKeydown);
    cleanups.push(() => {
      tab.removeEventListener('click', onClick);
      tab.removeEventListener('keydown', onKeydown);
    });
  });

  activate(current, false);

  return {
    activate: (i) => activate(i, false),
    destroy() { cleanups.forEach((fn) => fn()); },
  };
}

if (typeof document !== 'undefined') {
  const init = () => document.querySelectorAll('[data-bottom-nav]').forEach((el) => { if (!el.__bn) el.__bn = bottomNav(el); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
}
