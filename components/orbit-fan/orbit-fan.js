/* orbit-fan.js: Zyqor Components (MIT). No dependencies.
   orbitFan(el, opts) or auto: every [data-orbit-fan] on DOMContentLoaded.
   Items sit on a fan; selecting one rotates it to the front. Controls: the
   item cards themselves (real <button aria-pressed>), Prev / Next buttons,
   numbered dots, ArrowLeft / ArrowRight / Home / End, and drag or swipe on
   the stage (pointer events, 40px threshold). Position is written as CSS
   variables (--of-off, --of-drop, --of-s, --of-o, --of-z) so CSS owns the
   600ms cubic-bezier(.65,0,.35,1) move. Reduced motion: CSS turns the fan
   into a plain grid; selection, buttons and announcements still work. */

export function orbitFan(el, opts = {}) {
  const o = { onChange: null, ...opts };
  const items = [...el.querySelectorAll('.of-item')];
  const stage = el.querySelector('.of-stage');
  const prev = el.querySelector('[data-of-prev]');
  const next = el.querySelector('[data-of-next]');
  const dotsWrap = el.querySelector('.of-dots');
  const status = el.querySelector('[data-of-status]');
  if (!items.length) return { destroy() {} };
  const n = items.length;
  let index = Math.max(0, items.findIndex((b) => b.getAttribute('aria-pressed') === 'true'));

  const dots = items.map((item, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'of-dot';
    b.textContent = String(i + 1).padStart(2, '0');
    const name = item.querySelector('b');
    b.setAttribute('aria-label', 'Show item ' + (i + 1) + (name ? ': ' + name.textContent.trim() : ''));
    b.addEventListener('click', () => select(i));
    if (dotsWrap) dotsWrap.appendChild(b);
    return b;
  });

  const offsetOf = (i) => {
    let d = i - index;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  const select = (next, focus) => {
    index = ((next % n) + n) % n;
    items.forEach((item, i) => {
      const off = offsetOf(i);
      const dist = Math.abs(off);
      item.style.setProperty('--of-off', String(off));
      item.style.setProperty('--of-drop', String(dist * 20));
      item.style.setProperty('--of-s', String(Math.max(0.62, 1 - dist * 0.13)));
      // .65 is the floor that keeps an inactive item's label above 4.5:1 on this background (measured 4.55); .35 was 2.05:1.
      item.style.setProperty('--of-o', String(Math.max(0.65, 1 - dist * 0.14)));
      item.style.setProperty('--of-z', String(10 - dist));
      item.setAttribute('aria-pressed', String(i === index));
    });
    dots.forEach((d, i) => {
      if (i === index) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    const name = items[index].querySelector('b');
    if (status) status.textContent = 'Showing: ' + (name ? name.textContent.trim() : 'Item ' + (index + 1)) + ' (' + (index + 1) + ' of ' + n + ')';
    if (focus) items[index].focus();
    if (typeof o.onChange === 'function') o.onChange(index, items[index]);
  };

  const onItem = (e) => select(items.indexOf(e.currentTarget));
  const onPrev = () => select(index - 1);
  const onNext = () => select(index + 1);
  const onKeydown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); select(index + 1, true); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); select(index - 1, true); }
    else if (e.key === 'Home') { e.preventDefault(); select(0, true); }
    else if (e.key === 'End') { e.preventDefault(); select(n - 1, true); }
  };

  let dragX = null;
  const onDown = (e) => { dragX = e.clientX; };
  const onUp = (e) => {
    if (dragX === null) return;
    const dx = e.clientX - dragX;
    dragX = null;
    if (Math.abs(dx) < 40) return;
    select(index + (dx < 0 ? 1 : -1));
  };
  const onCancel = () => { dragX = null; };

  items.forEach((b) => b.addEventListener('click', onItem));
  if (prev) prev.addEventListener('click', onPrev);
  if (next) next.addEventListener('click', onNext);
  el.addEventListener('keydown', onKeydown);
  if (stage) {
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onCancel);
  }
  select(index);

  return {
    select: (i) => select(i),
    next: () => select(index + 1),
    prev: () => select(index - 1),
    destroy() {
      items.forEach((b) => b.removeEventListener('click', onItem));
      if (prev) prev.removeEventListener('click', onPrev);
      if (next) next.removeEventListener('click', onNext);
      el.removeEventListener('keydown', onKeydown);
      if (stage) {
        stage.removeEventListener('pointerdown', onDown);
        stage.removeEventListener('pointerup', onUp);
        stage.removeEventListener('pointercancel', onCancel);
      }
      dots.forEach((d) => d.remove());
    },
  };
}

if (typeof document !== 'undefined') {
  const init = () => document.querySelectorAll('[data-orbit-fan]').forEach((el) => { if (!el.__of) el.__of = orbitFan(el); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
}
