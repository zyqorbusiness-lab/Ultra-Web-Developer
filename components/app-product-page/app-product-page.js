/* app-product-page.js: Zyqor Components (MIT). No dependencies.
   appProductPage(el, opts) or auto: every [data-app-product-page] on DOMContentLoaded.
   Mobile product detail hierarchy: media views, variant pills + colour swatches
   (radiogroups with arrow keys), read-more disclosure, save toggle, share, and a
   sticky CTA bar whose price always matches the in-page price.
   Keyboard: real buttons everywhere; arrows move inside each radiogroup.
   Touch: 44px+ targets, short press scale. Reduced motion: CSS makes changes instant. */

function radioGroup(group, onPick) {
  const items = [...group.querySelectorAll('[role=radio]')];
  if (!items.length) return { destroy() {} };
  const pick = (item, focus) => {
    items.forEach((it) => {
      const on = it === item;
      it.setAttribute('aria-checked', String(on));
      it.tabIndex = on ? 0 : -1;
    });
    if (focus) item.focus();
    onPick(item);
  };
  const onClick = (e) => {
    const item = e.target.closest('[role=radio]');
    if (item) pick(item, false);
  };
  const onKeydown = (e) => {
    const item = e.target.closest('[role=radio]');
    if (!item) return;
    const i = items.indexOf(item);
    const n = items.length;
    const k = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    pick(items[(k + n) % n], true);
  };
  group.addEventListener('click', onClick);
  group.addEventListener('keydown', onKeydown);
  const checked = items.find((it) => it.getAttribute('aria-checked') === 'true') || items[0];
  items.forEach((it) => { it.tabIndex = it === checked ? 0 : -1; });
  return {
    pick: (item) => pick(item, false),
    destroy() {
      group.removeEventListener('click', onClick);
      group.removeEventListener('keydown', onKeydown);
    },
  };
}

export function appProductPage(el, opts = {}) {
  const o = { onAdd: null, ...opts };
  const cleanups = [];
  const priceEls = [...el.querySelectorAll('[data-pp-price]')];
  const status = el.querySelector('.pp-status');
  const say = (msg) => { if (status) status.textContent = msg; };

  // Size pills -> price (in-page and sticky bar stay in sync)
  const sizeGroup = el.querySelector('[data-pp-sizes]');
  if (sizeGroup) {
    const ctl = radioGroup(sizeGroup, (item) => {
      const price = item.dataset.price;
      if (price) priceEls.forEach((p) => { p.textContent = price; });
      const label = el.querySelector('[data-pp-size-label]');
      if (label) label.textContent = item.textContent.trim();
      say(`Size ${item.textContent.trim()} selected.`);
    });
    cleanups.push(() => ctl.destroy());
  }

  // Colour swatches -> garment colour + label
  const colourGroup = el.querySelector('[data-pp-colours]');
  if (colourGroup) {
    const ctl = radioGroup(colourGroup, (item) => {
      if (item.dataset.colour) el.style.setProperty('--pp-garment', item.dataset.colour);
      const label = el.querySelector('[data-pp-colour-label]');
      if (label) label.textContent = item.dataset.name || item.getAttribute('aria-label') || '';
      say(`Colour ${item.dataset.name || ''} selected.`);
    });
    cleanups.push(() => ctl.destroy());
  }

  // Media views: dots + prev/next
  const views = [...el.querySelectorAll('.pp-view')];
  const dots = [...el.querySelectorAll('.pp-dot')];
  const prev = el.querySelector('.pp-media-prev');
  const next = el.querySelector('.pp-media-next');
  let viewIdx = 0;
  const showView = (i) => {
    if (!views.length) return;
    viewIdx = (i + views.length) % views.length;
    views.forEach((v, k) => { v.hidden = k !== viewIdx; });
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === viewIdx)));
    const tag = el.querySelector('.pp-media-tag');
    if (tag && views[viewIdx].dataset.viewLabel) tag.textContent = views[viewIdx].dataset.viewLabel;
  };
  const onPrev = () => showView(viewIdx - 1);
  const onNext = () => showView(viewIdx + 1);
  if (prev) { prev.addEventListener('click', onPrev); cleanups.push(() => prev.removeEventListener('click', onPrev)); }
  if (next) { next.addEventListener('click', onNext); cleanups.push(() => next.removeEventListener('click', onNext)); }
  dots.forEach((d, k) => {
    const fn = () => showView(k);
    d.addEventListener('click', fn);
    cleanups.push(() => d.removeEventListener('click', fn));
  });
  showView(0);

  // Read more disclosure
  const moreBtn = el.querySelector('.pp-more');
  const moreRegion = el.querySelector('.pp-desc-more');
  if (moreBtn && moreRegion) {
    if (!moreRegion.id) moreRegion.id = 'pp-desc-more-' + Math.random().toString(36).slice(2, 8);
    moreBtn.setAttribute('aria-controls', moreRegion.id);
    moreBtn.setAttribute('aria-expanded', 'false');
    const onMore = () => {
      const open = moreRegion.hidden;
      moreRegion.hidden = !open;
      moreBtn.setAttribute('aria-expanded', String(open));
      const txt = moreBtn.querySelector('[data-pp-more-text]');
      if (txt) txt.textContent = open ? 'Read less' : 'Read more';
    };
    moreBtn.addEventListener('click', onMore);
    cleanups.push(() => moreBtn.removeEventListener('click', onMore));
  }

  // Save toggle
  const saveBtn = el.querySelector('[data-pp-save]');
  if (saveBtn) {
    saveBtn.setAttribute('aria-pressed', 'false');
    const onSave = () => {
      const on = saveBtn.getAttribute('aria-pressed') !== 'true';
      saveBtn.setAttribute('aria-pressed', String(on));
      say(on ? 'Saved to your list.' : 'Removed from your list.');
    };
    saveBtn.addEventListener('click', onSave);
    cleanups.push(() => saveBtn.removeEventListener('click', onSave));
  }

  // Share: copy the page URL when the clipboard is available
  const shareBtn = el.querySelector('[data-pp-share]');
  if (shareBtn) {
    const onShare = async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        say('Link copied.');
      } catch (err) {
        say('Copy the address from your browser to share this page.');
      }
    };
    shareBtn.addEventListener('click', onShare);
    cleanups.push(() => shareBtn.removeEventListener('click', onShare));
  }

  // Add to bag: count badge + status; the shop itself is the host page's job
  const cta = el.querySelector('.pp-cta');
  const bagCount = el.querySelector('.pp-bag-count');
  let bag = 0;
  if (cta) {
    const onAdd = () => {
      bag += 1;
      if (bagCount) { bagCount.textContent = String(bag); bagCount.hidden = false; }
      const size = el.querySelector('[data-pp-sizes] [aria-checked=true]');
      const colour = el.querySelector('[data-pp-colours] [aria-checked=true]');
      const what = [colour && colour.dataset.name, size && ('size ' + size.textContent.trim())].filter(Boolean).join(', ');
      say(`Added to bag${what ? ' (' + what + ')' : ''}. ${bag} item${bag === 1 ? '' : 's'} in bag.`);
      if (typeof o.onAdd === 'function') o.onAdd({ count: bag, size: size && size.textContent.trim(), colour: colour && colour.dataset.name });
    };
    cta.addEventListener('click', onAdd);
    cleanups.push(() => cta.removeEventListener('click', onAdd));
  }

  return { destroy() { cleanups.forEach((fn) => fn()); } };
}

if (typeof document !== 'undefined') {
  const init = () => document.querySelectorAll('[data-app-product-page]').forEach((el) => { if (!el.__pp) el.__pp = appProductPage(el); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
}
