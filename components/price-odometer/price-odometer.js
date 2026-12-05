/* price-odometer.js: Zyqor Components (MIT). No dependencies.
   priceOdometer(el, opts) or auto: every [data-price-odometer] on
   DOMContentLoaded. Each digit is a column of 0 to 9 that rolls to its
   value, staggered left to right, like a mechanical counter. Supports a
   currency prefix, a suffix, decimals and thousands grouping. An optional
   count-up runs the number itself while the digits roll. The full formatted
   value is always the aria-label, and a visually hidden text node mirrors
   it, so screen readers hear one clean number, never ten loose digits.
   Reduced motion: values set instantly, no roll, no count. */

(function () {
  'use strict';

  function priceOdometer(el, opts) {
    var o = {
      value: 0, prefix: '', suffix: '', decimals: 0,
      count: false, duration: 1200, stagger: 90, onChange: null
    };
    if (el.dataset.value !== undefined) o.value = parseFloat(el.dataset.value) || 0;
    if (el.dataset.prefix !== undefined) o.prefix = el.dataset.prefix;
    if (el.dataset.suffix !== undefined) o.suffix = el.dataset.suffix;
    if (el.dataset.decimals !== undefined) o.decimals = parseInt(el.dataset.decimals, 10) || 0;
    if (el.dataset.count !== undefined) o.count = el.dataset.count === 'true';
    if (opts) for (var k in opts) o[k] = opts[k];
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var sr = el.querySelector('.po-sr');
    var display = el.querySelector('.po-display');
    if (!display) {
      display = document.createElement('span');
      display.className = 'po-display';
      display.setAttribute('aria-hidden', 'true');
      el.appendChild(display);
    }
    if (!sr) {
      sr = document.createElement('span');
      sr.className = 'po-sr';
      el.appendChild(sr);
    }
    el.setAttribute('role', 'text');

    var current = 0, raf = 0, builtFor = '';

    function format(v) {
      var fixed = Math.abs(v).toFixed(o.decimals);
      var parts = fixed.split('.');
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return (v < 0 ? '-' : '') + parts.join('.');
    }

    function build(shape) {
      if (shape === builtFor) return;
      builtFor = shape;
      display.innerHTML = '';
      shape.split('').forEach(function (ch) {
        if (ch === '0') {
          var dg = document.createElement('span');
          dg.className = 'po-dg';
          var strip = document.createElement('span');
          strip.className = 'po-strip';
          for (var d = 0; d <= 9; d++) {
            var s = document.createElement('span');
            s.textContent = String(d);
            strip.appendChild(s);
          }
          dg.appendChild(strip);
          display.appendChild(dg);
        } else {
          var sep = document.createElement('span');
          sep.className = 'po-sep';
          sep.textContent = ch;
          display.appendChild(sep);
        }
      });
    }

    function paint(v) {
      var str = format(v);
      /* Rebuild only when the shape (digit count and separators) changes,
         so a running count-up reuses the same digit columns. */
      build(str.replace(/[0-9]/g, '0'));
      var digits = display.querySelectorAll('.po-dg');
      var di = 0;
      str.split('').forEach(function (ch) {
        if (ch >= '0' && ch <= '9') {
          var strip = digits[di].firstElementChild;
          strip.style.transitionDelay = (di * o.stagger) + 'ms';
          strip.style.transform = 'translateY(' + (-(+ch) * 10) + '%)';
          di++;
        }
      });
      var full = o.prefix + str + o.suffix;
      el.setAttribute('aria-label', full);
      sr.textContent = full;
    }

    function set(v, animate) {
      v = +v || 0;
      var from = current;
      current = v;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (reduce || animate === false || !o.count || from === v) { paint(v); }
      else {
        var t0 = performance.now();
        var step = function (now) {
          var t = Math.min(1, (now - t0) / o.duration);
          var e = 1 - Math.pow(1 - t, 3);
          paint(from + (v - from) * e);
          if (t < 1) raf = requestAnimationFrame(step); else raf = 0;
        };
        raf = requestAnimationFrame(step);
      }
      if (typeof o.onChange === 'function') o.onChange(v);
    }

    /* Count up when scrolled into view (only if data-count is on). */
    var io = null;
    if (o.count && !reduce && 'IntersectionObserver' in window) {
      paint(0);
      io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { set(o.value); io.disconnect(); }
      }, { threshold: 0.5 });
      io.observe(el);
    } else {
      set(o.value, false);
    }

    return {
      set: set,
      get: function () { return current; },
      destroy: function () { if (io) io.disconnect(); if (raf) cancelAnimationFrame(raf); }
    };
  }

  window.ZyqorComponents = window.ZyqorComponents || {};
  window.ZyqorComponents.priceOdometer = priceOdometer;

  if (typeof document !== 'undefined') {
    var init = function () {
      document.querySelectorAll('[data-price-odometer]').forEach(function (el) {
        if (!el.__po) el.__po = priceOdometer(el);
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }
})();
