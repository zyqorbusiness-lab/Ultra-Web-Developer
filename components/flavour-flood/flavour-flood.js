/* flavour-flood.js: Zyqor Components (MIT). No dependencies.
   flavourFlood(el, opts) or auto: every [data-flavour-flood] on
   DOMContentLoaded. Switching flavour floods the stage with the new colour:
   a circle grows from the product, the ink colour swaps mid-flood so text
   never sits on the wrong background, the product spins and recolours, and
   the name rolls to the new flavour. Dots (tablist), prev / next buttons,
   arrow keys and drag all switch. Reduced motion: instant swap, no flood,
   no spin. */

(function () {
  'use strict';

  function flavourFlood(el, opts) {
    var o = { onChange: null };
    if (opts) for (var k in opts) o[k] = opts[k];
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var coarse = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    var flood = el.querySelector('.ff-flood');
    var ghost = el.querySelector('.ff-ghost-t');
    var nameT = el.querySelector('.ff-name-t');
    var num = el.querySelector('.ff-num');
    var notes = el.querySelector('.ff-notes');
    var chips = el.querySelector('.ff-chips');
    var can = el.querySelector('.ff-can');
    var stage = el.querySelector('.ff-stage');
    var dots = Array.prototype.slice.call(el.querySelectorAll('.ff-dot'));
    var prev = el.querySelector('[data-ff-prev]');
    var next = el.querySelector('[data-ff-next]');
    var status = el.querySelector('[data-ff-status]');
    if (!dots.length) return { destroy: function () {} };
    var N = dots.length;
    var active = Math.max(0, dots.findIndex(function (d) { return d.getAttribute('aria-selected') === 'true'; }));
    var floodRaf = 0, spinDeg = 0;

    function data(i) {
      var d = dots[i];
      return {
        name: d.getAttribute('data-ff-name') || ('Flavour ' + (i + 1)),
        bg: d.getAttribute('data-ff-bg') || '#5A7A1E',
        ink: d.getAttribute('data-ff-ink') || '#F4F7E8',
        acc: d.getAttribute('data-ff-acc') || '#F2B33D',
        can: d.getAttribute('data-ff-can') || '#7FA32E',
        notes: d.getAttribute('data-ff-notes') || '',
        chips: (d.getAttribute('data-ff-chips') || '').split('|').filter(Boolean)
      };
    }

    function applyVars(f) {
      el.style.setProperty('--ff-bg', f.bg);
      el.style.setProperty('--ff-ink', f.ink);
      el.style.setProperty('--ff-acc', f.acc);
      el.style.setProperty('--ff-can', f.can);
    }

    function setText(f, n) {
      if (num) num.textContent = String(n + 1).padStart(2, '0');
      if (notes) notes.textContent = f.notes;
      if (chips) chips.innerHTML = f.chips.map(function (c) { return '<li>' + c + '</li>'; }).join('');
      dots.forEach(function (d, j) { d.setAttribute('aria-selected', String(j === n)); });
      if (status) status.textContent = 'Flavour ' + (n + 1) + ' of ' + N + ': ' + f.name;
    }

    function rollName(el2, txt, dir) {
      if (!el2) return;
      if (reduce) { el2.textContent = txt; return; }
      el2.classList.remove('is-roll-in');
      el2.style.transform = 'translateY(' + (-110 * dir) + '%)';
      setTimeout(function () {
        el2.textContent = txt;
        el2.style.transition = 'none';
        el2.style.transform = 'translateY(' + (110 * dir) + '%)';
        void el2.offsetWidth;
        el2.style.transition = '';
        el2.classList.add('is-roll-in');
        el2.style.transform = 'translateY(0)';
      }, 380);
    }

    function select(n, dir) {
      n = ((n % N) + N) % N;
      if (n === active && floodRaf) return;
      if (n === active && !floodRaf && el.dataset.ffReady) return;
      dir = dir || (n > active ? 1 : -1);
      active = n;
      var f = data(n);
      el.dataset.ffReady = '1';

      if (can && !reduce) {
        spinDeg += 360 * dir;
        can.style.transform = 'rotateY(' + spinDeg + 'deg)';
      }

      if (reduce || !flood) {
        applyVars(f);
        setText(f, n);
        if (ghost) ghost.textContent = f.name;
        if (nameT) nameT.textContent = f.name;
      } else {
        /* Flood: a circle grows from the product centre. The ink swaps at
           32% so text is never read against the wrong background. */
        var sr = stage.getBoundingClientRect();
        var cr = can ? can.getBoundingClientRect() : sr;
        var ox = cr.left + cr.width / 2 - sr.left;
        var oy = cr.top + cr.height / 2 - sr.top;
        flood.style.setProperty('--ff-nbg', f.bg);
        if (floodRaf) cancelAnimationFrame(floodRaf);
        var t0 = performance.now(), dur = 1050, swapped = false;
        var step = function (now) {
          var t = Math.min(1, (now - t0) / dur);
          var e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          flood.style.clipPath = 'circle(' + (e * 150) + '% at ' + ox + 'px ' + oy + 'px)';
          if (t > 0.32 && !swapped) { swapped = true; el.style.setProperty('--ff-ink', f.ink); el.style.setProperty('--ff-acc', f.acc); el.style.setProperty('--ff-can', f.can); }
          if (t < 1) floodRaf = requestAnimationFrame(step);
          else {
            floodRaf = 0;
            applyVars(f);
            flood.style.clipPath = 'circle(0% at 50% 50%)';
          }
        };
        floodRaf = requestAnimationFrame(step);
        rollName(nameT, f.name, dir);
        rollName(ghost, f.name, dir);
        setTimeout(function () { setText(f, n); }, 380);
      }
      if (typeof o.onChange === 'function') o.onChange(n, f);
    }

    if (prev) prev.addEventListener('click', function () { select(active - 1, -1); });
    if (next) next.addEventListener('click', function () { select(active + 1, 1); });
    dots.forEach(function (d, j) {
      d.addEventListener('click', function () { select(j, j > active ? 1 : -1); });
      d.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); select(active + 1, 1); dots[active].focus(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); select(active - 1, -1); dots[active].focus(); }
      });
    });

    /* Drag: a long or fast drag switches flavour. */
    var drag = null;
    if (stage) {
      stage.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, t: performance.now() }; });
      stage.addEventListener('pointermove', function (e) {
        if (!drag || reduce || !can) return;
        var dx = e.clientX - drag.x;
        can.style.transform = 'rotateY(' + (spinDeg + dx * 0.4) + 'deg)';
      });
      var endDrag = function (e) {
        if (!drag) return;
        var tot = e.clientX - drag.x, dt = performance.now() - drag.t;
        drag = null;
        var fast = Math.abs(tot) / Math.max(dt, 1) > 0.9 && Math.abs(tot) > 40;
        if (Math.abs(tot) > (coarse ? 70 : 160) || fast) select(active + (tot < 0 ? 1 : -1), tot < 0 ? 1 : -1);
        else if (can && !reduce) can.style.transform = 'rotateY(' + spinDeg + 'deg)';
      };
      stage.addEventListener('pointerup', endDrag);
      stage.addEventListener('pointercancel', endDrag);
    }

    applyVars(data(active));
    setText(data(active), active);
    if (ghost) ghost.textContent = data(active).name;
    if (nameT) nameT.textContent = data(active).name;
    el.dataset.ffReady = '1';

    return {
      select: function (i) { select(i); },
      next: function () { select(active + 1, 1); },
      prev: function () { select(active - 1, -1); },
      destroy: function () { if (floodRaf) cancelAnimationFrame(floodRaf); }
    };
  }

  window.ZyqorComponents = window.ZyqorComponents || {};
  window.ZyqorComponents.flavourFlood = flavourFlood;

  if (typeof document !== 'undefined') {
    var init = function () {
      document.querySelectorAll('[data-flavour-flood]').forEach(function (el) {
        if (!el.__ff) el.__ff = flavourFlood(el);
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }
})();
