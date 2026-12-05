/* scrub-video.js: Zyqor Components (MIT). No dependencies.
   scrubVideo(el, opts) or auto: every [data-scrub-video] on DOMContentLoaded.
   Scrolling drives the video clock: the section is taller than the screen, the
   stage pins (CSS sticky), and scroll progress lerps the clip's currentTime.
   Seeks are coalesced (never a new seek while the decoder is still seeking),
   the poster stays up until a real frame paints, and the scrub loop sleeps
   when the clip has caught up. A range slider and a Play / Pause button give
   keyboard and touch users the same control without scrolling.
   Reduced motion: no scroll scrubbing at all. The poster stays, the slider
   still sets the frame, and Play uses the native clock. */

(function () {
  'use strict';

  function scrubVideo(el, opts) {
    var o = { scroll: 2.2, onProgress: null };
    if (opts) for (var k in opts) o[k] = opts[k];
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var coarse = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    var video = el.querySelector('.sv-video');
    var poster = el.querySelector('.sv-poster');
    var range = el.querySelector('[data-sv-range]');
    var playBtn = el.querySelector('[data-sv-play]');
    var status = el.querySelector('[data-sv-status]');
    var fill = el.querySelector('.sv-fill');
    if (!video) return { destroy: function () {} };

    el.style.setProperty('--sv-scroll', String(o.scroll));
    var cur = 0, target = 0, rafOn = false, ticking = false, ready = false, playing = false, primed = false;

    function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }

    function progress() {
      var r = el.getBoundingClientRect();
      var span = r.height - window.innerHeight;
      return clamp(-r.top / (span || 1), 0, 1);
    }

    function paint(p) {
      if (fill) fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      if (range && document.activeElement !== range) range.value = String(Math.round(p * 1000));
      if (status) status.textContent = Math.round(p * 100) + '% through the clip';
      if (typeof o.onProgress === 'function') o.onProgress(p);
    }

    function read() {
      ticking = false;
      target = progress();
      paint(target);
      kick();
    }

    function kick() { if (!rafOn && ready && !playing) { rafOn = true; requestAnimationFrame(frame); } }

    /* The scrub loop sleeps when the clip has reached its target and wakes on
       the next scroll, so an idle page costs no per-frame work. */
    function frame() {
      var eps = coarse ? 0.02 : 0.008; /* coarser seek step on phones = fewer decodes */
      var busy = false;
      if (video.seeking) busy = true;
      else if (!playing) {
        cur += (target - cur) * (reduce ? 1 : 0.18);
        var dur = video.duration || 1;
        var t = clamp(cur, 0, 0.999) * dur;
        if (Math.abs(video.currentTime - t) > eps) { try { video.currentTime = t; } catch (e) {} busy = true; }
        if (Math.abs(target - cur) > 0.0005) busy = true;
      }
      if (busy && !playing) requestAnimationFrame(frame); else rafOn = false;
    }

    /* Reveal the video only once a real frame has painted: on iOS a
       seeked-but-never-played muted video can stay blank, so hiding the
       poster on metadata alone would flash an empty stage. */
    video.addEventListener('seeked', function () { el.classList.add('has-clip'); }, { once: true });
    video.addEventListener('loadedmetadata', function () { ready = true; read(); });
    video.addEventListener('error', function () { el.classList.add('has-error'); }, { once: true });

    /* iOS needs a user gesture before a muted video decodes reliably: prime
       with a muted play then pause on the first touch or pointer press. */
    function prime() {
      if (primed || reduce) return; primed = true;
      try { var p = video.play(); if (p && p.then) p.then(function () { if (!playing) video.pause(); }).catch(function () {}); } catch (e) {}
    }
    window.addEventListener('pointerdown', prime, { once: true, passive: true });
    window.addEventListener('touchstart', prime, { once: true, passive: true });

    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(read); } }
    function onResize() { read(); }

    if (!reduce) {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize);
    }

    if (range) {
      range.addEventListener('input', function () {
        var p = (+range.value) / 1000;
        target = p; cur = p;
        paint(p);
        if (ready && video.duration) { try { video.currentTime = clamp(p, 0, 0.999) * video.duration; } catch (e) {} }
        el.classList.add('has-clip');
      });
    }

    if (playBtn) {
      playBtn.addEventListener('click', function () {
        prime();
        if (playing) { video.pause(); playing = false; }
        else { var pr = video.play(); if (pr && pr.catch) pr.catch(function () {}); playing = true; el.classList.add('has-clip'); }
        playBtn.setAttribute('aria-pressed', String(playing));
        var lbl = playBtn.querySelector('[data-sv-play-label]');
        if (lbl) lbl.textContent = playing ? 'Pause' : 'Play';
      });
      video.addEventListener('timeupdate', function () {
        if (!playing || !video.duration) return;
        var p = video.currentTime / video.duration;
        cur = p; target = p; paint(p);
      });
      video.addEventListener('ended', function () {
        playing = false;
        playBtn.setAttribute('aria-pressed', 'false');
        var lbl = playBtn.querySelector('[data-sv-play-label]');
        if (lbl) lbl.textContent = 'Play';
      });
    }

    read();

    return {
      seek: function (p) { target = clamp(p, 0, 1); cur = target; paint(target); kick(); },
      destroy: function () {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
      }
    };
  }

  window.ZyqorComponents = window.ZyqorComponents || {};
  window.ZyqorComponents.scrubVideo = scrubVideo;

  if (typeof document !== 'undefined') {
    var init = function () {
      document.querySelectorAll('[data-scrub-video]').forEach(function (el) {
        if (!el.__sv) el.__sv = scrubVideo(el);
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }
})();
