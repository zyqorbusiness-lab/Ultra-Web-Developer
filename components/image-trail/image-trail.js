/* image-trail.js: Zyqor Components (MIT). No dependencies.
   1) imageTrail(area): images appear under the pointer as it travels (every ~90 px), rise in, then fall away.
      On touch, a tap or a drag across the area leaves the same trail.
      Keyboard parity: the area is focusable (Tab); arrow keys move a small
      reticle across it and leave the same trail, Enter/Space drops an image
      at the reticle, Home recentres it. The reticle only shows while the
      area holds keyboard focus.
   2) hoverReveal(list): each row of a list shows its image beside the pointer, leaning with the pointer's speed.
      Keyboard: tabbing to a row shows its image beside that row (same float,
      parked at the row), so the reveal is never hover-only.
      On touch, tapping a row opens its image inline (the list works as an accordion).
   Both honour prefers-reduced-motion (no trail; rows show a still image inline instead).
   Both return { destroy() } that removes every listener they added. */
const reduced = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const fine = () => matchMedia('(hover:hover) and (pointer:fine)').matches;

export function imageTrail(area, opts = {}) {
  const srcs = opts.images || JSON.parse(area.dataset.images || '[]');
  const o = { step: +area.dataset.step || 90, life: 900, max: 9, keyStep: 28, ...opts };
  const cleanups = [];
  const on = (target, type, fn, options) => {
    target.addEventListener(type, fn, options);
    cleanups.push(() => target.removeEventListener(type, fn, options));
  };
  if (reduced() || !srcs.length) { area.classList.add('it--static'); return { spawn() {}, destroy() {} }; }
  const pool = srcs.map((s) => { const i = new Image(); i.decoding = 'async'; i.src = s; i.alt = ''; i.className = 'it-img'; i.draggable = false; return i; });
  let k = 0, lx = null, ly = null, z = 1; const live = [];
  const spawn = (x, y, dx = 0, dy = 0) => {
    const tpl = pool[k++ % pool.length]; const el = tpl.cloneNode(); el.setAttribute('aria-hidden', 'true');
    const r = area.getBoundingClientRect();
    el.style.left = (x - r.left) + 'px'; el.style.top = (y - r.top) + 'px'; el.style.zIndex = z++;
    el.style.setProperty('--it-dx', (dx * 0.6).toFixed(1) + 'px'); el.style.setProperty('--it-dy', (dy * 0.6).toFixed(1) + 'px');
    el.style.setProperty('--it-rot', ((Math.random() - 0.5) * 10).toFixed(1) + 'deg');
    area.append(el); live.push(el);
    requestAnimationFrame(() => el.classList.add('is-in'));
    setTimeout(() => { el.classList.add('is-out'); setTimeout(() => el.remove(), 700); }, o.life);
    while (live.length > o.max) { const old = live.shift(); old.classList.add('is-out'); setTimeout(() => old.remove(), 700); }
  };
  const move = (e) => {
    if (lx === null) { lx = e.clientX; ly = e.clientY; return; }
    const dx = e.clientX - lx, dy = e.clientY - ly;
    if (Math.hypot(dx, dy) >= o.step) { spawn(e.clientX, e.clientY, dx, dy); lx = e.clientX; ly = e.clientY; }
  };
  on(area, 'pointermove', move, { passive: true });
  on(area, 'pointerleave', () => { lx = ly = null; });
  on(area, 'pointerdown', (e) => { if (e.pointerType !== 'mouse') { spawn(e.clientX, e.clientY); lx = e.clientX; ly = e.clientY; } });

  /* --- keyboard parity: a virtual cursor driven by the arrow keys --- */
  if (!area.hasAttribute('tabindex')) area.tabIndex = 0;
  if (!area.hasAttribute('aria-label')) {
    area.setAttribute('aria-label', 'Image trail area. Use the arrow keys to move the marker and leave a trail, Enter to drop an image.');
  }
  const reticle = document.createElement('span');
  reticle.className = 'it-key'; reticle.setAttribute('aria-hidden', 'true');
  area.append(reticle);
  const key = { x: 0.5, y: 0.5, lx: null, ly: null, placed: false };
  const placeReticle = () => {
    const r = area.getBoundingClientRect();
    reticle.style.left = (key.x * r.width) + 'px';
    reticle.style.top = (key.y * r.height) + 'px';
    return r;
  };
  const keySpawn = (r, dx, dy) => {
    const cx = r.left + key.x * r.width, cy = r.top + key.y * r.height;
    if (key.lx === null) { key.lx = cx; key.ly = cy; return; }
    const ddx = cx - key.lx, ddy = cy - key.ly;
    if (Math.hypot(ddx, ddy) >= o.step) { spawn(cx, cy, dx ?? ddx, dy ?? ddy); key.lx = cx; key.ly = cy; }
  };
  on(area, 'focus', () => { area.classList.add('is-key'); if (!key.placed) { placeReticle(); key.placed = true; } });
  on(area, 'blur', () => { area.classList.remove('is-key'); key.lx = key.ly = null; });
  on(area, 'keydown', (e) => {
    const r = area.getBoundingClientRect();
    const stepPx = e.shiftKey ? o.keyStep * 2.5 : o.keyStep;
    const sx = stepPx / Math.max(1, r.width), sy = stepPx / Math.max(1, r.height);
    let handled = true;
    if (e.key === 'ArrowLeft') key.x -= sx;
    else if (e.key === 'ArrowRight') key.x += sx;
    else if (e.key === 'ArrowUp') key.y -= sy;
    else if (e.key === 'ArrowDown') key.y += sy;
    else if (e.key === 'Home') { key.x = 0.5; key.y = 0.5; key.lx = key.ly = null; }
    else if (e.key === 'Enter' || e.key === ' ') {
      const cx = r.left + key.x * r.width, cy = r.top + key.y * r.height;
      spawn(cx, cy); key.lx = cx; key.ly = cy;
    } else handled = false;
    if (!handled) return;
    e.preventDefault();
    key.x = Math.min(0.96, Math.max(0.04, key.x));
    key.y = Math.min(0.92, Math.max(0.08, key.y));
    placeReticle();
    if (e.key.startsWith('Arrow')) keySpawn(r);
  });

  return {
    spawn,
    destroy() {
      cleanups.forEach((fn) => fn());
      reticle.remove();
      live.forEach((el) => el.remove());
      area.classList.remove('is-key');
      if (area.__it) delete area.__it;
    },
  };
}

export function hoverReveal(list) {
  const cleanups = [];
  const on = (target, type, fn, options) => {
    target.addEventListener(type, fn, options);
    cleanups.push(() => target.removeEventListener(type, fn, options));
  };
  const rows = [...list.querySelectorAll('.hr-row')];
  const float = document.createElement('div'); float.className = 'hr-float'; float.setAttribute('aria-hidden', 'true');
  const imgs = rows.map((r) => { const i = new Image(); i.src = r.dataset.img; i.alt = ''; i.decoding = 'async'; float.append(i); return i; });
  list.append(float);
  const s = { x: 0, y: 0, fx: 0, fy: 0, vx: 0, raf: 0, on: false };
  const frame = () => {
    s.fx += (s.x - s.fx) * 0.14; s.fy += (s.y - s.fy) * 0.14; const v = (s.x - s.fx);
    float.style.transform = `translate3d(${s.fx.toFixed(1)}px,${s.fy.toFixed(1)}px,0) rotate(${Math.max(-12, Math.min(12, v * 0.08)).toFixed(2)}deg)`;
    s.raf = (s.on || Math.abs(s.x - s.fx) > 0.5) ? requestAnimationFrame(frame) : 0;
  };
  const kick = () => { if (!s.raf) s.raf = requestAnimationFrame(frame); };
  const show = (i) => { imgs.forEach((im, k) => im.classList.toggle('is-active', k === i)); };
  const parkAtRow = (row) => {
    const lr = list.getBoundingClientRect(), rr = row.getBoundingClientRect();
    s.x = Math.min(lr.width * 0.55, Math.max(24, lr.width - 360));
    s.y = rr.top - lr.top + rr.height / 2;
    if (!s.on) { s.fx = s.x; s.fy = s.y; }
    s.on = true; float.classList.add('is-on'); list.classList.add('is-hovering');
    kick();
  };
  if (fine() && !reduced()) {
    on(list, 'pointermove', (e) => { const r = list.getBoundingClientRect(); s.x = e.clientX - r.left; s.y = e.clientY - r.top; kick(); }, { passive: true });
    rows.forEach((row, i) => {
      on(row, 'pointerenter', (e) => { if (e.pointerType !== 'mouse') return; if (!s.on) { const r = list.getBoundingClientRect(); s.fx = s.x = e.clientX - r.left; s.fy = s.y = e.clientY - r.top; } s.on = true; show(i); float.classList.add('is-on'); list.classList.add('is-hovering'); row.classList.add('is-hover'); });
      on(row, 'pointerleave', () => row.classList.remove('is-hover'));
      /* keyboard: focusing a row parks the float beside it and reveals its image */
      on(row, 'focusin', () => { show(i); row.classList.add('is-hover'); parkAtRow(row); });
      on(row, 'focusout', (e) => {
        if (row.contains(e.relatedTarget)) return;
        row.classList.remove('is-hover');
        if (!list.contains(e.relatedTarget)) { s.on = false; float.classList.remove('is-on'); list.classList.remove('is-hovering'); }
      });
    });
    on(list, 'pointerleave', () => { if (list.contains(document.activeElement)) return; s.on = false; float.classList.remove('is-on'); list.classList.remove('is-hovering'); });
  } else {
    // touch / reduced motion: inline images, one open at a time
    list.classList.add('hr--inline');
    rows.forEach((row) => {
      const btn = row.querySelector('.hr-toggle'); const pane = row.querySelector('.hr-pane');
      if (pane && !pane.querySelector('img')) { const i = new Image(); i.src = row.dataset.img; i.alt = row.dataset.alt || ''; i.loading = 'lazy'; i.decoding = 'async'; pane.append(i); }
      if (btn) on(btn, 'click', (e) => {
        if (e.target.closest('a')) return;
        const open = row.classList.toggle('is-open'); btn.setAttribute('aria-expanded', open);
        rows.forEach((r) => { if (r !== row && r.classList.contains('is-open')) { r.classList.remove('is-open'); r.querySelector('.hr-toggle')?.setAttribute('aria-expanded', 'false'); } });
      });
    });
  }
  return {
    destroy() {
      cleanups.forEach((fn) => fn());
      if (s.raf) cancelAnimationFrame(s.raf);
      float.remove();
      list.classList.remove('is-hovering', 'hr--inline');
      rows.forEach((r) => r.classList.remove('is-hover', 'is-open'));
      if (list.__hr) delete list.__hr;
    },
  };
}
if (typeof document !== 'undefined') {
  const init = () => { document.querySelectorAll('[data-image-trail]').forEach((el) => { if (!el.__it) el.__it = imageTrail(el); }); document.querySelectorAll('[data-hover-reveal]').forEach((el) => { if (!el.__hr) el.__hr = hoverReveal(el); }); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
}
