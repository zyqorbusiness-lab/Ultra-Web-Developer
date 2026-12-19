/* footer-wordmark.js: Zyqor Components (MIT). No dependencies.
   - The giant wordmark rises letter by letter when the footer comes into view (and follows the scroll a little).
   - Email link: Gmail compose on desktop, the phone's own mail app (mailto:) on touch devices.
   - Copy button: short press, "Copied" for 1.4 s, then back (no confetti, no giant toast).
   - Live local time for the studio's city (Intl, no library).
   - Back to top: smooth, instant under reduced motion; moves focus to the top of the page.
   - footerWordmark(root) returns { destroy() }: every listener, observer,
     interval, timeout and animation frame it creates is removed by
     destroy(), so the footer can be unmounted cleanly (SPA routes, tests). */
const reduced = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const coarse = () => matchMedia('(hover:none) and (pointer:coarse)').matches;

export function footerWordmark(root) {
  const cleanups = [];
  const on = (target, type, fn, options) => {
    target.addEventListener(type, fn, options);
    cleanups.push(() => target.removeEventListener(type, fn, options));
  };

  const mark = root.querySelector('.fw-mark');
  if (mark && !mark.dataset.split) {
    // role=img: aria-label on a plain div is ignored, and the letters below are aria-hidden,
    // so without it the word vanished for screen readers.
    const word = mark.textContent.trim(); mark.setAttribute('role', 'img'); mark.setAttribute('aria-label', word); mark.textContent = ''; mark.dataset.split = '1';
    [...word].forEach((ch, i) => { const s = document.createElement('span'); s.className = 'fw-l'; s.textContent = ch; s.style.setProperty('--i', i); s.setAttribute('aria-hidden', 'true'); mark.append(s); });
  }

  if (!reduced() && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => { root.classList.toggle('is-in', e.isIntersecting); }, { threshold: 0.25 });
    io.observe(root);
    cleanups.push(() => io.disconnect());
    let raf = 0;
    const par = () => { raf = 0; const r = root.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight - r.top) / r.height)); root.style.setProperty('--fw-p', p.toFixed(3)); };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(par); };
    on(window, 'scroll', onScroll, { passive: true });
    cleanups.push(() => { if (raf) cancelAnimationFrame(raf); raf = 0; });
    par();
  } else root.classList.add('is-in', 'fw--static');

  root.querySelectorAll('[data-email]').forEach((a) => { const em = a.dataset.email; a.href = coarse() ? `mailto:${em}` : `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(em)}`; if (!coarse()) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } });

  root.querySelectorAll('[data-copy]').forEach((b) => {
    let timer = 0;
    const onCopy = async () => {
      const label = b.querySelector('span') || b; const old = label.textContent;
      try { await navigator.clipboard.writeText(b.dataset.copy); label.textContent = 'Copied'; } catch (_) { label.textContent = b.dataset.copy; }
      b.classList.add('is-done');
      clearTimeout(timer);
      timer = setTimeout(() => { label.textContent = old; b.classList.remove('is-done'); }, 1400);
    };
    on(b, 'click', onCopy);
    cleanups.push(() => clearTimeout(timer));
  });

  const clock = root.querySelector('[data-tz]');
  if (clock) {
    const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: clock.dataset.tz });
    const t = () => { clock.textContent = f.format(new Date()); };
    t();
    const id = setInterval(t, 15000);
    cleanups.push(() => clearInterval(id));
  }

  root.querySelectorAll('[data-top]').forEach((b) => {
    const onTop = () => { scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); const tgt = document.querySelector(b.dataset.top) || document.body; tgt.setAttribute('tabindex', '-1'); tgt.focus({ preventScroll: true }); };
    on(b, 'click', onTop);
  });

  return {
    destroy() {
      cleanups.forEach((fn) => fn());
      root.classList.remove('is-in', 'fw--static');
      root.style.removeProperty('--fw-p');
      if (root.__fw) delete root.__fw;
    },
  };
}
if (typeof document !== 'undefined') {
  const init = () => document.querySelectorAll('[data-footer-wordmark]').forEach((el) => { if (!el.__fw) el.__fw = footerWordmark(el); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
}
