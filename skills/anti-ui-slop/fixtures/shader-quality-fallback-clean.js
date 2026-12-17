// Clean: the same ring, with a path for a browser that gives no context and for a context the driver takes away. The
// capability probe (`!!getContext`) and the guarded assignment are both read as answers by the rule.
const canvas = document.querySelector('#hero');
const supported = (() => { try { return !!(document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl')); } catch { return false; } })();
const gl = canvas.getContext('webgl', { antialias: true });
if (!gl) {
  canvas.classList.add('hero--no-gl');
  canvas.setAttribute('aria-label', 'A copper ring, drawn as a still image because this browser cannot draw it live.');
} else {
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); canvas.classList.add('hero--no-gl'); });
  gl.clearColor(0.06, 0.05, 0.04, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  const draw = () => { gl.drawArrays(gl.TRIANGLES, 0, 3); requestAnimationFrame(draw); };
  draw();
}
