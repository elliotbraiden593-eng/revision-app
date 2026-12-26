// The big answer box that shows proper maths, and the maths keypad under it. The keypad is part of the page, so it can never lie on top of the question or the answer.
import katex from '../../vendor/katex/katex.js';
import { h, btn } from './dom.js';
import { state } from './store.js';
import { editor, toTex, fromText } from '../core/editor.js';
import { MAIN, nameOf } from '../core/keypad.js';
/** The keypad comes first on a touch screen, and the keyboard on a laptop. The owner's own choice on this device wins. */
export const padMode = () => (state.settings.keys || (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches ? 'pad' : 'board')) === 'pad';
const draw = (row, mark) => { const t = toTex(row, mark); return t ? katex.renderToString(`\\displaystyle ${t}`, { throwOnError: false, trust: true, strict: false, output: 'html' }) : ''; };
/** Typed text as maths, also while it is unfinished. */
export const asMaths = text => draw(fromText(text));
const pic = d => `<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">${d}</svg>`, FACE = { frac: pic('<rect x="11" y="2" width="10" height="10" rx="1.5"/><path d="M6 16H26"/><rect x="11" y="20" width="10" height="10" rx="1.5"/>'), pow: pic('<rect x="5" y="12" width="13" height="15" rx="1.5"/><rect x="21" y="4" width="8" height="9" rx="1.5"/>'), sqrt: pic('<path d="M3 18L7 16L12 28L18 5H30"/><rect x="18" y="11" width="10" height="14" rx="1.5"/>') };
const TYPED = { '*': '×', '-': '−', '/': 'frac', '^': 'pow', ArrowLeft: 'left', ArrowRight: 'right', Backspace: 'del' };
let shut = null; // closes the keypad that is open now
/** One key. It works as soon as it is touched, like the keys of a keyboard, and "delete" repeats while it is held. */
function key(name, face, label, act, cls = '') {
  let used = false, again; const stop = () => { clearTimeout(again); clearInterval(again); };
  const b = h('button', { type: 'button', class: `btn key big ${cls}`, 'aria-label': label || face, 'data-key': name, html: FACE[face] || undefined,
    onpointerdown: e => { if (e.button) return; e.preventDefault(); used = true; act(name); if (name === 'del') again = setTimeout(() => { again = setInterval(() => (b.isConnected ? act(name) : stop()), 90); }, 450); },
    onpointerup: stop, onpointercancel: stop, onpointerleave: stop, oncontextmenu: e => e.preventDefault(), onclick: () => { if (used) used = false; else act(name); } });
  if (!FACE[face]) b.textContent = face; return b;
}
/** value: the text so far. keys: what keysFor() gave. locked: only shown. changed(text) is called after each key. */
export function mathBox({ id, value, label, keys, locked, changed }) {
  const ed = editor(value, !!keys.plain), maths = h('span', { class: 'maths', 'aria-hidden': 'true' }), caret = h('i', { class: 'caret', hidden: true }), box = h('div', { class: `mathbox ${locked ? 'locked' : ''}`, id, role: 'textbox', 'aria-readonly': String(!!locked), tabIndex: locked ? -1 : 0 }, maths, caret), wrap = h('div', { class: 'mathwrap' }, box);
  let spots = [], pad = null;
  const show = () => {
    spots = []; maths.innerHTML = draw(ed.row, (k, row, i, empty) => (spots[k] = { row, i, empty })) || ''; box.classList.toggle('empty', !ed.row.length); box.setAttribute('aria-label', `${label}: ${ed.text || 'empty'}`); if (!ed.row.length) maths.textContent = locked ? '' : pad ? '' : 'Tap here to answer'; place();
  };
  const el = k => maths.querySelector(`[data-k="${k}"]`);
  /** Puts the cursor next to the right character. */
  const place = () => {
    caret.hidden = !pad; if (!pad) return; const { row, i } = ed.at, B = box.getBoundingClientRect(), at = n => spots.findIndex(s => s.row === row && s.i === n && !s.empty); let x = null, r = null, k = spots.findIndex(s => s.row === row && s.empty);
    if (k >= 0) { r = el(k)?.getBoundingClientRect(); x = r && r.left + r.width / 2; }
    else if ((k = at(i - 1)) >= 0) { r = el(k).getBoundingClientRect(); x = r.right; } else if ((k = at(i)) >= 0) { r = el(k).getBoundingClientRect(); x = r.left; }
    let near = null; if (!r) { // next to a fraction, power or root: look at what is inside it
      const all = it => (typeof it === 'object' ? ['a', 'b'].flatMap(s => (it[s] ? [it[s], ...it[s].flatMap(all)] : [])) : []), rect = it => { const rows = all(it), rs = spots.map((s, n) => (rows.includes(s.row) ? el(n)?.getBoundingClientRect() : null)).filter(Boolean); return rs.length ? { left: Math.min(...rs.map(a => a.left)), right: Math.max(...rs.map(a => a.right)), top: Math.min(...rs.map(a => a.top)), bottom: Math.max(...rs.map(a => a.bottom)) } : null; };
      if (row[i - 1] && (near = rect(row[i - 1]))) x = near.right + (row[i - 1].t === 'fn' ? 10 : 4); else if (row[i] && (near = rect(row[i]))) x = near.left - (row[i].t === 'sqrt' ? 18 : row[i].t === 'fn' ? 30 : 4);
    }
    const size = parseFloat(getComputedStyle(box).fontSize) * 1.35, tall = r && r.height ? Math.min(size, Math.max(18, r.height)) : size, mid = r && r.height ? (r.top + r.bottom) / 2 : near ? (near.top + near.bottom) / 2 : B.top + B.height / 2; x ??= maths.getBoundingClientRect().left;
    caret.style.height = `${tall}px`; caret.style.top = `${mid - tall / 2 - B.top - box.clientTop}px`; const left = x - B.left - box.clientLeft + box.scrollLeft; caret.style.left = `${left}px`;
    if (left < box.scrollLeft + 12) box.scrollLeft = left - 40; else if (left > box.scrollLeft + box.clientWidth - 16) box.scrollLeft = left - box.clientWidth + 40;
  };
  /** A tall answer makes the box grow. The page moves by the same amount, so the keys stay where the finger is. */
  const act = k => { const was = ed.text, y = pad?.getBoundingClientRect().top; ed.press(k); show(); if (ed.text !== was) changed(ed.text); let d = pad ? pad.getBoundingClientRect().top - y : 0; if (d > 0) d = Math.min(d, Math.max(0, box.getBoundingClientRect().top - 8)); if (Math.abs(d) > .5) window.scrollBy({ top: d, behavior: 'instant' }); };
  /** Scrolls as little as possible, so that the answer box and all the keys can be seen. If there is no room for both, the box wins. */
  const reveal = () => {
    if (!pad?.isConnected) return; const top = box.getBoundingClientRect().top - 8, tabs = document.querySelector('.tabs'), low = innerHeight - 8 - (tabs && getComputedStyle(tabs).position === 'fixed' ? tabs.offsetHeight : 0), over = pad.getBoundingClientRect().bottom - low, d = over > 0 ? Math.min(over, top) : Math.max(over, Math.min(0, top - 80)); // 80: room for a tall answer to grow upwards
    if (d) window.scrollBy({ top: d, behavior: 'instant' }); // at once, so that a quick tap on a key never meets a moving page
  };
  const close = () => { if (!pad) return; pad.remove(); pad = null; removeEventListener('resize', reveal); if (shut === close) shut = null; box.classList.remove('on'); show(); };
  const open = () => {
    if (pad || locked) return; shut?.(); shut = close; box.classList.add('on');
    const done = btn('Done', () => { close(); box.focus({ preventScroll: true }); }, 'key big done');
    pad = h('div', { class: `pad ${keys.plain ? 'plainpad' : ''}`, role: 'group', 'aria-label': 'Maths keypad' });
    if (keys.plain) pad.append(h('div', { class: 'padkeys' }, keys.plain.map(k => key(k, k, nameOf(k), act)), key('left', '←', 'Left', act, 'move'), key('right', '→', 'Right', act, 'move'), key('del', '⌫', 'Delete', act, 'move'), done));
    else pad.append(...(keys.extra.length ? [h('div', { class: 'padextra', role: 'group', 'aria-label': 'Extra keys for this question' }, keys.extra.map(k => key(k, k, nameOf(k), act, /^[a-z]$/i.test(k) ? 'letter' : '')))] : []), h('div', { class: 'padkeys' }, MAIN.map(([k, f, l], n) => { const b = key(k, f, l, act, /^\d$|^\.$/.test(k) ? 'digit' : ['left', 'right', 'del'].includes(k) ? 'move' : ''); b.style.gridArea = `k${n}`; return b; }), done));
    wrap.append(pad); addEventListener('resize', reveal); show(); requestAnimationFrame(reveal);
  };
  if (!locked) {
    box.addEventListener('click', e => {
      open(); if (!spots.length) return; let best = null; // the character nearest to the tap
      spots.forEach((s, k) => { const r = el(k)?.getBoundingClientRect(); if (!r) return; const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom), d = Math.hypot(dx, dy * 1.5) + Math.abs((r.left + r.right) / 2 - e.clientX) / 1e4; if (!best || d < best.d) best = { d, s, right: e.clientX > (r.left + r.right) / 2, r }; });
      const M = maths.getBoundingClientRect(); if (e.clientX > M.right + 6) ed.end(); else if (best) ed.place(best.s.row, best.s.empty ? 0 : best.s.i + (best.right ? 1 : 0)); show();
    });
    box.addEventListener('keydown', e => { // a real keyboard works here too
      if (e.ctrlKey || e.metaKey || e.altKey) return; const k = TYPED[e.key] || (e.key.length === 1 && e.key !== ' ' ? e.key : null); if (e.key === 'Enter') { e.preventDefault(); return open(); } if (e.key === 'Escape') return close(); if (!k) return; e.preventDefault(); open(); act(keys.plain && k === 'frac' ? '/' : keys.plain && k === 'pow' ? '^' : k);
    });
  }
  const ro = new ResizeObserver(() => (box.isConnected ? place() : ro.disconnect())); ro.observe(box); document.fonts?.ready.then(() => place());
  show(); wrap.openPad = () => { open(); box.focus({ preventScroll: true }); }; return wrap;
}
