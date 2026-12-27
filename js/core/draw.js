// Graphs, charts, networks and tables.
import { svg, line, text, circle, el, poly, arrow, path } from './svg.js';
const nice = d => { const p = 10 ** Math.floor(Math.log10(d)), m = d / p; return p * (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10); };
const lab = v => String(Number(v.toFixed(6)));
let uid = 0;
/** Axes with any mix of curves, points, segments and shading. ticks: true, false, or {x:[[value,label]], y:[...]} */
export function plot({ x, y, f = [], pts = [], segs = [], shade, ticks = true, grid = true, lx = 'x', ly = 'y', alt, w = 340, h = 260, bars = [], labs = [], noY }) {
  const L = 34, B = 26, X = v => L + (v - x[0]) / (x[1] - x[0]) * (w - L - 12), Y = v => 12 + (y[1] - v) / (y[1] - y[0]) * (h - B - 12), ax = Math.max(x[0], Math.min(x[1], 0)), ay = Math.max(y[0], Math.min(y[1], 0)), id = `p${hashOf(alt + x + y + f.length + pts.length)}`; let g = '', b = '', t = '';
  const tick = (a, k) => { if (!ticks) return []; if (ticks !== true && ticks[k]) return ticks[k]; if (ticks !== true && !ticks[k]) return []; const s = nice((a[1] - a[0]) / 7), o = []; for (let v = Math.ceil(a[0] / s - 1e-9) * s; v <= a[1] + 1e-9; v += s) o.push([v, lab(v)]); return o; };
  for (const [v, l] of tick(x, 'x')) { if (grid) g += line(X(v), Y(y[0]), X(v), Y(y[1]), 'd-grid'); if (Math.abs(v) > 1e-9 || ax !== 0 || ticks !== true) t += text(X(v), Y(ay) + 15, l, 'd-tick'); }
  for (const [v, l] of tick(y, 'y')) { if (grid) g += line(X(x[0]), Y(v), X(x[1]), Y(v), 'd-grid'); if (Math.abs(v) > 1e-9 || ay !== 0) t += text(X(ax) - 5, Y(v) + 4, l, 'd-tick', 'end'); }
  for (const [p, q, H] of bars) b += poly([[X(p), Y(0)], [X(p), Y(H)], [X(q), Y(H)], [X(q), Y(0)]], 'd-block');
  if (shade) { const P = Array.isArray(shade) ? shade : (() => { const o = [], n = 60; for (let i = 0; i <= n; i++) { const v = shade.a + (shade.b - shade.a) * i / n; o.push([v, shade.f(v)]); } for (let i = n; i >= 0; i--) { const v = shade.a + (shade.b - shade.a) * i / n; o.push([v, shade.g ? shade.g(v) : 0]); } return o; })(); b += poly(P.map(([p, q]) => [X(p), Y(q)]), 'd-shade'); }
  let c = ''; for (const k of f) { const q = typeof k === 'function' ? { f: k } : k, a = q.from ?? (q.p ? 0 : x[0]), z = q.to ?? (q.p ? 2 * Math.PI : x[1]); let d = '', pen = false, last = null; const n = 260; for (let i = 0; i <= n; i++) { const u = a + (z - a) * i / n; const [px, py] = q.p ? q.p(u) : [u, q.f(u)]; const good = Number.isFinite(py) && Number.isFinite(px) && Math.abs(py) < 1e4; if (!good || (last !== null && Math.abs(py - last) > (y[1] - y[0]) * 1.5)) { pen = false; last = good ? py : null; if (!good) continue; } d += `${pen ? 'L' : 'M'}${X(px).toFixed(1)} ${Y(Math.max(y[0] - 50 * (y[1] - y[0]), Math.min(y[1] + 50 * (y[1] - y[0]), py))).toFixed(1)}`; pen = true; last = py; } c += el('path', { d, class: q.cls || 'd-locus' }); }
  for (const [a, p, q, r, cls] of segs) c += line(X(a), Y(p), X(q), Y(r), cls || 'd-dash');
  let o = labs.map(([p, q, l]) => text(X(p), Y(q) + 4, l, 'd-label', 'middle')).join(''); for (const [p, q, l, m] of pts) o += circle(X(p), Y(q), 4, m === 'open' ? 'd-open' : 'd-dot') + (l ? text(X(p) + (m === 'left' ? -8 : 8), Y(q) - 8, l, 'd-label', m === 'left' ? 'end' : 'start') : '');
  return svg(w, lx.length > 3 ? h + 22 : h, `<defs><clipPath id="${id}"><rect x="${L}" y="12" width="${w - L - 12}" height="${h - B - 12}"/></clipPath></defs>${g}<g clip-path="url(#${id})">${b}${c}</g>${line(X(x[0]), Y(ay), X(x[1]), Y(ay), 'd-axis')}${noY ? '' : line(X(ax), Y(y[0]), X(ax), Y(y[1]), 'd-axis')}${t}${o}${lx.length > 3 ? text(w - 12, h + 14, lx, 'd-text', 'end') : text(ax >= x[1] && !noY ? w - 20 : w - 12, Y(ay) - 6, lx, 'd-text', 'end')}${X(ax) + 7 + ly.length * 8 > w ? text(X(ax) - 7, 14, ly, 'd-text', 'end') : text(X(ax) + 7, 14, ly, 'd-text', 'start')}`, alt);
}
const hashOf = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
/** Network: nodes {A:[x,y]} in a 0-100 box, edges [from, to, label, cls]. */
export function net(nodes, edges, { directed, alt = 'Network', w = 340, h = 230, r = 13 } = {}) {
  const P = k => [24 + nodes[k][0] / 100 * (w - 48), 22 + nodes[k][1] / 100 * (h - 44)]; let e = '', l = '', n = '';
  for (const [a, b, t, cls] of edges) { const p = P(a), q = P(b), d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; if (directed) e += arrow(p[0] + u[0] * r, p[1] + u[1] * r, u[0] * (d - 2 * r - 1), u[1] * (d - 2 * r - 1), '', cls || 'd-motion'); else e += line(p[0], p[1], q[0], q[1], cls || 'd-line'); if (t !== undefined && t !== '') l += text(p[0] * .54 + q[0] * .46 - u[1] * 3, p[1] * .54 + q[1] * .46 + 5 + u[0] * 3, String(t), 'd-label'); }
  for (const k of Object.keys(nodes)) { const p = P(k), s = nodes[k][2] ?? k; n += circle(p[0], p[1], r, 'd-block') + text(p[0], p[1] + 5, s, 'd-inside'); }
  return svg(w, h, e + l + n, alt);
}
/** Box plots on a shared scale: [[label, min, q1, median, q3, max, outliers]] */
export function boxes5(rows, [a, b], lx, alt) {
  const w = 340, X = v => 60 + (v - a) / (b - a) * 262, s = nice((b - a) / 7); let g = ''; const H = 24 + rows.length * 48;
  for (let v = Math.ceil(a / s) * s; v <= b + 1e-9; v += s) g += line(X(v), 10, X(v), H, 'd-grid') + text(X(v), H + 15, lab(v), 'd-tick');
  rows.forEach(([n, lo, q1, m, q3, hi, out = []], i) => { const y = 34 + i * 48; g += text(4, y + 5, n, 'd-text', 'start') + line(X(lo), y, X(q1), y) + line(X(q3), y, X(hi), y) + line(X(lo), y - 7, X(lo), y + 7) + line(X(hi), y - 7, X(hi), y + 7) + poly([[X(q1), y - 13], [X(q3), y - 13], [X(q3), y + 13], [X(q1), y + 13]], 'd-block') + line(X(m), y - 13, X(m), y + 13, 'd-locus') + out.map(o => text(X(o), y + 5, '×', 'd-label')).join(''); });
  return svg(w, H + 38, g + line(X(a), H, X(b), H, 'd-axis') + text(X(b), H + 32, lx, 'd-text', 'end'), alt);
}
/** Two-set Venn diagram with region labels [A only, both, B only, outside]. */
/** Normal curve with the part between a and b shaded. null means no bound. Extra marks on the axis: [[value, text], ...] */
export const normal = (m, s, a, b, more = [], alt) => { const f = z => Math.exp(-z * z / 2), z = v => (v - m) / s, w = Math.min(6, Math.max(3.3, ...[a, b, ...more.map(k => k[0])].filter(v => v != null).map(v => Math.abs(z(v)) + .5))), T = [], n4 = v => String(+v.toFixed(4)); for (const [v, t] of [...more, ...[a, b, m].filter(v => v != null).map(v => [v, n4(v)])]) if (T.every(k => Math.abs(k[0] - z(v)) > w * .24)) T.push([z(v), t]); return plot({ x: [-w, w], y: [0, 1.12], f: [f], shade: { f, a: a == null ? -w : z(a), b: b == null ? w : z(b) }, segs: [[0, 0, 0, 1]], ticks: { x: T }, grid: false, noY: true, lx: ' ', ly: ' ', h: 190, alt: alt || `Normal curve with mean ${n4(m)}. The shaded area is ${a == null ? `below ${n4(b)}` : b == null ? `above ${n4(a)}` : `between ${n4(a)} and ${n4(b)}`}.` }); };
// Three circles. v: a, b, c = only one group; ab, bc, ac = exactly two; all = the middle; out = none.
export const venn3 = ([A, B, C], v, alt = 'Venn diagram') => svg(330, 290, poly([[6, 6], [324, 6], [324, 284], [6, 284]], 'd-open') + circle(125, 118, 72) + circle(205, 118, 72) + circle(165, 184, 72) + text(82, 36, A, 'd-label') + text(248, 36, B, 'd-label') + text(165, 275, C, 'd-label') + [[92, 105, v.a], [238, 105, v.b], [165, 230, v.c], [165, 92, v.ab], [214, 170, v.bc], [116, 170, v.ac], [165, 146, v.all], [300, 270, v.out]].map(([x, y, s]) => text(x, y, String(s), 'd-text')).join(''), alt);
export const venn = (A, B, v, alt = 'Venn diagram') => svg(320, 190, poly([[6, 6], [314, 6], [314, 184], [6, 184]], 'd-open') + circle(122, 98, 66) + circle(198, 98, 66) + text(72, 34, A, 'd-label') + text(248, 34, B, 'd-label') + [[96, v[0]], [160, v[1]], [224, v[2]], [292 - 5 * Math.max(0, String(v[3]).length - 4), v[3]]].map(([x, s], i) => text(x, i === 3 ? 172 : 103, String(s), 'd-text')).join(''), alt);
/** Probability tree: [[label, p, [[label, p], ...]], ...] */
export function ptree(br, alt = 'Tree diagram') { let g = ''; const n = br.length, H = 60 + n * 80; br.forEach(([l, p, sub], i) => { const y = 40 + (i + .5) * (H - 60) / n; g += line(14, H / 2, 100, y) + text(55, (H / 2 + y) / 2 - 8 * (y < H / 2 ? 1 : -2), p, 'd-label') + text(106, y + 5, l, 'd-text', 'start'); (sub || []).forEach(([m, q], j) => { const z = y + (j - (sub.length - 1) / 2) * 44; g += line(112 + l.length * 8, y, 262, z) + text(222, (y + z) / 2 - 6 * (z <= y ? 1 : -2.4), q, 'd-label') + text(268, z + 5, m, 'd-text', 'start'); }); }); return svg(345, H, g, alt); }
/** HTML table. First row is the heading unless head is false; side makes the first column a heading. */
export const tbl = (rows, { head = true, side = false, mono = false } = {}) => `<table class="grid${mono ? ' mono' : ''}">${rows.map((r, i) => `<tr>${r.map((c, j) => ((head && !i) || (side && !j) ? `<th>${c}</th>` : `<td>${c}</td>`)).join('')}</tr>`).join('')}</table>`;
/** State transition diagram. P: {name: [x, y]} in pixels, E: [[from, to, label]]. */
export function states(P, E, { start, accept = [], w = 380, h = 200, r = 20, alt = 'A state transition diagram' } = {}) {
  const m = {}; for (const [a, b, l] of E) (m[`${a}>${b}`] ||= []).push(l); let g = '';
  const head = (x, y, dx, dy) => { const d = Math.hypot(dx, dy), u = dx / d, v = dy / d; return poly([[x, y], [x - 9 * u + 4 * v, y - 9 * v - 4 * u], [x - 9 * u - 4 * v, y - 9 * v + 4 * u]], 'd-motion-head'); };
  for (const [k, L] of Object.entries(m)) { const [a, b] = k.split('>'), p = P[a], q = P[b], s = L.join(', ');
    if (a === b) { const o = p[1] > h / 2 ? 1 : -1, y = p[1] + o * (r - 2); g += path(`M${p[0] - 8} ${y} C${p[0] - 28} ${y + o * 36} ${p[0] + 28} ${y + o * 36} ${p[0] + 8} ${y}`, 'd-line') + head(p[0] + 8, y, -12, -o * 20) + text(p[0], y + o * 30 + (o > 0 ? 12 : -2), s, 'd-label'); continue; }
    const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy), n = [dy / d, -dx / d], f = m[`${b}>${a}`] ? 20 : 0, c = [(p[0] + q[0]) / 2 + n[0] * f * 2, (p[1] + q[1]) / 2 + n[1] * f * 2], to = (z, e) => { const l = Math.hypot(c[0] - z[0], c[1] - z[1]); return [z[0] + (c[0] - z[0]) / l * e, z[1] + (c[1] - z[1]) / l * e]; }, A = to(p, r), B = to(q, r + 1);
    g += path(`M${A[0].toFixed(1)} ${A[1].toFixed(1)} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${B[0].toFixed(1)} ${B[1].toFixed(1)}`, 'd-line') + head(B[0], B[1], q[0] - c[0], q[1] - c[1]) + text((p[0] + q[0]) / 2 + n[0] * (f + 12), (p[1] + q[1]) / 2 + n[1] * (f + 12) + 5, s, 'd-label'); }
  for (const [k, p] of Object.entries(P)) g += circle(p[0], p[1], r, 'd-block') + (accept.includes(k) ? circle(p[0], p[1], r - 4, 'd-open') : '') + text(p[0], p[1] + 5, k, 'd-inside');
  if (start) { const p = P[start]; g += line(p[0] - r - 26, p[1], p[0] - r - 6, p[1]) + head(p[0] - r - 1, p[1], 1, 0); }
  const own = E.filter(([a, b]) => a === b).map(([a]) => P[a][1]), low = Math.max(h, ...own.filter(y => y > h / 2).map(y => y + r + 48)), up = Math.max(0, ...own.filter(y => y <= h / 2).map(y => r + 48 - y));
  return svg(w, low + up, up ? `<g transform="translate(0 ${up})">${g}</g>` : g, alt);
}
/** Railway (syntax) diagram for a sequence of [label, 'one' | 'many' | 'opt']: many can repeat, opt can be missed out. */
export function rail(name, items) {
  let x = 20, g = ''; const y = 62, hd = (X, Y, o = 1) => poly([[X, Y], [X - 8 * o, Y - 4], [X - 8 * o, Y + 4]], 'd-motion-head');
  for (const [s, k] of items) { const w = Math.max(34, 16 + s.length * 8); g += line(x, y, x + 24, y) + hd(x + 24, y) + poly([[x + 24, y - 14], [x + 24 + w, y - 14], [x + 24 + w, y + 14], [x + 24, y + 14]], 'd-block') + text(x + 24 + w / 2, y + 5, s, 'd-inside') + line(x + 24 + w, y, x + 40 + w, y);
    if (k === 'many') g += path(`M${x + 32 + w} ${y} V${y + 30} H${x + 10} V${y}`, 'd-line') + hd(x + 20 + w / 2, y + 30, -1); if (k === 'opt') g += path(`M${x + 8} ${y} V${y - 28} H${x + 34 + w} V${y}`, 'd-line') + hd(x + 28 + w / 2, y - 28); x += 40 + w; }
  g += line(x, y, x + 18, y) + hd(x + 22, y); return svg(Math.max(x + 34, 200), 104, text(12, 18, name, 'd-label', 'start') + g, `Syntax diagram for ${name}`);
}
