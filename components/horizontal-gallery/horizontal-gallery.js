/* horizontal-gallery.js: Zyqor Components (MIT). No dependencies.
   horizontalGallery(el, opts) or auto: every [data-horizontal-gallery] on
   DOMContentLoaded. On wide screens the section pins (CSS sticky) and
   vertical scroll travels the track sideways, with per-card media parallax,
   a progress bar, a counter, drag to scroll and prev / next buttons.
   On narrow screens, and under reduced motion, the same markup becomes a
   native horizontal scroll-snap row: no pin, no transforms, full touch
   scrolling, and the bar follows scrollLeft instead. */

(function () {
  'use strict';

  function horizontalGallery(el, opts) {
    var o = { breakpoint: 860, onCard: null };
    if (opts) for (var k in opts) o[k] = opts[k];
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var pin = el.querySelector('.hg-pin');
    var track = el.querySelector('.hg-track');
    var cards = Array.prototype.slice.call(el.querySelectorAll('.hg-card'));
    var bar = el.querySelector('.hg-fill');
    var count = el.querySelector('[data-hg-count]');
    var prev = el.querySelector('[data-hg-prev]');
    var next = el.querySelector('[data-hg-next]');
    if (!pin || !track || !cards.length) return { destroy: function () {} };

    function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
    var pinned = false, dist = 0, pT = 0, pS = 0, raf = 0, last = performance.now(), active = -1;

    function mode() { return !reduce && window.innerWidth > o.breakpoint; }

    function layout() {
      pinned = mode();
      el.classList.toggle('is-pinned', pinned);
      if (pinned) {
        dist = Math.max(0, track.scrollWidth - pin.clientWidth);
        el.style.height = (pin.offsetHeight + dist) + 'px';
      } else {
        dist = 0;
        el.style.height = '';
        track.style.transform = '';
      }
      read();
    }

    function progress() {
      if (pinned) {
        var r = el.getBoundingClientRect();
        return clamp(-r.top / (dist || 1), 0, 1);
      }
      var max = track.scrollWidth - track.clientWidth;
      return max > 0 ? clamp(track.scrollLeft / max, 0, 1) : 0;
    }

    function paint(p) {
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      var ci = Math.min(cards.length - 1, Math.floor(p * cards.length * 0.999));
      if (count) count.textContent = String(ci + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0');
      if (ci !== active) {
        active = ci;
        cards.forEach(function (c, i) { c.classList.toggle('is-active', i === ci); });
        if (typeof o.onCard === 'function') o.onCard(ci, cards[ci]);
      }
    }

    function frame(now) {
      raf = 0;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      pS = pS + (pT - pS) * (1 - Math.exp(-9 * dt));
      if (Math.abs(pT - pS) < 0.0004) pS = pT;
      track.style.transform = 'translate3d(' + (-dist * pS).toFixed(1) + 'px,0,0)';
      /* Per-card media parallax: the artwork drifts against the travel. */
      cards.forEach(function (c) {
        var art = c.querySelector('.hg-art');
        if (!art) return;
        var r = c.getBoundingClientRect();
        var k = clamp((r.left + r.width / 2) / window.innerWidth, 0, 1);
        art.style.transform = 'translateX(' + ((k - 0.5) * -28).toFixed(1) + 'px) scale(1.12)';
      });
      paint(pS);
      if (pS !== pT) raf = requestAnimationFrame(frame);
    }

    function read() {
      pT = progress();
      if (pinned) { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
      else paint(pT);
    }

    function goToCard(i) {
      i = clamp(i, 0, cards.length - 1);
      if (pinned) {
        var r = el.getBoundingClientRect();
        var top = r.top + window.scrollY;
        var step = cards.length > 1 ? dist / (cards.length - 1) : 0;
        window.scrollTo({ top: top + step * i, behavior: reduce ? 'auto' : 'smooth' });
      } else {
        cards[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'start', block: 'nearest' });
      }
    }

    if (prev) prev.addEventListener('click', function () { goToCard(active - 1); });
    if (next) next.addEventListener('click', function () { goToCard(active + 1); });

    /* Drag to scroll (mouse only, pinned mode): the drag moves the page
       scroll, so the track follows through the same scrub. A click after a
       real drag is swallowed so card links do not fire by accident. */
    var dragging = false, sx = 0, sy0 = 0, moved = 0;
    track.addEventListener('pointerdown', function (e) {
      if (!pinned || e.pointerType !== 'mouse' || e.button !== 0) return;
      dragging = true; moved = 0; sx = e.clientX; sy0 = window.scrollY;
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - sx;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 6) { el.classList.add('is-dragging'); window.scrollTo(0, sy0 - dx * 1.4); }
    }, { passive: true });
    window.addEventListener('pointerup', function () {
      if (!dragging) return;
      dragging = false;
      setTimeout(function () { el.classList.remove('is-dragging'); }, 0);
    });
    track.addEventListener('click', function (e) {
      if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; }
    }, true);
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });

    function onScroll() { read(); }
    function onResize() { layout(); }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    track.addEventListener('scroll', onScroll, { passive: true });

    layout();

    return {
      goTo: goToCard,
      destroy: function () {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
        track.removeEventListener('scroll', onScroll);
        if (raf) cancelAnimationFrame(raf);
      }
    };
  }

  window.ZyqorComponents = window.ZyqorComponents || {};
  window.ZyqorComponents.horizontalGallery = horizontalGallery;

  if (typeof document !== 'undefined') {
    var init = function () {
      document.querySelectorAll('[data-horizontal-gallery]').forEach(function (el) {
        if (!el.__hg) el.__hg = horizontalGallery(el);
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }
})();
