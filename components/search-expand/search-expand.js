/* search-expand.js: Zyqor Components (MIT). No dependencies.
   searchExpand(el, opts) or auto: every [data-search-expand] on DOMContentLoaded.
   An icon button that expands into a search field. Keyboard: the toggle is a real
   button, opening moves focus into the input, Esc closes and returns focus to the
   toggle. The toggle carries aria-expanded and aria-controls; the input is labelled.
   Touch: the toggle is a 52px target and the press is a short scale, same as desktop.
   Reduced motion: the width change is instant (CSS), focus behaviour is unchanged. */

export function searchExpand(el, opts = {}) {
  const o = { onSearch: null, closeOnBlur: true, ...opts };
  const toggle = el.querySelector('.se-toggle');
  const field = el.querySelector('.se-field');
  const input = el.querySelector('.se-input');
  const clear = el.querySelector('.se-clear');
  if (!toggle || !field || !input) return { destroy() {} };

  if (!field.id) field.id = 'se-field-' + Math.random().toString(36).slice(2, 8);
  toggle.setAttribute('aria-controls', field.id);
  toggle.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-hidden', 'true');
  input.tabIndex = -1;
  if (clear) { clear.tabIndex = -1; clear.setAttribute('aria-hidden', 'true'); }

  let open = false;
  const setOpen = (next, focus) => {
    if (next === open) return;
    open = next;
    el.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    input.setAttribute('aria-hidden', String(!open));
    input.tabIndex = open ? 0 : -1;
    if (clear) {
      clear.tabIndex = open ? 0 : -1;
      clear.setAttribute('aria-hidden', String(!open));
      clear.hidden = !open || !input.value;
    }
    if (focus === 'input' && open) input.focus();
    if (focus === 'toggle' && !open) toggle.focus();
  };

  const onToggle = () => setOpen(!open, open ? 'toggle' : 'input');
  const onKeydown = (e) => {
    if (e.key === 'Escape' && open) { e.preventDefault(); setOpen(false, 'toggle'); }
  };
  const onInput = () => { if (clear) clear.hidden = !input.value; };
  const onClear = () => { input.value = ''; onInput(); input.focus(); };
  const onFocusOut = (e) => {
    if (!o.closeOnBlur || !open) return;
    if (!el.contains(e.relatedTarget) && !input.value) setOpen(false);
  };
  const onSubmit = (e) => {
    if (typeof o.onSearch === 'function') { e.preventDefault(); o.onSearch(input.value.trim()); }
  };

  toggle.addEventListener('click', onToggle);
  el.addEventListener('keydown', onKeydown);
  input.addEventListener('input', onInput);
  if (clear) clear.addEventListener('click', onClear);
  el.addEventListener('focusout', onFocusOut);
  el.addEventListener('submit', onSubmit);
  onInput();

  return {
    open: () => setOpen(true, 'input'),
    close: () => setOpen(false, 'toggle'),
    destroy() {
      toggle.removeEventListener('click', onToggle);
      el.removeEventListener('keydown', onKeydown);
      input.removeEventListener('input', onInput);
      if (clear) clear.removeEventListener('click', onClear);
      el.removeEventListener('focusout', onFocusOut);
      el.removeEventListener('submit', onSubmit);
    },
  };
}

if (typeof document !== 'undefined') {
  const init = () => document.querySelectorAll('[data-search-expand]').forEach((el) => { if (!el.__se) el.__se = searchExpand(el); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
}
