// Working space for a stylus. The pen draws; fingers scroll unless "Draw with finger" is on.
import { h, btn } from './dom.js';
import { getInk, putInk } from './store.js';
const MAX = 4000; // tallest working space, in CSS pixels
let fingerOn = false, penAt = -1e9;
export function ink(key, height = 520) {
  let strokes = [], undone = [], cur = null, erasing = false, H = height, W = 0, ready = false, timer;
  const cv = h('canvas', { class: 'ink', 'aria-label': 'Working space. Write here with a stylus or mouse.' }), g = cv.getContext('2d');
  const save = () => { clearTimeout(timer); timer = setTimeout(() => putInk(key, { strokes, H }), 250); };
  const flush = () => { clearTimeout(timer); if (ready) putInk(key, { strokes, H }); };
  const seg = (a, b) => { g.lineWidth = 1.1 + 2.2 * (b[2] ?? .5); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const draw = () => {
    if (!W) return; g.clearRect(0, 0, W, H); const st = getComputedStyle(cv); g.strokeStyle = st.getPropertyValue('--line'); g.lineWidth = 1;
    for (let y = 32; y < H; y += 32) { g.globalAlpha = .6; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.globalAlpha = 1;
    g.strokeStyle = st.getPropertyValue('--pen'); g.lineCap = g.lineJoin = 'round'; for (const s of strokes) { if (s.length === 1) seg(s[0], [s[0][0] + .1, s[0][1], s[0][2]]); for (let i = 1; i < s.length; i++) seg(s[i - 1], s[i]); }
  };
  const size = () => { const w = cv.clientWidth; if (!w) return; const r = window.devicePixelRatio || 1; W = w; cv.style.height = H + 'px'; cv.width = Math.round(w * r); cv.height = Math.round(H * r); g.setTransform(r, 0, 0, r, 0, 0); draw(); };
  const at = e => { const b = cv.getBoundingClientRect(); return [Math.round((e.clientX - b.left) * 10) / 10, Math.round((e.clientY - b.top) * 10) / 10, e.pointerType === 'pen' ? Math.round((e.pressure || .5) * 100) / 100 : .5]; };
  const grow = () => { if (H >= MAX) return; H = Math.min(MAX, H + 320); size(); save(); };
  const allowed = e => e.pointerType !== 'touch' || fingerOn;
  const rub = p => { const n = strokes.length; strokes = strokes.filter(s => !s.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 12)); if (strokes.length !== n) { draw(); save(); } };
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'pen') penAt = Date.now(); if (!ready || !allowed(e) || (e.pointerType === 'mouse' && e.button !== 0) || cur) return;
    try { cv.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } const rubber = erasing || e.button === 5 || (e.pointerType === 'pen' && (e.buttons & 34)); // the button on the pen rubs out
    cur = { id: e.pointerId, rubber, s: [at(e)] };
    if (rubber) rub(cur.s[0]); else { undone = []; strokes.push(cur.s); const p = cur.s[0]; g.strokeStyle = getComputedStyle(cv).getPropertyValue('--pen'); seg(p, [p[0] + .1, p[1], p[2]]); }
  });
  cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'pen') penAt = Date.now(); if (!cur || e.pointerId !== cur.id) return; const evs = e.getCoalescedEvents?.() || []; g.strokeStyle = getComputedStyle(cv).getPropertyValue('--pen');
    for (const x of evs.length ? evs : [e]) { const p = at(x); if (cur.rubber) rub(p); else { seg(cur.s[cur.s.length - 1], p); cur.s.push(p); } }
  });
  const end = e => { if (cur && e.pointerId === cur.id) { const low = !cur.rubber && cur.s.some(p => p[1] > H - 90); cur = null; save(); if (low) grow(); } };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('contextmenu', e => e.preventDefault());
  // Stops the page scrolling under the pen, or under a palm while the pen is close. Fingers can still scroll.
  cv.addEventListener('touchstart', e => { if (e.cancelable && (cur || fingerOn || Date.now() - penAt < 600)) e.preventDefault(); }, { passive: false });
  const tog = (label, get, set) => { const b = btn(label, () => { set(!get()); b.setAttribute('aria-pressed', get()); }, 'small', { 'aria-pressed': String(get()) }); return b; };
  const bar = h('div', { class: 'inkbar', role: 'toolbar', 'aria-label': 'Working space tools' },
    tog('Eraser', () => erasing, v => (erasing = v)),
    btn('Undo', () => { if (strokes.length) { undone.push(strokes.pop()); draw(); save(); } }, 'small'),
    btn('Redo', () => { if (undone.length) { strokes.push(undone.pop()); draw(); save(); } }, 'small'),
    btn('Clear', () => { undone = strokes.reverse(); strokes = []; draw(); save(); }, 'small'),
    btn('More space', grow, 'small'),
    navigator.maxTouchPoints ? tog('Draw with finger', () => fingerOn, v => (fingerOn = v)) : null);
  const loaded = getInk(key).then(d => { if (d) { strokes = d.strokes || []; H = d.H || H; } ready = true; size(); });
  const ro = new ResizeObserver(size); ro.observe(cv); const mo = new MutationObserver(draw); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const el = h('div', { class: 'inkbox' }, bar, cv); el.loaded = loaded; el.stop = () => { flush(); ro.disconnect(); mo.disconnect(); }; return el;
}
