// Networks, critical path and linear programming helpers. Fast methods here; brute-force ones (names ending in B) check them.
import { net } from './draw.js';
import { svg, line, text, poly, path } from './svg.js';
export const LAY = [
  { v: { A: [0, 50], B: [35, 4], C: [35, 96], D: [68, 4], E: [68, 96], F: [100, 50] }, e: ['AB', 'AC', 'BC', 'BD', 'CE', 'BE', 'DE', 'DF', 'EF'] },
  { v: { A: [0, 50], B: [30, 4], C: [30, 96], D: [50, 50], E: [75, 4], F: [75, 96], G: [100, 50] }, e: ['AB', 'AC', 'AD', 'BD', 'CD', 'BE', 'CF', 'DE', 'DF', 'EG', 'FG', 'DG'] },
  { v: { A: [0, 20], B: [40, 2], C: [30, 55], D: [5, 98], E: [70, 40], F: [60, 98], G: [100, 5], H: [100, 80] }, e: ['AB', 'AC', 'AD', 'BC', 'CD', 'BE', 'CE', 'CF', 'DF', 'BG', 'EG', 'EH', 'FH', 'GH'] },
  { v: { A: [0, 4], B: [50, 4], C: [100, 4], D: [0, 96], E: [50, 96], F: [100, 96], G: [50, 50] }, e: ['AB', 'BC', 'AD', 'AG', 'BG', 'CG', 'DG', 'EG', 'FG', 'DE', 'EF', 'CF'] }];
const key = (a, b) => (a < b ? a + b : b + a);
/** A connected random network: {v, e:[[a,b,w]], V}. drop removes that many edges, keeping every node at 2 or more edges. */
export function randomNet(r, { lay, drop = 0, lo = 2, hi = 20, distinct = true } = {}) {
  const L = LAY[lay ?? r.int(0, LAY.length - 1)], V = Object.keys(L.v); let E = L.e.slice();
  for (const x of r.shuffle(E).slice(0, 8)) { if (!drop) break; const n = E.filter(y => y !== x), deg = c => n.filter(y => y.includes(c)).length; if (V.every(c => deg(c) >= 2) && reach(n, V[0]).size === V.length) { E = n; drop--; } }
  const pool = r.shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => i + lo)); return { v: L.v, V, e: E.map((x, i) => [x[0], x[1], distinct ? pool[i] : r.int(lo, hi)]) };
}
export const reach = (E, a) => { const s = new Set([a]); let n; do { n = s.size; for (const x of E) if (s.has(x[0]) !== s.has(x[1])) { s.add(x[0]); s.add(x[1]); } } while (s.size > n); return s; };
export const draw = (N, o = {}) => net(N.v, N.e.map(([a, b, w]) => [a, b, o.blank ? '' : w, o.bold?.has(key(a, b)) ? 'd-locus' : '']), { alt: 'A network with weighted arcs', ...o });
export const W = N => { const m = {}; for (const [a, b, w] of N.e) m[key(a, b)] = Math.min(w, m[key(a, b)] ?? Infinity); return (a, b) => (a === b ? 0 : m[key(a, b)] ?? Infinity); };
export const degs = N => Object.fromEntries(N.V.map(v => [v, N.e.filter(e => e[0] === v || e[1] === v).length]));
export function kruskal(N) { const c = Object.fromEntries(N.V.map(v => [v, v])), f = v => (c[v] === v ? v : f(c[v])), T = [], rej = []; for (const e of [...N.e].sort((a, b) => a[2] - b[2])) { const a = f(e[0]), b = f(e[1]); if (T.length === N.V.length - 1) break; if (a === b) rej.push(e); else { c[a] = b; T.push(e); } } return { T, rej, w: T.reduce((s, e) => s + e[2], 0) }; }
export function prim(N, s) { const S = new Set([s]), T = []; while (S.size < N.V.length) { const c = N.e.filter(e => S.has(e[0]) !== S.has(e[1])).sort((a, b) => a[2] - b[2])[0]; T.push(c); S.add(c[0]); S.add(c[1]); } return { T, order: [...S].join('') }; }
/** Least spanning tree weight by trying every set of n - 1 edges. */
export function treeB(N) { const n = N.V.length - 1; let best = Infinity; const go = (i, S, w) => { if (w >= best) return; if (S.length === n) { if (reach(S, N.V[0]).size === n + 1) best = w; return; } if (N.e.length - i < n - S.length) return; go(i + 1, [...S, N.e[i]], w + N.e[i][2]); go(i + 1, S, w); }; go(0, [], 0); return best; }
export function dijkstra(N, s) { const w = W(N), d = Object.fromEntries(N.V.map(v => [v, Infinity])), done = [], labels = Object.fromEntries(N.V.map(v => [v, []])); d[s] = 0; while (done.length < N.V.length) { const u = N.V.filter(v => !done.includes(v)).sort((a, b) => d[a] - d[b])[0]; done.push(u); for (const v of N.V) if (!done.includes(v) && d[u] + w(u, v) < d[v]) { d[v] = d[u] + w(u, v); labels[v].push(d[v]); } } return { d, order: done.join(''), labels }; }
/** Every simple path from a to b, shortest first. */
export function paths(N, a, b, dir) { const out = [], adj = v => N.e.flatMap(([x, y, w]) => (x === v ? [[y, w]] : !dir && y === v ? [[x, w]] : [])); const go = (p, w) => { const u = p[p.length - 1]; if (u === b) { out.push([w, p]); return; } for (const [v, k] of adj(u)) if (!p.includes(v)) go(p + v, w + k); }; go(a, 0); return out.sort((x, y) => x[0] - y[0]); }
/** Route inspection by brute force: cheapest set of arcs to repeat so that only the nodes in ends are odd. Every set is tried; each one differs from the last by a single arc. */
export function repeatB(N, ends = []) { const n = N.e.length, od = N.V.filter(v => (degs(N)[v] % 2 === 1) !== ends.includes(v)); const ix = Object.fromEntries(N.V.map((v, i) => [v, 1 << i])), t = od.reduce((s, v) => s ^ ix[v], 0); const ax = N.e.map(e => ix[e[0]] ^ ix[e[1]]), aw = N.e.map(e => e[2]); let best = t === 0 ? 0 : Infinity, x = 0, w = 0, set = 0; for (let m = 1; m < 1 << n; m++) { const i = 31 - Math.clz32(m & -m); set ^= 1 << i; x ^= ax[i]; w += set >> i & 1 ? aw[i] : -aw[i]; if (x === t && w < best) best = w; } return best; }
/** Complete distance table helpers. M[i][j] with letters. */
export const complete = (r, n, lo, hi) => { for (;;) { const P = Array.from({ length: n }, () => [r.int(0, 100), r.int(0, 100)]), k = (hi - lo) / 141, M = P.map((p, i) => P.map((q, j) => (i === j ? 0 : Math.round(lo + Math.hypot(p[0] - q[0], p[1] - q[1]) * k)))), S = M.flatMap((x, i) => x.slice(i + 1)); if (new Set(S).size === S.length) return M; } };
export const tours = M => { const n = M.length, out = []; const go = (p, w) => { if (p.length === n) { out.push([w + M[p[n - 1]][0], p]); return; } for (let i = 1; i < n; i++) if (!p.includes(i)) go([...p, i], w + M[p[p.length - 1]][i]); }; go([0], 0); return out.sort((a, b) => a[0] - b[0]); };
export const LT = 'ABCDEFGHIJKL';
export const asNet = (M, V = [...LT.slice(0, M.length)]) => ({ V, e: M.flatMap((R, i) => R.flatMap((w, j) => (j > i && Number.isFinite(w) && w ? [[V[i], V[j], w]] : []))) });

// Critical path analysis: activity on arc. a: letter -> [from, to]; d: dummies.
export const PROJ = [
  { v: { 1: [0, 50], 2: [28, 6], 3: [28, 94], 4: [62, 6], 5: [62, 94], 6: [100, 50] }, a: { A: [1, 2], B: [1, 3], C: [2, 4], D: [3, 4], E: [3, 5], F: [4, 6], G: [5, 6] }, d: [[2, 3]] },
  { v: { 1: [0, 50], 2: [27, 4], 3: [27, 50], 4: [27, 96], 5: [63, 4], 6: [63, 74], 7: [100, 40] }, a: { A: [1, 2], B: [1, 3], C: [1, 4], D: [2, 5], E: [3, 5], F: [3, 6], G: [4, 6], H: [5, 7], I: [6, 7] }, d: [[5, 6]] },
  { v: { 1: [0, 50], 2: [22, 50], 3: [48, 5], 4: [48, 95], 5: [75, 5], 6: [100, 60] }, a: { A: [1, 2], B: [2, 3], C: [2, 4], D: [3, 5], E: [4, 5], F: [5, 6], G: [4, 6] }, d: [[3, 4]] },
  { v: { 1: [0, 50], 2: [22, 8], 3: [30, 94], 4: [52, 8], 5: [58, 62], 6: [80, 30], 7: [100, 75] }, a: { A: [1, 2], B: [1, 3], C: [2, 4], D: [2, 5], E: [3, 5], F: [4, 6], G: [5, 6], H: [6, 7] }, d: [[4, 5]] },
  { v: { 1: [0, 50], 2: [28, 5], 3: [28, 95], 4: [58, 5], 5: [64, 95], 6: [80, 40], 7: [100, 80] }, a: { A: [1, 2], B: [1, 3], C: [2, 4], D: [3, 4], E: [3, 5], F: [4, 6], G: [5, 6], H: [5, 7], I: [6, 7] }, d: [] }];
export function project(r, { t, lo = 2, hi = 12, dur } = {}) {
  const T = PROJ[t ?? r.int(0, PROJ.length - 1)], K = Object.keys(T.a), D = dur || Object.fromEntries(K.map(k => [k, r.int(lo, hi)])), n = Object.keys(T.v).length, arcs = [...K.map(k => [...T.a[k], D[k], k]), ...T.d.map(([a, b]) => [a, b, 0, ''])];
  const topo = topoOrder(n, arcs), e = {}, l = {}; for (const v of topo) e[v] = Math.max(0, ...arcs.filter(a => a[1] === v).map(a => e[a[0]] + a[2])); for (const v of [...topo].reverse()) l[v] = Math.min(...arcs.filter(a => a[0] === v).map(a => l[a[1]] - a[2]), e[n]);
  const feeds = v => K.filter(k => T.a[k][1] === v).concat(T.d.filter(x => x[1] === v).flatMap(x => feeds(x[0]))), pre = Object.fromEntries(K.map(k => [k, feeds(T.a[k][0]).sort()]));
  const ES = {}, LS = {}, F = {}; for (const k of K) { const [a, b] = T.a[k]; ES[k] = e[a]; LS[k] = l[b] - D[k]; F[k] = l[b] - e[a] - D[k]; }
  return { T, K, D, n, arcs, e, l, end: e[n], pre, ES, LS, F, crit: K.filter(k => !F[k]).join(''), total: K.reduce((s, k) => s + D[k], 0) };
}
const topoOrder = (n, arcs) => { const o = []; while (o.length < n) for (let v = 1; v <= n; v++) if (!o.includes(v) && arcs.every(a => a[1] !== v || o.includes(a[0]))) o.push(v); return o; };
export const drawProj = (P, o = {}) => net(P.T.v, [...P.K.map(k => [...P.T.a[k], o.names ? k : `${k}(${P.D[k]})`, o.crit && !P.F[k] ? 'd-locus' : '']), ...P.T.d.map(([a, b]) => [a, b, '', 'd-dash'])], { directed: true, w: 420, h: 270, r: 12, alt: 'An activity network with durations in brackets' });
/** Longest chain through the precedence table, tried in every way. */
export const chainB = (P, k, back) => { const nx = back ? P.K.filter(j => P.pre[j].includes(k)) : P.pre[k]; return P.D[k] + Math.max(0, ...nx.map(j => chainB(P, j, back))); };
/** Search every set of whole-number start times. use: people per activity. Returns the smallest possible peak. */
export function peakB(P, use, T = P.end, cap = Infinity) {
  const ord = [...P.K].sort((a, b) => P.ES[a] - P.ES[b] || P.LS[a] - P.LS[b]), prof = Array(T).fill(0), S = {}; let best = cap, bestS = null, nodes = 0;
  const lb = Math.ceil(P.K.reduce((s, k) => s + P.D[k] * use[k], 0) / T); const tail = Object.fromEntries(P.K.map(k => [k, chainB(P, k, true)]));
  const go = i => { if (best <= lb || nodes++ > 60000) return; if (i === ord.length) { const m = Math.max(...prof); if (m < best) { best = m; bestS = { ...S }; } return; } const k = ord[i], a = Math.max(0, ...P.pre[k].map(j => S[j] + P.D[j])), z = T - tail[k]; for (let s = a; s <= z; s++) { let ok = true; for (let t = s; t < s + P.D[k]; t++) if (prof[t] + use[k] >= best) { ok = false; break; } if (!ok) continue; for (let t = s; t < s + P.D[k]; t++) prof[t] += use[k]; S[k] = s; go(i + 1); for (let t = s; t < s + P.D[k]; t++) prof[t] -= use[k]; } };
  go(0); return { best, S: bestS, full: nodes <= 60000, lb };
}
/** Cascade (Gantt) chart: critical activities on the top row, floats dashed. starts: chosen start times. */
export function gantt(P, { starts, floats = true, rows: R } = {}) {
  const rows = R || [P.K.filter(k => !P.F[k]), ...P.K.filter(k => P.F[k]).map(k => [k])], w = 420, X = t => 14 + t / P.end * (w - 28), H = 22 + rows.length * 26; let g = ''; const st = P.end > 30 ? 5 : P.end > 14 ? 2 : 1;
  for (let t = 0; t <= P.end; t += st) g += line(X(t), 18, X(t), H, 'd-grid') + text(X(t), 12, String(t), 'd-tick');
  rows.forEach((K, i) => { const y = 24 + i * 26; for (const k of K) { const s = starts ? starts[k] : P.ES[k], z = s + P.D[k]; g += poly([[X(s), y], [X(z), y], [X(z), y + 18], [X(s), y + 18]], 'd-block') + text(X((s + z) / 2), y + 14, k, 'd-inside'); if (floats && P.F[k]) g += line(X(z), y, X(z + P.F[k]), y, 'd-dash') + line(X(z), y + 18, X(z + P.F[k]), y + 18, 'd-dash') + line(X(z + P.F[k]), y, X(z + P.F[k]), y + 18, 'd-dash'); } });
  return svg(w, H + 4, g, 'A cascade chart of the activities');
}
export const profile = (P, use, S) => Array.from({ length: P.end }, (_, t) => P.K.reduce((s, k) => s + (S[k] <= t && t < S[k] + P.D[k] ? use[k] : 0), 0));
/** Flow chart with one loop: boxes for start, test, body and output. */
export function flow({ init, test, body, out }) {
  const w = 340, lines = (s, x, y) => s.split('|').map((l, i, A) => text(x, y + 5 + (i - (A.length - 1) / 2) * 17, l, 'd-inside')).join(''), box = (x, y, s, bw = 170) => { const h = 20 + 17 * s.split('|').length - 4; return [poly([[x - bw / 2, y - h / 2], [x + bw / 2, y - h / 2], [x + bw / 2, y + h / 2], [x - bw / 2, y + h / 2]], 'd-block') + lines(s, x, y), h]; }, ar = (x, y, z) => line(x, y, x, z - 5, 'd-line') + poly([[x, z], [x - 4, z - 8], [x + 4, z - 8]], 'd-motion-head');
  const [b1, h1] = box(110, 30, init), y2 = 30 + h1 / 2 + 52, [b3, h3] = box(110, y2 + 34 + 26 + 24 + body.split('|').length * 9, body), y3 = y2 + 34 + 26 + 24 + body.split('|').length * 9, [b4] = box(278, y2, out, 104), dia = poly([[110, y2 - 32], [204, y2], [110, y2 + 32], [16, y2]], 'd-block') + text(110, y2 + 5, test, 'd-inside');
  const loop = path(`M110 ${y3 + h3 / 2} V${y3 + h3 / 2 + 14} H6 V${30 + h1 / 2 + 10} H104`, 'd-line') + poly([[110, 30 + h1 / 2 + 10], [102, 26 + h1 / 2 + 10], [102, 34 + h1 / 2 + 10]], 'd-motion-head');
  return svg(w, y3 + h3 / 2 + 20, b1 + ar(110, 30 + h1 / 2, y2 - 32) + dia + ar(110, y2 + 32, y3 - h3 / 2) + text(124, y2 + 48, 'No', 'd-label', 'start') + b3 + line(204, y2, 220, y2) + poly([[226, y2], [218, y2 - 4], [218, y2 + 4]], 'd-motion-head') + text(208, y2 - 9, 'Yes', 'd-label', 'start') + b4 + loop, 'A flow chart with one loop');
}

// Exact fractions for the simplex method
const g0 = (a, b) => (b ? g0(b, a % b) : Math.abs(a));
export const Q = (n, d = 1) => { const g = g0(n, d) || 1, s = d < 0 ? -1 : 1; return [s * n / g, s * d / g]; };
const mul = (a, b) => Q(a[0] * b[0], a[1] * b[1]), sub = (a, b) => Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]); export const val = q => q[0] / q[1];
/** One simplex step on rows (last row is the objective, last column the value). Returns null when optimal or unbounded. */
export function pivotOf(T, cols) { const o = T[T.length - 1], c = cols.reduce((b, j) => (val(o[j]) < -1e-12 && (b < 0 || val(o[j]) < val(o[b]) - 1e-12) ? j : b), -1); if (c < 0) return null; let row = -1, best = Infinity; T.slice(0, -1).forEach((R, i) => { if (val(R[c]) > 1e-12) { const q = val(R[R.length - 1]) / val(R[c]); if (q < best - 1e-12) { best = q; row = i; } } }); return row < 0 ? null : { c, row, best }; }
export function step(T, { c, row }) { const p = T[row][c], R = T[row].map(x => mul(x, [p[1], p[0]])); return T.map((X, i) => (i === row ? R : X.map((x, j) => sub(x, mul(X[c], R[j]))))); }
/** Vertices of {Ax <= b} (rows [a..., b, op]) with x >= 0, for 2 or 3 variables. */
export function verts(C, n) { const H = [...C.map(c => ({ a: c.slice(0, n), b: c[n], op: c[n + 1] || '<=' })), ...Array.from({ length: n }, (_, i) => ({ a: Array.from({ length: n }, (_, j) => +(i === j)), b: 0, op: '>=' }))], out = []; const ok = x => H.every(h => { const s = h.a.reduce((t, a, i) => t + a * x[i], 0) - h.b; return h.op === '<=' ? s < 1e-9 : h.op === '>=' ? s > -1e-9 : Math.abs(s) < 1e-9; });
  const det = M => (M.length === 1 ? M[0][0] : M[0].reduce((s, a, j) => s + (j % 2 ? -1 : 1) * a * det(M.slice(1).map(R => R.filter((_, k) => k !== j))), 0)); const go = (i, S) => { if (S.length === n) { const M = S.map(h => h.a), D = det(M); if (Math.abs(D) < 1e-12) return; const x = M.map((_, j) => det(M.map((R, k) => R.map((a, q) => (q === j ? S[k].b : a)))) / D).map(v => (Math.abs(v) < 1e-12 ? 0 : v)); if (ok(x) && !out.some(y => y.every((v, k) => Math.abs(v - x[k]) < 1e-9))) out.push(x); return; } for (let j = i; j < H.length; j++) go(j + 1, [...S, H[j]]); }; go(0, []); return out; }
