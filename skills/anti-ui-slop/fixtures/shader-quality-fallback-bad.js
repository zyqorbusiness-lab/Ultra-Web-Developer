// Bad: a WebGL context with no path for a browser that does not give one. If getContext returns null the first
// clear() throws and the canvas stays blank with nothing said.
const canvas = document.querySelector('#hero');
const gl = canvas.getContext('webgl', { antialias: true });
gl.clearColor(0.06, 0.05, 0.04, 1);
gl.clear(gl.COLOR_BUFFER_BIT);

function draw() { gl.drawArrays(gl.TRIANGLES, 0, 3); requestAnimationFrame(draw); }
draw();
