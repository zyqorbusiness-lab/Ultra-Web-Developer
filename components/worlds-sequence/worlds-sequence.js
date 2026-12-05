/* worlds-sequence.js: Zyqor Components (MIT). No dependencies.
   worldsSequence(el, opts) or auto: every [data-worlds-sequence] on
   DOMContentLoaded. A pinned multi-chapter scroll sequence: the section is
   several screens tall, the stage pins (CSS sticky), and scroll progress
   crossfades chapters while a product travels, turns and recolours between
   them. Background colour lerps chapter to chapter, a HUD shows the chapter
   number, name and overall progress, and rail buttons jump to a chapter.
   This is the CSS and JS reading of a 3D scroll world: no WebGL needed.
   Reduced motion: the stage unpins and chapters stack in reading order. */

(function () {
  'use strict';

  function worldsSequence(el, opts) {
    var o = { onChapter: null };
    if (opts) for (var k in opts) o[k] = opts[k];
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var chapters = Array.prototype.slice.call(el.querySelectorAll('[data-ws-ch]'));
    var back = el.querySelector('.ws-back');
    var prod = el.querySelector('.ws-prod');
    var rail = el.querySelector('.ws-rail');
    var hudN = el.querySelector('.ws-hud b');
    var hudL = el.querySelector('.ws-hud span');
    var hudBar = el.querySelector('.ws-hud i');
    var status = el.querySelector('[data-ws-status]');
    if (!chapters.length) return { destroy: function () {} };
    var N = chapters.length;
    el.style.setProperty('--ws-n', String(N));

    function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
    function sm(a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
    function mix(a, b, t) { return a + (b - a) * t; }
    function hex(h) {
      h = h.replace('#', '');
      return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
    }
    function mixHex(a, b, t) {
      var A = hex(a), B = hex(b);
      return 'rgb(' + Math.round(mix(A[0], B[0], t)) + ',' + Math.round(mix(A[1], B[1], t)) + ',' + Math.round(mix(A[2], B[2], t)) + ')';
    }

    var data = chapters.map(function (ch, i) {
      return {
        el: ch,
        name: ch.getAttribute('data-ws-name') || ('Chapter ' + (i + 1)),
        bg: ch.getAttribute('data-ws-bg') || '#EFE8D8',
        acc: ch.getAttribute('data-ws-acc') || '#C27236',
        x: parseFloat(ch.getAttribute('data-ws-x') || '0'),
        y: parseFloat(ch.getAttribute('data-ws-y') || '0'),
        s: parseFloat(ch.getAttribute('data-ws-s') || '1'),
        r: parseFloat(ch.getAttribute('data-ws-r') || '0')
      };
    });

    /* Rail buttons are built from the chapters so markup stays small. */
    var railBtns = [];
    if (rail) {
      data.forEach(function (d, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.innerHTML = '<span>' + String(i + 1).padStart(2, '0') + '</span><em>' + d.name + '</em>';
        b.setAttribute('aria-label', 'Go to chapter ' + (i + 1) + ': ' + d.name);
        b.addEventListener('click', function () { jumpTo(i); });
        rail.appendChild(b);
        railBtns.push(b);
      });
    }

    function jumpTo(i) {
      var r = el.getBoundingClientRect();
      var top = r.top + window.scrollY;
      var span = r.height - window.innerHeight;
      var y = top + span * ((i + 0.5) / N);
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }

    var pT = 0, pS = 0, raf = 0, last = performance.now(), active = -1, visible = false;

    function readP() {
      var r = el.getBoundingClientRect();
      var span = r.height - window.innerHeight;
      pT = clamp(-r.top / (span || 1), 0, 1);
    }

    function frame(now) {
      raf = 0;
      if (!visible && !reduce) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      pS = reduce ? pT : pS + (pT - pS) * (1 - Math.exp(-8 * dt));
      var p = pS;
      var ci = Math.min(N - 1, Math.floor(p * N + 0.0001));

      data.forEach(function (d, k) {
        var c = k / N, w = 1 / N;
        var a = sm(c - w * 0.18, c + w * 0.1, p) * (k === N - 1 ? 1 : 1 - sm(c + w * 0.82, c + w * 1.02, p));
        if (k === 0) a = Math.max(a, p < 0.02 ? 1 : 0);
        d.el.style.opacity = a.toFixed(3);
        d.el.style.visibility = a > 0.01 ? 'visible' : 'hidden';
        d.el.style.transform = 'translateY(' + ((0.5 - (p - c) / w) * 3).toFixed(2) + 'vh)';
      });

      /* Background colour lerps near the end of each chapter, like the
         original worlds page: hold, then travel. */
      var bgi = Math.min(N - 1, p * N);
      var b0 = Math.floor(bgi), bt = sm(0.78, 1, bgi - b0);
      if (back) back.style.backgroundColor = mixHex(data[b0].bg, data[Math.min(N - 1, b0 + 1)].bg, b0 < N - 1 ? bt : 0);
      el.style.setProperty('--ws-acc', data[ci].acc);

      /* The product travels between per-chapter poses. Local progress inside
         the chapter drives the blend, so it is always mid-journey at a seam. */
      if (prod) {
        var local = clamp(p * N - ci, 0, 1);
        var d0 = data[ci], d1 = data[Math.min(N - 1, ci + 1)];
        var t = sm(0.55, 1, local);
        var x = mix(d0.x, d1.x, t), y = mix(d0.y, d1.y, t);
        var s = mix(d0.s, d1.s, t), r = mix(d0.r, d1.r, t);
        var idle = reduce ? 0 : Math.sin(now / 1000 * 1.1) * 0.6;
        prod.style.transform = 'translate(-50%,-50%) translate(' + x.toFixed(2) + 'vw,' + (y + idle).toFixed(2) + 'vh) rotate(' + r.toFixed(2) + 'deg) scale(' + s.toFixed(3) + ')';
      }

      if (ci !== active) {
        active = ci;
        railBtns.forEach(function (b, k) { b.setAttribute('aria-current', k === ci ? 'true' : 'false'); });
        if (hudN) hudN.textContent = String(ci + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
        if (hudL) hudL.textContent = data[ci].name;
        if (status) status.textContent = 'Chapter ' + (ci + 1) + ' of ' + N + ': ' + data[ci].name;
        if (typeof o.onChapter === 'function') o.onChapter(ci, data[ci]);
      }
      if (hudBar) hudBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';

      if (visible) raf = requestAnimationFrame(frame);
    }

    function loop() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

    var io = new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) { readP(); loop(); }
    }, { rootMargin: '0px' });
    io.observe(el);

    function onScroll() { readP(); if (reduce) frame(performance.now()); }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    readP();
    if (reduce) { pS = pT; frame(performance.now()); } else loop();

    return {
      goTo: jumpTo,
      destroy: function () {
        io.disconnect();
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        if (raf) cancelAnimationFrame(raf);
      }
    };
  }

  window.ZyqorComponents = window.ZyqorComponents || {};
  window.ZyqorComponents.worldsSequence = worldsSequence;

  if (typeof document !== 'undefined') {
    var init = function () {
      document.querySelectorAll('[data-worlds-sequence]').forEach(function (el) {
        if (!el.__ws) el.__ws = worldsSequence(el);
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }
})();
