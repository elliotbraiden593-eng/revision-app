// Working space for a stylus. The pen draws; fingers scroll unless "Draw with finger" is on.
import { h, btn } from './dom.js';
import { getInk, putInk, state, save as savePrefs } from './store.js';
import { SIZES, lineWidth, boxOf, rub } from '../core/eraser.js';
import { penButton, sideHeld } from '../core/penbutton.js';
const MAX = 4000, STEPS = 200; // tallest working space, in CSS pixels, and how many steps Undo remembers
let fingerOn = false, penAt = -1e9;
const line = (g, a, b) => { g.lineWidth = lineWidth(b[2]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
/** Draws the page, or only the part inside `d`, so that the eraser stays smooth on a full page. */
function paint(g, cv, strokes, W, H, d) {
  const y0 = d ? d.y0 : 0, y1 = d ? d.y1 : H; if (d) { g.save(); g.beginPath(); g.rect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0); g.clip(); g.clearRect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0); } else g.clearRect(0, 0, W, H);
  const st = getComputedStyle(cv), near = (ax, ay, bx, by) => !d || !(Math.max(ax, bx) < d.x0 - 3 || Math.min(ax, bx) > d.x1 + 3 || Math.max(ay, by) < d.y0 - 3 || Math.min(ay, by) > d.y1 + 3); g.strokeStyle = st.getPropertyValue('--line'); g.lineWidth = 1;
  for (let y = 32 * Math.max(1, Math.floor(y0 / 32)); y < Math.min(H, y1 + 2); y += 32) { g.globalAlpha = .6; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.globalAlpha = 1;
  g.strokeStyle = st.getPropertyValue('--pen'); g.lineCap = g.lineJoin = 'round';
  for (const s of strokes) { const b = d && boxOf(s); if (b && !near(b.x0, b.y0, b.x1, b.y1)) continue; if (s.length === 1) line(g, s[0], [s[0][0] + .1, s[0][1], s[0][2]]); for (let i = 1; i < s.length; i++) if (near(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1])) line(g, s[i - 1], s[i]); }
  if (d) g.restore();
}
/** Saved pen working, to look at only. Wide drawings are made smaller, so that all of it can be seen on a phone. */
export function inkView({ strokes, W }) {
  const all = strokes.flat(), right = Math.max(...all.map(p => p[0])) + 12, H = Math.max(...all.map(p => p[1])) + 24, wide = Math.max(right, Math.min(W || 0, 360));
  const cv = h('canvas', { class: 'ink still', role: 'img', 'aria-label': 'Your pen working' }), g = cv.getContext('2d');
  const size = () => { if (!cv.isConnected) return stop(); const w = cv.clientWidth; if (!w) return; const r = window.devicePixelRatio || 1, k = Math.min(1, w / wide); cv.style.height = `${H * k}px`; cv.width = Math.round(w * r); cv.height = Math.round(H * k * r); g.setTransform(r * k, 0, 0, r * k, 0, 0); paint(g, cv, strokes, w / k, H); };
  const ro = new ResizeObserver(size), mo = new MutationObserver(size), stop = () => { ro.disconnect(); mo.disconnect(); }; mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); requestAnimationFrame(() => ro.observe(cv));
  return h('div', { class: 'inkbox' }, cv);
}
export function ink(key, height = 520, written = () => {}) { // written() is called each time the drawing was saved
  let strokes = [], undone = [], done = [], cur = null, tool = 'pen', H = height, W = 0, ready = false, timer, dirty = null, over = null, hold = null;
  const cv = h('canvas', { class: 'ink', 'aria-label': 'Working space. Write here with a stylus or mouse.' }), g = cv.getContext('2d'), ring = h('i', { class: 'rubber', hidden: true }), badge = h('div', { class: 'inkbadge', role: 'status' }), page = h('div', { class: 'inkpage' }, cv, ring, badge);
  const save = () => { clearTimeout(timer); timer = setTimeout(() => { putInk(key, { strokes, H, W }); written(); }, 250); };
  const flush = () => { clearTimeout(timer); if (ready) putInk(key, { strokes, H, W }); };
  const seg = (a, b) => line(g, a, b), draw = () => W && paint(g, cv, strokes, W, H), radius = () => (SIZES[state.settings.eraser] || SIZES.m)[1];
  const size = () => { const w = cv.clientWidth; if (!w) return; const r = window.devicePixelRatio || 1; W = w; cv.style.height = H + 'px'; cv.width = Math.round(w * r); cv.height = Math.round(H * r); g.setTransform(r, 0, 0, r, 0, 0); draw(); };
  const at = e => { const b = cv.getBoundingClientRect(); return [Math.round((e.clientX - b.left) * 10) / 10, Math.round((e.clientY - b.top) * 10) / 10, e.pointerType === 'pen' ? Math.round((e.pressure || .5) * 100) / 100 : .5]; };
  const grow = () => { if (H >= MAX) return; H = Math.min(MAX, H + 320); size(); save(); };
  const allowed = e => e.pointerType !== 'touch' || fingerOn;
  // Undo keeps the whole list as it was before each step. Strokes are never changed once they are finished, so this takes little space.
  const step = before => { done.push(before); if (done.length > STEPS) done.shift(); undone = []; show(); };
  const go = (from, to, next) => { if (cur || !next) return; to.push(strokes); strokes = next; show(); draw(); save(); };
  const undo = () => go(done, undone, done.length ? done.pop() : strokes.length ? strokes.slice(0, -1) : null), redo = () => go(undone, done, undone.pop()); // with nothing left to undo, the last stroke from an earlier visit goes
  /** Repaints only the part that the eraser changed, once for each frame. */
  const mend = (p, q) => { const m = radius() + 6, first = !dirty; dirty ||= { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }; dirty.x0 = Math.min(dirty.x0, p[0] - m, q[0] - m); dirty.y0 = Math.min(dirty.y0, p[1] - m, q[1] - m); dirty.x1 = Math.max(dirty.x1, p[0] + m, q[0] + m); dirty.y1 = Math.max(dirty.y1, p[1] + m, q[1] + m); if (first) requestAnimationFrame(() => { const d = dirty, r = window.devicePixelRatio || 1; dirty = null; if (W) paint(g, cv, strokes, W, H, { x0: Math.floor(d.x0 * r) / r, y0: Math.floor(d.y0 * r) / r, x1: Math.ceil(d.x1 * r) / r, y1: Math.ceil(d.y1 * r) / r }); }); };
  const wipe = p => { const q = cur.last || p, left = rub(strokes, q, p, radius()); cur.last = p; if (!left) return; if (!cur.changed) { cur.changed = true; step(strokes); } strokes = left; mend(q, p); };
  const circle = () => { const on = over && (cur ? cur.rubber : tool === 'eraser'), R = radius(); ring.hidden = !on; if (on) { ring.style.width = ring.style.height = `${2 * R}px`; ring.style.transform = `translate(${over[0] - R}px, ${over[1] - R}px)`; } page.classList.toggle('rubbing', cur ? cur.rubber : tool === 'eraser'); };
  /** Starts a line of ink or a rub at p. */
  const begin = (e, p, side) => {
    const rubber = tool === 'eraser' || side; cur = { id: e.pointerId, rubber, side, s: [p], last: null, changed: false }; if (rubber) return wipe(p);
    const before = strokes; strokes = [...strokes, cur.s]; step(before); g.strokeStyle = getComputedStyle(cv).getPropertyValue('--pen'); seg(p, [p[0] + .1, p[1], p[2]]);
  };
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'pen') penAt = Date.now(); if (!ready || !allowed(e) || (e.pointerType === 'mouse' && e.button !== 0) || cur) return;
    try { cv.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    const side = sideHeld(e); if (side && hold) hold.used = true; over = at(e); begin(e, over, side); circle();
  });
  cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'pen') penAt = Date.now(); if (cur ? e.pointerId !== cur.id : !allowed(e)) return; over = at(e);
    if (cur) {
      const side = sideHeld(e); if (side !== cur.side) { const id = cur; cur = null; if (!side && hold?.used) { tool = hold.was; hold = null; } if (tool === 'pen') begin(e, over, side); else cur = Object.assign(id, { side }); } // the button went down or up in the middle of a line, on pens that report it
      const evs = e.getCoalescedEvents?.() || []; g.strokeStyle = getComputedStyle(cv).getPropertyValue('--pen');
      for (const x of evs.length ? evs : [e]) { const p = at(x); if (cur.rubber) wipe(p); else { seg(cur.s[cur.s.length - 1], p); cur.s.push(p); } }
    }
    circle();
  });
  const end = e => { if (cur && e.pointerId === cur.id) { const low = !cur.rubber && cur.s.some(p => p[1] > H - 90), changed = !cur.rubber || cur.changed; cur = null; if (e.pointerType === 'touch') over = null; circle(); show(); if (changed) save(); if (low) grow(); } };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('pointerleave', () => { if (!cur) { over = null; circle(); } });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  // Stops the page scrolling under the pen, or under a palm while the pen is close. Fingers can still scroll.
  cv.addEventListener('touchstart', e => { if (e.cancelable && (cur || fingerOn || Date.now() - penAt < 600)) e.preventDefault(); }, { passive: false });
  // The button on the pen: a press while the pen hovers over the working space switches between pen and eraser.
  const listen = penButton(), hear = e => { const r = listen({ type: e.type, pointerType: e.pointerType, buttons: e.buttons, t: performance.now() }); if (r === 'press' && !cur && ready) { hold = { was: tool, used: false }; choose(tool === 'pen' ? 'eraser' : 'pen', true); } else if (r === 'release') { if (hold?.used) choose(hold.was); hold = null; } };
  page.addEventListener('pointermove', hear); page.addEventListener('contextmenu', hear); const whole = ['pointerdown', 'pointerup', 'pointercancel']; whole.forEach(t => addEventListener(t, hear, true));
  let away; const choose = (t, tell) => { tool = t; show(); circle(); if (!tell) return; const x = over || [W / 2, 60]; badge.textContent = t === 'eraser' ? `Eraser on (${(SIZES[state.settings.eraser] || SIZES.m)[0].toLowerCase()})` : 'Pen on'; badge.style.left = `${Math.max(70, Math.min(W - 70, x[0]))}px`; badge.style.top = `${Math.max(8, x[1] - radius() - 52)}px`; badge.classList.add('on'); clearTimeout(away); away = setTimeout(() => badge.classList.remove('on'), 1100); };
  const pen = btn('Pen', () => choose('pen'), 'small'), eraser = btn('Eraser', () => choose('eraser'), 'small');
  const sizes = Object.entries(SIZES).map(([k, [name]]) => { const b = btn(h('i', { style: `width:${{ s: 9, m: 18, l: 30 }[k]}px` }), () => { state.settings.eraser = k; savePrefs(); choose('eraser'); }, 'small dot', { 'aria-label': `${name} eraser`, title: `${name} eraser` }); b.dataset.size = k; return b; });
  const back = btn('Undo', undo, 'small'), forth = btn('Redo', redo, 'small'), clear = btn('Clear', () => { if (cur || !strokes.length) return; const before = strokes; strokes = []; step(before); draw(); save(); }, 'small');
  const show = () => { pen.setAttribute('aria-pressed', String(tool === 'pen')); eraser.setAttribute('aria-pressed', String(tool === 'eraser')); sizes.forEach(b => b.setAttribute('aria-pressed', String(tool === 'eraser' && b.dataset.size === (SIZES[state.settings.eraser] ? state.settings.eraser : 'm')))); back.disabled = !done.length && !strokes.length; forth.disabled = !undone.length; clear.disabled = !strokes.length; };
  const finger = btn('Draw with finger', () => { fingerOn = !fingerOn; finger.setAttribute('aria-pressed', String(fingerOn)); }, 'small', { 'aria-pressed': String(fingerOn) });
  const bar = h('div', { class: 'inkbar', role: 'toolbar', 'aria-label': 'Working space tools' }, pen, h('span', { class: 'rubbers', role: 'group', 'aria-label': 'Eraser' }, eraser, sizes), back, forth, clear, btn('More space', grow, 'small'), navigator.maxTouchPoints ? finger : null); show();
  const loaded = getInk(key).then(d => { if (d) { strokes = d.strokes || []; H = d.H || H; } ready = true; show(); size(); });
  const ro = new ResizeObserver(size); ro.observe(cv); const mo = new MutationObserver(draw); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const el = h('div', { class: 'inkbox' }, bar, page); el.loaded = loaded; el.flush = flush; el.inked = () => strokes.length > 0; el.stop = () => { flush(); ro.disconnect(); mo.disconnect(); whole.forEach(t => removeEventListener(t, hear, true)); }; return el;
}
