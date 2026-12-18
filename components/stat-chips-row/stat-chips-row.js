/* stat-chips-row.js: Zyqor Components (MIT). No dependencies.
   statChipsRow(el, opts) or auto: every [data-stat-chips-row] on
   DOMContentLoaded.
   A numbers row: 3 to 4 stat chips (big number, small label) split by
   hairline dividers, plus an optional avatar cluster of initial circles.
   When the row scrolls into view each number counts up from 0 to its final
   value over about 1200ms with an ease-out curve, staggered by 90ms per
   chip, and the avatar circles pop in with the same stagger.
   Accessibility: the animated number and label sit in an aria-hidden
   wrapper; a visually hidden span next to it carries the final value as
   plain text, so screen readers always hear the finished number, never the
   count. The HTML ships with final values in place, so without JS (or if
   JS fails) the correct numbers are already on screen.
   Keyboard: nothing interactive; no key handling. Touch: nothing to tap.
   Reduced motion: final values stay as written and avatars appear at once. */

export function statChipsRow(el, opts = {}) {
  const o = { duration: 1200, stagger: 90, threshold: 0.3, ...opts };
  const chips = [...el.querySelectorAll('.scr-chip[data-value]')];
  const avatars = [...el.querySelectorAll('.scr-avatar')];
  avatars.forEach((a, i) => a.style.setProperty('--scr-i', String(i)));

  const format = (value, chip) => {
    const decimals = Number(chip.dataset.decimals || 0);
    const num = value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    return (chip.dataset.prefix || '') + num + (chip.dataset.suffix || '');
  };

  const reduced = typeof matchMedia !== 'undefined' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced || typeof IntersectionObserver === 'undefined') {
    el.classList.add('is-in');
    return { destroy() { el.classList.remove('is-in'); } };
  }

  el.classList.add('scr-js');
  const frames = new Set();
  let started = false;

  const countUp = (chip, delay) => {
    const numEl = chip.querySelector('.scr-num');
    if (!numEl) return;
    const target = Number(chip.dataset.value);
    if (!Number.isFinite(target)) return;
    numEl.textContent = format(0, chip);
    let start = null;
    const step = (now) => {
      if (start === null) start = now + delay;
      const t = Math.min(Math.max((now - start) / o.duration, 0), 1);
      const eased = 1 - Math.pow(1 - t, 3);
      numEl.textContent = format(target * eased, chip);
      if (t < 1) {
        const id = requestAnimationFrame(step);
        frames.add(id);
      } else {
        numEl.textContent = format(target, chip);
      }
    };
    const id = requestAnimationFrame(step);
    frames.add(id);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !started) {
        started = true;
        el.classList.add('is-in');
        chips.forEach((chip, i) => countUp(chip, i * o.stagger));
        io.disconnect();
      }
    });
  }, { threshold: o.threshold });
  io.observe(el);

  return {
    destroy() {
      io.disconnect();
      frames.forEach((id) => cancelAnimationFrame(id));
      frames.clear();
      el.classList.remove('scr-js', 'is-in');
      chips.forEach((chip) => {
        const numEl = chip.querySelector('.scr-num');
        if (numEl) numEl.textContent = format(Number(chip.dataset.value) || 0, chip);
      });
    },
  };
}

if (typeof document !== 'undefined') {
  const init = () => document.querySelectorAll('[data-stat-chips-row]').forEach((el) => { if (!el.__scr) el.__scr = statChipsRow(el); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
}
