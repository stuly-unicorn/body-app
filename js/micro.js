// The names under a microscope view. Tapping one puts a ring around that thing in the picture and says what it does.
// Used by the gut, the liver and the kidneys. id: the start of the names in index.html, such as "gut" for gut-ring, gut-parts and gut-part.
import { calm } from './stage.js';

export function microNames({ $, el, id }) {
  let picked = null, last = null;
  const show = (view) => { // view: null, or { key, list, at, text, W, H }. at: { id: [x, y] } in art pixels. text: shown while nothing is picked
    last = view; const box = $(`${id}-parts`), ring = $(`${id}-ring`), words = $(`${id}-part`), mine = view?.list.find(([name]) => name === picked), key = view?.key ?? '';
    if ((box.dataset.view ?? '') !== key) {
      box.dataset.view = key; box.scrollLeft = 0;
      box.replaceChildren(...(view?.list ?? []).map(([name, label]) => { const b = el('button', { type: 'button', className: 'mid', textContent: label }); b.dataset.part = name; b.onclick = () => { picked = picked === name ? null : name; show(last); words.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); }; return b; }));
    }
    for (const b of box.children) b.setAttribute('aria-pressed', b.dataset.part === picked);
    box.hidden = words.hidden = !view; words.textContent = mine ? mine[2] : view?.text ?? ''; ring.hidden = !mine; if (!mine) return;
    const [x, y] = view.at[picked], a = $(`${id}-art`).getBoundingClientRect(), b = $(`${id}-art`).parentNode.getBoundingClientRect();
    ring.style.left = `${a.left - b.left + (x / view.W) * a.width}px`; ring.style.top = `${a.top - b.top + (y / view.H) * a.height}px`;
  };
  return { show, clear() { picked = null; } };
}
