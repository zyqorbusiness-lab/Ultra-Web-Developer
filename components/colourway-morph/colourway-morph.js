/* colourway-morph.js: Zyqor Components (MIT). No dependencies.
   colourwayMorph(el, opts) or auto: every [data-colourway-morph] on DOMContentLoaded.
   Each swatch is a real <button aria-pressed> carrying its variant colours in
   data-accent / data-strong / data-tint. Selecting one sets those three CSS
   variables on the root, so the stage background, headline, buttons and the
   product fill all flood to the variant colour together (CSS owns the 600ms
   cubic-bezier(.65,0,.35,1) morph; reduced motion makes it instant).
   Keyboard: Tab reaches every swatch; ArrowLeft / ArrowRight / Home / End move
   the selection inside the group. A polite status line announces the variant. */

export function colourwayMorph(el, opts = {}) {
  if (el.__cm) return el.__cm;
  const o = { onChange: null, ...opts };
  const swatches = [...el.querySelectorAll('.cm-swatch')];
  if (!swatches.length) return { destroy() {} };
  const nameEl = el.querySelector('[data-cm-name]');
  const blurbEl = el.querySelector('[data-cm-blurb]');
  const statusEl = el.querySelector('[data-cm-status]');
  const initial = { pressed: swatches.map((b) => b.getAttribute('aria-pressed')), name: nameEl && nameEl.textContent, blurb: blurbEl && blurbEl.textContent, status: statusEl && statusEl.textContent };
  let index = Math.max(0, swatches.findIndex((b) => b.getAttribute('aria-pressed') === 'true'));

  const select = (next, focus) => {
    index = (next + swatches.length) % swatches.length;
    const btn = swatches[index];
    const d = btn.dataset;
    if (d.accent) el.style.setProperty('--cm-accent', d.accent);
    if (d.strong) el.style.setProperty('--cm-strong', d.strong);
    if (d.tint) el.style.setProperty('--cm-tint', d.tint);
    swatches.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    const label = d.label || btn.textContent.trim();
    if (nameEl && d.name) nameEl.textContent = d.name;
    if (blurbEl && d.blurb) blurbEl.textContent = d.blurb;
    if (statusEl) statusEl.textContent = 'Colourway: ' + label + ' (' + (index + 1) + ' of ' + swatches.length + ')';
    if (focus) btn.focus();
    if (typeof o.onChange === 'function') o.onChange(index, btn);
  };

  const onClick = (e) => select(swatches.indexOf(e.currentTarget));
  const onKeydown = (e) => {
    const i = swatches.indexOf(document.activeElement);
    if (i < 0) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); select(i + 1, true); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); select(i - 1, true); }
    else if (e.key === 'Home') { e.preventDefault(); select(0, true); }
    else if (e.key === 'End') { e.preventDefault(); select(swatches.length - 1, true); }
  };

  swatches.forEach((b) => b.addEventListener('click', onClick));
  el.addEventListener('keydown', onKeydown);
  select(index);

  const api = {
    select: (i) => select(i),
    destroy() {
      swatches.forEach((b) => b.removeEventListener('click', onClick));
      el.removeEventListener('keydown', onKeydown);
      ['--cm-accent', '--cm-strong', '--cm-tint'].forEach((v) => el.style.removeProperty(v));
      swatches.forEach((b, i) => b.setAttribute('aria-pressed', initial.pressed[i]));
      if (nameEl && initial.name != null) nameEl.textContent = initial.name;
      if (blurbEl && initial.blurb != null) blurbEl.textContent = initial.blurb;
      if (statusEl && initial.status != null) statusEl.textContent = initial.status;
      delete el.__cm;
    },
  };
  el.__cm = api; return api;
}

if (typeof document !== 'undefined') {
  const init = () => document.querySelectorAll('[data-colourway-morph]').forEach((el) => { if (!el.__cm) el.__cm = colourwayMorph(el); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
}
