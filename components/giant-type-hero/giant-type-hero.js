/* giant-type-hero.js: Zyqor Components (MIT). No dependencies.
   giantTypeHero(el, opts) or auto: every [data-giant-type-hero] on
   DOMContentLoaded. Each variant is a real <button aria-pressed> carrying its
   word and colours in data-word / data-accent / data-strong / data-tint.
   Selecting one swaps the giant background word, the headline suffix, the
   blurb and the three CSS variables together (CSS owns the 600ms
   cubic-bezier(.65,0,.35,1) morph; reduced motion makes it instant). The giant
   word is decorative (aria-hidden in the markup); the real heading and a
   polite status line carry the meaning. Keyboard: Tab reaches every variant;
   ArrowLeft / ArrowRight / Home / End move the selection inside the group. */

export function giantTypeHero(el, opts = {}) {
  const o = { onChange: null, ...opts };
  const buttons = [...el.querySelectorAll('.gth-variant')];
  if (!buttons.length) return { destroy() {} };
  const wordEl = el.querySelector('[data-gth-word]');
  const nameEl = el.querySelector('[data-gth-name]');
  const blurbEl = el.querySelector('[data-gth-blurb]');
  const statusEl = el.querySelector('[data-gth-status]');
  let index = Math.max(0, buttons.findIndex((b) => b.getAttribute('aria-pressed') === 'true'));

  const select = (next, focus) => {
    index = (next + buttons.length) % buttons.length;
    const btn = buttons[index];
    const d = btn.dataset;
    if (d.accent) el.style.setProperty('--gth-accent', d.accent);
    if (d.strong) el.style.setProperty('--gth-strong', d.strong);
    if (d.tint) el.style.setProperty('--gth-tint', d.tint);
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    const label = d.label || btn.textContent.trim();
    if (wordEl && d.word) wordEl.textContent = d.word;
    if (nameEl && d.name) nameEl.textContent = d.name;
    if (blurbEl && d.blurb) blurbEl.textContent = d.blurb;
    if (statusEl) statusEl.textContent = 'Variant: ' + label + ' (' + (index + 1) + ' of ' + buttons.length + ')';
    if (focus) btn.focus();
    if (typeof o.onChange === 'function') o.onChange(index, btn);
  };

  const onClick = (e) => select(buttons.indexOf(e.currentTarget));
  const onKeydown = (e) => {
    const i = buttons.indexOf(document.activeElement);
    if (i < 0) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); select(i + 1, true); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); select(i - 1, true); }
    else if (e.key === 'Home') { e.preventDefault(); select(0, true); }
    else if (e.key === 'End') { e.preventDefault(); select(buttons.length - 1, true); }
  };

  buttons.forEach((b) => b.addEventListener('click', onClick));
  el.addEventListener('keydown', onKeydown);
  select(index);

  return {
    select: (i) => select(i),
    destroy() {
      buttons.forEach((b) => b.removeEventListener('click', onClick));
      el.removeEventListener('keydown', onKeydown);
    },
  };
}

if (typeof document !== 'undefined') {
  const init = () => document.querySelectorAll('[data-giant-type-hero]').forEach((el) => { if (!el.__gth) el.__gth = giantTypeHero(el); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
}
