/* accordion-colour-bars.js: Zyqor Components (MIT). No dependencies.
   accordionColourBars(el, opts) or auto: every [data-accordion-colour-bars]
   on DOMContentLoaded. A row of colour bars where the active bar grows and
   the rest narrow to spines. Click, hover intent (170ms, fine pointers),
   arrow keys, Home and End, and prev / next buttons all switch. The stage
   tint, the product colour, the name roll and a small odometer counter
   follow the active bar. Reduced motion: instant switches, no hover delay,
   no rolls. */

(function () {
  'use strict';

  function accordionColourBars(el, opts) {
    var o = { onChange: null, hoverDelay: 170 };
    if (opts) for (var k in opts) o[k] = opts[k];
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var coarse = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    var bars = Array.prototype.slice.call(el.querySelectorAll('.acb-bar'));
    var stage = el.querySelector('.acb-stage');
    var nameEl = el.querySelector('[data-acb-name]');
    var odo = el.querySelector('[data-acb-odo]');
    var status = el.querySelector('[data-acb-status]');
    var prev = el.querySelector('[data-acb-prev]');
    var next = el.querySelector('[data-acb-next]');
    if (!bars.length) return { destroy: function () {} };
    var N = bars.length;
    var cur = Math.max(0, bars.findIndex(function (b) { return b.getAttribute('aria-pressed') === 'true'; }));

    function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
    function hex(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
    function mixHex(a, b, t) {
      var A = hex(a), B = hex(b);
      return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')';
    }

    /* Small odometer for the counter: one digit column per character. */
    function roll(str) {
      if (!odo) return;
      if (!odo.dataset.ready) {
        odo.innerHTML = str.split('').map(function () {
          return '<span class="acb-dg" aria-hidden="true"><span>' + '0123456789'.split('').map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</span></span>';
        }).join('');
        odo.dataset.ready = '1';
      }
      Array.prototype.forEach.call(odo.querySelectorAll('.acb-dg'), function (dg, i) {
        dg.firstElementChild.style.transitionDelay = (i * 90) + 'ms';
        dg.firstElementChild.style.transform = 'translateY(' + (-(+str[i]) * 10) + '%)';
      });
      odo.setAttribute('aria-label', str);
    }

    function select(i, focus) {
      i = ((i % N) + N) % N;
      if (i === cur && !focus && odo && odo.dataset.ready) return;
      cur = i;
      var bar = bars[i];
      var col = bar.getAttribute('data-acb-col') || '#6B7440';
      var title = bar.getAttribute('data-acb-title') || bar.textContent.trim();
      bars.forEach(function (b, j) {
        b.classList.toggle('on', j === i);
        b.setAttribute('aria-pressed', String(j === i));
      });
      if (focus) bar.focus();
      roll(String(i + 1).padStart(2, '0'));
      el.style.setProperty('--acb-cur', col);
      if (stage) stage.style.backgroundColor = mixHex('#EDE5D8', col, 0.13);
      var prod = el.querySelector('.acb-prod');
      if (prod) prod.style.setProperty('--acb-fab', col);
      if (nameEl) {
        if (reduce) nameEl.textContent = title;
        else {
          nameEl.classList.add('is-out');
          setTimeout(function () { nameEl.textContent = title; nameEl.classList.remove('is-out'); }, 220);
        }
      }
      if (status) status.textContent = 'Showing collection ' + (i + 1) + ' of ' + N + ': ' + title;
      if (typeof o.onChange === 'function') o.onChange(i, bar);
    }

    var hoverT = 0;
    bars.forEach(function (b, j) {
      b.addEventListener('click', function () { select(j); });
      if (!coarse && !reduce) {
        b.addEventListener('pointerenter', function () { clearTimeout(hoverT); hoverT = setTimeout(function () { select(j); }, o.hoverDelay); });
        b.addEventListener('pointerleave', function () { clearTimeout(hoverT); });
      }
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); select(cur + 1, true); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); select(cur - 1, true); }
        else if (e.key === 'Home') { e.preventDefault(); select(0, true); }
        else if (e.key === 'End') { e.preventDefault(); select(N - 1, true); }
      });
    });
    if (prev) prev.addEventListener('click', function () { select(cur - 1); });
    if (next) next.addEventListener('click', function () { select(cur + 1); });

    select(cur);

    return {
      select: function (i) { select(i); },
      next: function () { select(cur + 1); },
      prev: function () { select(cur - 1); },
      destroy: function () { clearTimeout(hoverT); }
    };
  }

  window.ZyqorComponents = window.ZyqorComponents || {};
  window.ZyqorComponents.accordionColourBars = accordionColourBars;

  if (typeof document !== 'undefined') {
    var init = function () {
      document.querySelectorAll('[data-accordion-colour-bars]').forEach(function (el) {
        if (!el.__acb) el.__acb = accordionColourBars(el);
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }
})();
