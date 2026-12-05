/* aurora.js: Zyqor Components (MIT). No dependencies.
   aurora(el, opts) or auto: every [data-aurora] on DOMContentLoaded.
   A WebGL aurora background: one fullscreen triangle and a fragment shader
   that domain-warps fractal noise into slow curtains of colour. The pointer
   bends the field gently. Rendering runs at half resolution, pauses off
   screen, and stops dead under reduced motion (one static frame).
   If WebGL is unavailable or the shader fails to link, a CSS fallback of
   blurred colour fields takes over, so the section never goes blank. */

(function () {
  'use strict';

  var PALETTES = {
    pine: { c1: [0.090, 0.259, 0.235], c2: [0.16, 0.40, 0.36], c3: [0.85, 0.71, 0.42], c4: [0.71, 0.51, 0.18] },
    dusk: { c1: [0.16, 0.12, 0.24], c2: [0.38, 0.22, 0.34], c3: [0.92, 0.58, 0.44], c4: [0.98, 0.78, 0.52] }
  };

  function aurora(el, opts) {
    var o = { palette: 'pine', speed: 1, scale: 0.5 };
    if (opts) for (var k in opts) o[k] = opts[k];
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var canvas = el.querySelector('.au-canvas');
    var toggle = el.querySelector('[data-au-toggle]');
    var status = el.querySelector('[data-au-status]');
    if (!canvas) return { destroy: function () {} };

    var pal = PALETTES[o.palette] || PALETTES.pine;
    var gl = null;
    try { gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: false }); } catch (e) {}

    function fallback(msg) {
      el.classList.add('is-css');
      if (canvas.parentNode) canvas.remove();
      if (status) status.textContent = msg;
      if (toggle) toggle.hidden = true;
      return { destroy: function () {}, setPalette: function () {} };
    }
    if (!gl) return fallback('CSS aurora (WebGL unavailable in this browser).');

    var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    var fs = 'precision mediump float;uniform vec2 R;uniform float T;uniform vec2 M;' +
      'uniform vec3 C1;uniform vec3 C2;uniform vec3 C3;uniform vec3 C4;' +
      'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
      'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
      'float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}' +
      'void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=uv*vec2(R.x/R.y,1.)*1.6;float t=T*.06;' +
      'vec2 q=vec2(fb(p+vec2(0.,t)),fb(p+vec2(5.2,1.3)-t));vec2 r=vec2(fb(p+3.*q+vec2(1.7,9.2)+t*1.3),fb(p+3.*q+vec2(8.3,2.8)-t));' +
      'float f=fb(p+2.5*r+(M-.5)*.6);' +
      'vec3 col=mix(C1,C2,smoothstep(.35,.85,f));col=mix(col,C3,smoothstep(.62,.95,f*q.x)*.55);col=mix(col,C4,smoothstep(.55,.9,r.y)*.32);' +
      'col=mix(C1,col,.7);float v=smoothstep(1.2,.2,length(uv-vec2(.5,.45)));col=mix(C1*.9,col,.35+.65*v);' +
      'gl_FragColor=vec4(col,1.);}';

    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pg = gl.createProgram();
    gl.attachShader(pg, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(pg);
    if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return fallback('CSS aurora (shader failed to link in this browser).');

    gl.useProgram(pg);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pg, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(pg, 'R'), uT = gl.getUniformLocation(pg, 'T'), uM = gl.getUniformLocation(pg, 'M');
    var uC = ['C1', 'C2', 'C3', 'C4'].map(function (n) { return gl.getUniformLocation(pg, n); });

    function setPalette(name) {
      pal = PALETTES[name] || pal;
      uC.forEach(function (u, i) { var c = pal['c' + (i + 1)]; gl.uniform3f(u, c[0], c[1], c[2]); });
      if (reduce || !running) frame();
    }
    var m = [0.5, 0.5], mT = [0.5, 0.5], running = false, raf = 0, t0 = performance.now(), paused = false;

    setPalette(o.palette);

    function resize() {
      var r = el.getBoundingClientRect();
      canvas.width = Math.max(2, Math.round(r.width * o.scale));
      canvas.height = Math.max(2, Math.round(r.height * o.scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uR, canvas.width, canvas.height);
      if (reduce || !running) frame();
    }

    function frame() {
      m[0] += (mT[0] - m[0]) * 0.04;
      m[1] += (mT[1] - m[1]) * 0.04;
      gl.uniform1f(uT, reduce ? 12.0 : (performance.now() - t0) / 1000 * o.speed);
      gl.uniform2f(uM, m[0], m[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function loop() { frame(); if (running) raf = requestAnimationFrame(loop); }
    function start() { if (running || reduce || paused) return; running = true; raf = requestAnimationFrame(loop); }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }

    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      mT = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
    }, { passive: true });

    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) start(); else stop();
    }, { rootMargin: '40px' });
    io.observe(el);

    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); fallback('CSS aurora (WebGL context lost).'); });

    if (toggle) {
      toggle.addEventListener('click', function () {
        paused = !paused;
        toggle.setAttribute('aria-pressed', String(paused));
        var lbl = toggle.querySelector('[data-au-toggle-label]');
        if (lbl) lbl.textContent = paused ? 'Play' : 'Pause';
        if (paused) stop(); else start();
      });
    }
    el.querySelectorAll('[data-au-palette]').forEach(function (b) {
      b.addEventListener('click', function () {
        el.querySelectorAll('[data-au-palette]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        setPalette(b.getAttribute('data-au-palette'));
      });
    });

    window.addEventListener('resize', resize);
    resize();
    frame();
    if (status) status.textContent = reduce ? 'Static aurora frame (reduced motion).' : 'WebGL aurora running. Move your pointer to bend the field.';

    return {
      setPalette: setPalette,
      destroy: function () { stop(); io.disconnect(); window.removeEventListener('resize', resize); }
    };
  }

  window.ZyqorComponents = window.ZyqorComponents || {};
  window.ZyqorComponents.aurora = aurora;

  if (typeof document !== 'undefined') {
    var init = function () {
      document.querySelectorAll('[data-aurora]').forEach(function (el) {
        if (!el.__au) el.__au = aurora(el);
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }
})();
