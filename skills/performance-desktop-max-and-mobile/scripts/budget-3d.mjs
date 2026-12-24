// budget-3d.mjs: which checks a 3D page's measurement can be judged on, separated from the measuring so the rule can be
// tested without a browser.
// A page that draws in WebGL paints its first frame on the GPU. On a host with no GPU the browser falls back to software
// rendering (SwiftShader, llvmpipe, "software"), and time-to-content then measures the rasteriser rather than the page:
// the same file that takes a few hundred milliseconds on real hardware takes seconds here, and the number says nothing
// about the page. So on such a host, for a page that uses WebGL, `content ms` and the scroll fps are printed as INFO and
// are not part of the over list; every other check - own files, javascript, fonts, LCP, CLS - is judged exactly as before.
// The signal is the page's own behaviour, not its name and not its file list: the checker records whether the page asked
// for a WebGL context (a model built in code has no .glb to count), and a 3D asset request counts the same way. A page
// that never touches WebGL is judged on any host.
export const SOFTWARE_GL = /swiftshader|llvmpipe|software/i;

export function judgesContent({ bytes3d, usesGL, gl }) {
  const drawsOnGPU = (bytes3d || 0) > 0 || usesGL === true;
  return !(drawsOnGPU && SOFTWARE_GL.test(gl || ''));
}
