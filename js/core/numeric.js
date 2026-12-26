// Second methods: numerical differentiation, integration, probability and matrices.
import { parse, evaluate } from './expr.js';
export const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
/** A typed expression as an ordinary function of its letters. */
export const F = (s, ...v) => { const L = v.length ? v : ['x'], n = parse(s), g = real(n, L); return (...x) => { if (g) { const y = g(x); if (Number.isFinite(y)) return y; } const r = evaluate(n, Object.fromEntries(L.map((k, i) => [k, x[i]]))); return Math.abs(r.im) > 1e-9 ? NaN : r.re; }; };
// A quick real-number version of an expression. null, or a result that is not finite, sends F back to the full evaluation.
const RF = { sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, ln: Math.log, sqrt: Math.sqrt, abs: Math.abs };
const real = (n, L) => {
  if (n.op === 'num') return () => n.v; if (n.op === 'grp') return real(n.a, L);
  if (n.op === 'id') { const i = L.indexOf(n.v); return i >= 0 ? x => x[i] : n.v === 'pi' ? () => Math.PI : n.v === 'e' ? () => Math.E : null; }
  const a = real(n.a, L); if (!a) return null; if (n.op === 'neg') return x => -a(x);
  if (n.op === 'fn') { const f = Object.hasOwn(RF, n.v) && RF[n.v]; return f ? x => f(a(x)) : null; }
  const b = real(n.b, L); if (!b) return null;
  return { '+': x => a(x) + b(x), '-': x => a(x) - b(x), '*': x => a(x) * b(x), '/': x => a(x) / b(x), '^': x => a(x) ** b(x) }[n.op] || null;
};
export const nd = (f, x, h = 1e-3) => (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h);
export const nd2 = (f, x, h = 1e-2) => (-f(x + 2 * h) + 16 * f(x + h) - 30 * f(x) + 16 * f(x - h) - f(x - 2 * h)) / (12 * h * h);
const GX = [0.1488743389816312, 0.4333953941292472, 0.6794095682990244, 0.8650633666889845, 0.9739065285171717], GW = [0.2955242247147529, 0.2692667193099963, 0.2190863625159820, 0.1494513491505806, 0.0666713443086881];
export const ni = (f, a, b, n = 40) => { let s = 0; const h = (b - a) / n; for (let k = 0; k < n; k++) { const m = a + (k + .5) * h; for (let i = 0; i < 5; i++) s += GW[i] * (f(m + GX[i] * h / 2) + f(m - GX[i] * h / 2)); } return s * h / 2; };
const XS = [0.31, 0.47, 0.62, 0.83, 1.07, 1.29, 1.7, 2.2, -0.4, -0.9];
const cmp = (f, g, t = 1e-5) => { let n = 0; for (const x of XS) { let a, b; try { a = f(x); b = g(x); } catch { continue; } if (!Number.isFinite(b)) continue; if (!near(a, b, t)) return false; n++; } return n >= 3; };
export const same = (e, g, v = 'x') => cmp(typeof e === 'string' ? F(e, v) : e, g, 1e-8);
/** Is e the derivative of f? */
export const isD = (e, f, v = 'x') => { const g = F(e, v); return cmp(x => g(x), x => nd(f, x, 1e-4), 1e-5); };
/** Is e an integral of f? */
export const isI = (e, f, v = 'x') => { const g = F(e, v); return cmp(x => nd(g, x, 1e-4), f, 1e-5); };
/** Counts sign changes and touching roots of f in [a,b], refined by bisection. */
export const roots = (f, a, b, n = 4000) => { const out = [], h = (b - a) / n; let p = f(a); for (let i = 1; i <= n; i++) { let l = a + (i - 1) * h, r = a + i * h, q = f(r); if (Math.abs(p) < 1e-10) out.push(l); else if (Number.isFinite(p) && Number.isFinite(q) && p * q < 0 && Math.abs(q - p) < 50) { let fl = p; for (let k = 0; k < 60; k++) { const m = (l + r) / 2, v = f(m); if (v * fl <= 0) r = m; else { l = m; fl = v; } } out.push((l + r) / 2); } p = q; } if (Math.abs(p) < 1e-10) out.push(b); return out.filter((x, i) => !i || x - out[i - 1] > 1e-6); };
export const setNear = (a, b, t = 1e-6) => { if (a.length !== b.length) return false; const s = [...a].sort((x, y) => x - y), u = [...b].sort((x, y) => x - y); return s.every((x, i) => near(x, u[i], t)); };
export const nCr = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
export const fact = n => (n < 2 ? 1 : n * fact(n - 1));
export const bpmf = (n, p, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return c * p ** k * (1 - p) ** (n - k); };
export const bcdf = (n, p, k) => { let s = 0; for (let i = 0; i <= k; i++) s += bpmf(n, p, i); return Math.min(1, s); };
/** Second method for the binomial: build the distribution one trial at a time. */
export const bconv = (n, p) => { let d = [1]; for (let i = 0; i < n; i++) { const e = Array(d.length + 1).fill(0); d.forEach((v, k) => { e[k] += v * (1 - p); e[k + 1] += v * p; }); d = e; } return d; };
/** Normal probability by series, and by integration as the second method. */
export const Phi = z => { if (Math.abs(z) > 7) return z > 0 ? 1 : 0; let s = z, t = z; for (let k = 1; k < 200; k++) { t *= z * z / (2 * k + 1); s += t; } return .5 + s * Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI); };
export const PhiInt = z => .5 + ni(t => Math.exp(-t * t / 2) / Math.sqrt(2 * Math.PI), 0, z);
export const invPhi = p => { let l = -7, r = 7; for (let i = 0; i < 70; i++) { const m = (l + r) / 2; if (Phi(m) < p) l = m; else r = m; } return (l + r) / 2; };
export const mm = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
export const mv = (A, v) => A.map(r => r.reduce((s, x, k) => s + x * v[k], 0));
export const det = M => (M.length === 1 ? M[0][0] : M.length === 2 ? M[0][0] * M[1][1] - M[0][1] * M[1][0] : M[0].reduce((s, x, j) => s + (j % 2 ? -1 : 1) * x * det(M.slice(1).map(r => r.filter((_, k) => k !== j))), 0));
export const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(...a);
/** Runge-Kutta for a system: y' = f(t, y). */
export const rk = (f, t0, y0, t1, n = 600) => { if (!Array.isArray(y0) && Number.isFinite(+f(t0, y0))) return rk1(f, t0, y0, t1, n); let y = [].concat(y0), t = t0; const h = (t1 - t0) / n, ax = (a, k, b) => a.map((v, i) => v + k * b[i]), g = (t, y) => [].concat(f(t, y)); for (let i = 0; i < n; i++) { const a = g(t, y), b = g(t + h / 2, ax(y, h / 2, a)), c = g(t + h / 2, ax(y, h / 2, b)), d = g(t + h, ax(y, h, c)); y = y.map((v, j) => v + h / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); t += h; } return y; };
// The same steps for one equation, without arrays.
const rk1 = (f, t0, y, t1, n) => { let t = t0; const h = (t1 - t0) / n; for (let i = 0; i < n; i++) { const a = +f(t, y), b = +f(t + h / 2, y + h / 2 * a), c = +f(t + h / 2, y + h / 2 * b), d = +f(t + h, y + h * c); y += h / 6 * (a + 2 * b + 2 * c + d); t += h; } return [y]; };
