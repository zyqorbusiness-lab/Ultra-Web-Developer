/* exploded-callouts.js: Zyqor Components (MIT). No dependencies.
   explodedCallouts(el, opts) or auto: every [data-exploded-callouts] on
   DOMContentLoaded. A real toggle <button aria-expanded> separates the SVG
   layers (CSS owns the 600ms cubic-bezier(.65,0,.35,1) move) and fades in the
   pill labels; pressing it again assembles the product. The diagram also
   explodes once when it first scrolls into view (IntersectionObserver),
   unless the user prefers reduced motion or has already used the toggle.
   Reduced motion: separation is instant and nothing auto-opens. */

const reduced = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

export function explodedCallouts(el, opts = {}) {
  const o = { autoOnView: true, onToggle: null, ...opts };
  const toggle = el.querySelector('.ec-toggle');
  const region = el.querySelector('.ec-figure');
  const label = el.querySelector('[data-ec-label]');
  const status = el.querySelector('[data-ec-status]');
  if (!toggle || !region) return { destroy() {} };
  if (!region.id) region.id = 'ec-figure-' + Math.random().toString(36).slice(2, 8);
  toggle.setAttribute('aria-controls', region.id);

  let exploded = el.classList.contains('is-exploded');
  let touched = false;
  const setExploded = (next) => {
    exploded = next;
    el.classList.toggle('is-exploded', exploded);
    toggle.setAttribute('aria-expanded', String(exploded));
    if (label) label.textContent = exploded ? 'Assemble the lamp' : 'Explode the view';
    if (status) status.textContent = exploded ? 'Exploded view: 4 parts labelled' : 'Assembled view';
    if (typeof o.onToggle === 'function') o.onToggle(exploded);
  };
  const onToggleClick = () => { touched = true; setExploded(!exploded); };
  toggle.addEventListener('click', onToggleClick);
  setExploded(exploded);

  let io = null;
  if (o.autoOnView && !reduced() && typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          if (!touched && !exploded) setExploded(true);
          io.disconnect();
        }
      }
    }, { threshold: 0.35 });
    io.observe(region);
  }

  return {
    explode: () => { touched = true; setExploded(true); },
    assemble: () => { touched = true; setExploded(false); },
    destroy() {
      toggle.removeEventListener('click', onToggleClick);
      if (io) io.disconnect();
    },
  };
}

if (typeof document !== 'undefined') {
  const init = () => document.querySelectorAll('[data-exploded-callouts]').forEach((el) => { if (!el.__ec) el.__ec = explodedCallouts(el); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
}
