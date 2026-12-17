// Bad: a renderer, a geometry and a material, and nothing that gives any of them back. A visitor who navigates away
// leaves the GPU holding them until the document goes.
const renderer = new THREE.WebGLRenderer({ antialias: true });
const scene = new THREE.Scene();
const geo = new THREE.LatheGeometry([[0, 0], [0.5, 0], [1, 1]].map(([x, y]) => new THREE.Vector2(x, y)), 96);
const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.4 });
const vase = new THREE.Mesh(geo, mat);
scene.add(vase);
renderer.render(scene, new THREE.PerspectiveCamera(30, 1, 0.01, 100));
