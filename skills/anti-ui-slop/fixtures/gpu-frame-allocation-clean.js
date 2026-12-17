// Clean: the same loop with everything it needs allocated once, the layout read taken before any write, and the style
// write last - the order a scroll or pointer loop is supposed to use.
const marks = [...document.querySelectorAll('.mark')];
const el = document.querySelector('.cursor');
const here = new THREE.Vector3();

function frame(t) {
  const box = el.getBoundingClientRect();        // read first: no forced layout
  here.set(box.left + t * 0.1, box.top, 0);
  for (const m of marks) m.dataset.seen = m.dataset.on === '1' ? '1' : '0';
  el.style.transform = `translate3d(${here.x}px,0,0)`;   // write last
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
