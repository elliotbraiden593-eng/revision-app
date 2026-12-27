// Works out P(...) exactly as a worked solution shows it, for tests/steps.mjs. The true model comes from env:
//   ev: [only A, both, only B, neither]  or  { names: 'ABC', p: atoms }, where bit k of the index says that event k happens
//   rv: { X: { bin: [n, p] } | { nor: [mean, sd] } | { t: [[x, p], ...] } }.  Z is always the standard normal variable.
import { Phi, bpmf } from '../js/core/numeric.js';
import { ev } from './latex.mjs';
const REL = { '<': (a, b) => a < b - 1e-9, '>': (a, b) => a > b + 1e-9, '=': (a, b) => Math.abs(a - b) < 1e-7, '\\le': (a, b) => a <= b + 1e-9, '\\ge': (a, b) => a >= b - 1e-9, '\\ne': (a, b) => Math.abs(a - b) > 1e-7, '\\lt': (a, b) => a < b - 1e-9, '\\gt': (a, b) => a > b + 1e-9 };
const lex = s => s.match(/\\[a-zA-Z]+|\\[{}|]|\d+(?:\.\d+)?|[^\s]/g) || [];
export const support = v => v.t || (v.bin ? Array.from({ length: v.bin[0] + 1 }, (_, k) => [k, bpmf(...v.bin.slice(0, 1), v.bin[1], k)]) : null);
export function prob(src, env) {
  const [a, b] = src.split(/\\mid/), pr = s => one(s, env); if (b === undefined) return pr(a); return one(`(${a}) \\cap (${b})`, env) / pr(b);
}
function one(src, env) {
  const sets = Array.isArray(env.ev) ? { names: 'AB', p: [env.ev[3], env.ev[0], env.ev[2], env.ev[1]] } : env.ev, rv = { ...env.rv, Z: { nor: [0, 1] } }, used = new Set(), cuts = {}; let t = lex(src), i = 0, sums = false;
  const names = Object.keys(rv).sort((x, y) => y.length - x.length), key = k => (/^bar /.test(k) ? `\\bar{${k.slice(4)}}` : k);
  const union = () => { let f = inter(); while (t[i] === '\\cup') { i++; const g = f, h = inter(); f = z => g(z) || h(z); } return f; };
  const inter = () => { let f = atom(); while (t[i] === '\\cap') { i++; const g = f, h = atom(); f = z => g(z) && h(z); } return f; };
  const atom = () => { let f = base(); while (t[i] === "'") { i++; const g = f; f = z => !g(z); } return f; };
  const base = () => {
    if (t[i] === '(') { const at = i; try { i++; const f = union(); if (t[i] !== ')') throw 0; i++; if (t[i] in REL) throw 0; return f; } catch { i = at; } }
    if (sets?.names.includes(t[i]) && !(t[i + 1] in REL)) { const k = t[i++]; used.add('sets'); return z => z[k]; }
    const parts = [[]], ops = []; let d = 0;
    for (; i < t.length; i++) { if ('({'.includes(t[i])) d++; if (t[i] === ')' && !d) break; if (')}'.includes(t[i])) d--; if (!d && (t[i] === '\\cap' || t[i] === '\\cup')) break; if (!d && t[i] in REL) { ops.push(t[i]); parts.push([]); } else parts[parts.length - 1].push(t[i]); }
    if (!ops.length) throw new Error(`cannot read the event ${src}`);
    const text = parts.map(p => p.join(' ')), vars = text.map(s => names.filter(n => new RegExp(n.startsWith('bar ') ? `\\\\bar \\{ ?${n.slice(4)} ?\\}` : `(?<![a-zA-Z\\\\])${n.replace('_', ' _ ')}(?![a-zA-Z])`).test(n.startsWith('bar ') ? s : s.replace(/\\bar \{ ?\w ?\}/g, ''))));
    vars.flat().forEach(v => used.add(v)); const fixed = text.map((s, k) => (vars[k].length ? null : ev(s, env)[0]));
    text.forEach((s, k) => { if (vars[k].length === 1) { const v = vars[k][0]; if (s.replace(/[\s{}]/g, '') !== key(v).replace(/[\s{}]/g, '')) sums = true; else [fixed[k - 1], fixed[k + 1]].forEach(c => { if (c != null) (cuts[v] ??= []).push(c); }); } });
    return z => { const x = text.map((s, k) => fixed[k] ?? ev(s, { ...env, ...z })[0]); return ops.every((o, k) => REL[o](x[k], x[k + 1])); };
  };
  const f = union(); if (i < t.length) throw new Error(`cannot read the event ${src}`);
  const u = [...used]; if (!u.length) throw new Error(`no event in ${src}`);
  if (u[0] === 'sets') return sets.p.reduce((s, p, k) => s + (f(Object.fromEntries([...sets.names].map((n, j) => [n, !!(k >> j & 1)]))) ? p : 0), 0);
  const disc = u.map(n => support(rv[n]));
  if (disc.every(Boolean)) { let s = 0; const go = (k, z, p) => { if (k === u.length) { if (f(z)) s += p; return; } for (const [x, q] of disc[k]) go(k + 1, { ...z, [u[k]]: x }, p * q); }; go(0, {}, 1); return s; }
  if (u.length > 1 || !rv[u[0]].nor) throw new Error(`cannot work out ${src}`);
  const n = u[0], [m, sd] = rv[n].nor; let c = cuts[n] || [];
  if (sums) { const g = 1500, at = k => m + sd * (-9 + 18 * k / g), on = k => f({ [n]: k }); c = []; for (let k = 0; k < g; k++) { let [lo, hi] = [at(k), at(k + 1)]; const w = on(lo); if (w !== on(hi)) { for (let j = 0; j < 40; j++) { const y = (lo + hi) / 2; if (on(y) === w) lo = y; else hi = y; } c.push(lo); } } }
  const e = [m - 40 * sd, ...c.filter(v => Number.isFinite(v)).sort((x, y) => x - y), m + 40 * sd]; let s = 0;
  for (let k = 0; k + 1 < e.length; k++) if (e[k + 1] > e[k] && f({ [n]: (e[k] + e[k + 1]) / 2 })) s += Phi((e[k + 1] - m) / sd) - Phi((e[k] - m) / sd);
  return s;
}
