// Neel · the stage follows the chapter, the page follows the ink.
// No libraries: one IntersectionObserver, three buttons, one clipboard write.

const stage = document.getElementById('stage');
const sections = [...document.querySelectorAll('[data-stage]')];

// The stage shows the chapter that owns the middle of the viewport.
if (stage && sections.length && 'IntersectionObserver' in window) {
  const seen = new Map();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) seen.set(e.target, e.intersectionRatio);
    let best = null, bestRatio = 0;
    for (const [el, ratio] of seen) if (ratio > bestRatio) { best = el; bestRatio = ratio; }
    if (best && best.dataset.stage) stage.dataset.chapter = best.dataset.stage;
  }, { threshold: [0.25, 0.5, 0.75], rootMargin: '-20% 0px -20% 0px' });
  sections.forEach((s) => io.observe(s));
}

// Choosing an ink floods the page with it.
const inks = [...document.querySelectorAll('.ink')];
for (const btn of inks) {
  btn.addEventListener('click', () => {
    for (const other of inks) other.setAttribute('aria-pressed', String(other === btn));
    document.body.dataset.flood = btn.dataset.flood;
  });
}

// A real action, so the state matrix has something true to show.
const copy = document.getElementById('copySpec');
const note = document.getElementById('copyNote');
if (copy && note) {
  const spec = 'Neel No. 1 · blue-black fountain-pen ink\nPigment: synthetic indigo, ground to 0.4 µm\nBase: water, glycerin\nDry time: 14 s on 90 gsm\npH: 7.4\nWet edge: 4 s\nBottle: 30 ml straight glass, brass cap, nitrile washer\nConcept values, not measurements of a real product.';
  const was = note.textContent;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(spec);
    } catch {
      note.textContent = 'The browser refused the clipboard here. The spec is in the page above.';
      return;
    }
    copy.textContent = 'Copied';
    copy.setAttribute('aria-live', 'polite');
    setTimeout(() => { copy.textContent = 'Copy the spec sheet'; note.textContent = was; }, 1800);
  });
}
