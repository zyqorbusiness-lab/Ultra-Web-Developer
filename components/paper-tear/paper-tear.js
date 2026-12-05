/* paper-tear.js: Zyqor Components (MIT). No dependencies.
   paperTear(el, opts) or auto: every [data-paper-tear] on DOMContentLoaded.
   A paper layer covers the stage in two halves split by a seeded jagged
   line. Scrolling tears it open: the halves slide and rotate apart while
   pale fibre edges ride along the rip, revealing the content beneath.
   The tear line is rebuilt on resize (height-only phone URL-bar changes are
   ignored). A button scrolls through the tear for keyboard users.
   Reduced motion: the paper is gone and the content simply shows. */

(function () {
  'use strict';

  var uid = 0;

  function paperTear(el, opts) {
    var o = { seed: 23, onOpen: null };
    if (opts) for (var k in opts) o[k] = opts[k];
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var coarse = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    var stage = el.querySelector('.pt-stage');
    var wraps = Array.prototype.slice.call(el.querySelectorAll('.pt-tw'));
    var halves = Array.prototype.slice.call(el.querySelectorAll('.pt-half'));
    var fibs = Array.prototype.slice.call(el.querySelectorAll('.pt-fib'));
    var cue = el.querySelector('.pt-cue');
    var content = el.querySelector('.pt-content');
    var openBtn = el.querySelector('[data-pt-open]');
    if (!stage || wraps.length < 2 || halves.length < 2) return { destroy: function () {} };
    var id = 'pt' + (++uid);
    var isM = window.innerWidth <= 720;
    var W = 0, H = 0, lastW = 0, done = false, opened = false;

    function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
    function eio(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function eo(t) { return 1 - Math.pow(1 - t, 4); }
    function ss(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

    /* Seeded RNG so the tear line is the same on every load. */
    function rng(seed) {
      var s = seed % 2147483647;
      if (s <= 0) s += 2147483646;
      return function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    }

    function buildPaths() {
      var r = stage.getBoundingClientRect();
      W = Math.round(r.width); H = Math.round(r.height);
      if (W < 40 || H < 40) return;
      var rnd = rng(o.seed);
      var pts = [];
      var step = isM ? 16 : 11;
      for (var y = -50; y <= H + 50; y += step * (0.55 + rnd() * 0.9)) {
        var base = W * (isM ? 0.5 : 0.545) + Math.sin((y / H) * Math.PI * 1.55 + 0.5) * W * (isM ? 0.08 : 0.05) + Math.sin((y / H) * Math.PI * 5.1) * W * 0.012;
        pts.push([base + (rnd() - 0.5) * (isM ? 12 : 18), y]);
      }
      function P(a) { return a.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L'); }
      halves[0].style.clipPath = "path('M-80 -60 L" + P(pts) + ' L-80 ' + (H + 60) + "Z')";
      halves[1].style.clipPath = "path('M" + (W + 80) + ' -60 L' + P(pts) + ' L' + (W + 80) + ' ' + (H + 60) + "Z')";
      /* Paper fibre: the pale torn core of the paper along each edge. */
      var w = 6;
      var offL = pts.map(function (p) { w = clamp(w + (rnd() - 0.5) * 5, 3, isM ? 9 : 13); return [p[0] - w, p[1]]; });
      var w2 = 2;
      var offR = pts.map(function (p) { w2 = clamp(w2 + (rnd() - 0.5) * 2.4, 1, 4.5); return [p[0] + w2, p[1]]; });
      var fl = 'M' + P(pts) + ' L' + P(offL.slice().reverse()) + 'Z';
      var fr = 'M' + P(pts) + ' L' + P(offR.slice().reverse()) + 'Z';
      var defs = '<defs><filter id="' + id + '-fz" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="' + (isM ? 3 : 5) + '"/></filter>' +
        '<linearGradient id="' + id + '-fg" x1="0" x2="1"><stop offset="0" stop-color="#cdb08c"/><stop offset=".7" stop-color="#efe0c8"/><stop offset="1" stop-color="#fff6e6"/></linearGradient></defs>';
      if (fibs[0]) { fibs[0].setAttribute('viewBox', '0 0 ' + W + ' ' + H); fibs[0].innerHTML = defs + '<path d="' + fl + '" fill="url(#' + id + '-fg)" filter="url(#' + id + '-fz)"/>'; }
      if (fibs[1]) { fibs[1].setAttribute('viewBox', '0 0 ' + W + ' ' + H); fibs[1].innerHTML = '<path d="' + fr + '" fill="#d9c09f" opacity=".9"/>'; }
    }

    function progress() {
      var r = el.getBoundingClientRect();
      var span = r.height - window.innerHeight;
      return clamp(-r.top / (span || 1), 0, 1);
    }

    function apply(p) {
      /* A slow start (the paper resists), then the tear runs. */
      var e = p < 0.12 ? (p / 0.12) * 0.025 : 0.025 + 0.975 * eio((p - 0.12) / 0.88);
      wraps[0].style.transform = 'translate(' + (-e * 64) + 'vw,' + (e * 7) + 'vh) rotate(' + (-e * 9) + 'deg)';
      wraps[1].style.transform = 'translate(' + (e * 66) + 'vw,' + (-e * 5) + 'vh) rotate(' + (e * 8) + 'deg)';
      if (cue) cue.style.opacity = String(1 - ss(0, 0.12, p));
      if (content) {
        var rev = ss(0.3, 0.95, p);
        content.style.opacity = String(0.25 + 0.75 * rev);
        content.style.transform = 'translateY(' + ((1 - eo(rev)) * 36).toFixed(1) + 'px) scale(' + (0.97 + 0.03 * rev).toFixed(3) + ')';
      }
      var isDone = p >= 0.999;
      if (isDone !== done) {
        done = isDone;
        el.classList.toggle('is-open', done);
        if (done && !opened) { opened = true; if (typeof o.onOpen === 'function') o.onOpen(); }
      }
    }

    var ticking = false;
    function read() { ticking = false; apply(progress()); }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(read); } }
    function onResize() {
      var w = window.innerWidth, h = window.innerHeight;
      if (coarse && w === lastW && Math.abs(h - H) < 140) return; /* phone URL bar: ignore */
      lastW = w; isM = w <= 720;
      buildPaths(); read();
    }

    if (openBtn) {
      openBtn.addEventListener('click', function () {
        var r = el.getBoundingClientRect();
        var top = r.top + window.scrollY;
        var span = r.height - window.innerHeight;
        window.scrollTo({ top: top + span, behavior: reduce ? 'auto' : 'smooth' });
      });
    }

    buildPaths();
    if (reduce) {
      el.classList.add('is-open');
      if (content) { content.style.opacity = '1'; content.style.transform = 'none'; }
    } else {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize);
      read();
    }

    return {
      open: function () { if (openBtn) openBtn.click(); },
      destroy: function () {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
      }
    };
  }

  window.ZyqorComponents = window.ZyqorComponents || {};
  window.ZyqorComponents.paperTear = paperTear;

  if (typeof document !== 'undefined') {
    var init = function () {
      document.querySelectorAll('[data-paper-tear]').forEach(function (el) {
        if (!el.__pt) el.__pt = paperTear(el);
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }
})();
