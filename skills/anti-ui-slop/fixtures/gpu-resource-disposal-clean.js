// Clean: the same vase, with the lifecycle the kit teaches - the geometry, the material, the render target and the
// context are all given back when the page that owns them goes away.
const renderer = new THREE.WebGLRenderer({ antialias: true });
const scene = new THREE.Scene();
const geo = new THREE.LatheGeometry([[0, 0], [0.5, 0], [1, 1]].map(([x, y]) => new THREE.Vector2(x, y)), 96);
const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.4 });
const vase = new THREE.Mesh(geo, mat);
scene.add(vase);

export function dispose() {
  scene.remove(vase);
  geo.dispose();
  mat.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
}
