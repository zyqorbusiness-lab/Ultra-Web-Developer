// Bad: the render loop builds a vector, an array and a filtered list every frame, then writes a style and reads layout
// back in the same frame, which forces the browser to lay the page out twice per frame.
const marks = document.querySelectorAll('.mark');
const el = document.querySelector('.cursor');
const tmp = new THREE.Vector3();

function frame(t) {
  const here = new THREE.Vector3(t, 0, 0);            // allocation per frame
  const near = [...marks].filter((m) => m.dataset.on === '1');   // array + filter per frame
  el.style.transform = `translate3d(${here.x}px,0,0)`;           // style write
  const box = el.getBoundingClientRect();                        // layout read after the write
  tmp.set(box.left, box.top, 0);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
