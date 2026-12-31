// Checks the worked solutions of Maths and Further Maths.
//   node tests/steps.mjs            checks every line of the full solutions, and counts the ones that still have too few steps
//   node tests/steps.mjs --list     also lists them, by topic
//   node tests/steps.mjs cp-ind     only the kinds of question that start like this
// Without a name it runs in four parts at the same time.
// 1. In a full solution (js/core/working.js) both sides of every =, < and > are worked out from the true values in `env`, for many seeds.
//    Integrals without limits and derivatives are worked out numerically. A line that cannot be read is an error, not a pass.
// 2. A solution has too few steps if it has fewer lines than marks. In a full solution this is checked for each part.
import { CATALOGUE, BY_ID, build } from '../js/core/registry.js';
import { ev } from './latex.mjs';
import { prob, support } from './prob.mjs';
import { matrix, entry } from './matrix.mjs';
import { spawn } from 'node:child_process';

const SEEDS = 60, SHARDS = 4, only = process.argv.find((a, i) => i > 1 && a[0] !== '-') || '', shard = process.argv.find(a => a.startsWith('--shard='))?.slice(8), bad = [], few = [];
let full = 0, checked = 0;
const REL = /^(\\(?:le|ge|ne|lt|gt|approx|equiv)(?![a-zA-Z])|[=<>])/;
// A line with complex numbers is checked two times: first the real parts (PART 0), then the imaginary parts (PART 1).
let PART = null;
const val = z => { if (PART !== null) return z[PART]; if (Math.abs(z[1]) > 1e-9) throw new Error('not real'); return z[0]; };

/** Cuts a formula at every = < > that is not inside brackets. */
const sides = s => {
  const o = [''], ops = []; let d = 0;
  for (let i = 0; i < s.length; i++) {
    if ('{(['.includes(s[i])) d++;
    if ('})]'.includes(s[i])) d--;
    const m = d <= 0 && REL.exec(s.slice(i));
    if (m) { ops.push(m[0]); o.push(''); i += m[0].length - 1; } else o[o.length - 1] += s[i];
  }
  return [o.map(x => x.trim()), ops];
};
const tidy = s => (/\\times 100(?!\d)/.test(s) ? s.replace(/\\%/g, '') : s).replace(/\\dfrac|\\tfrac/g, '\\frac').replace(/\\frac(\d)(\d)/g, '\\frac{$1}{$2}').replace(/\\dbinom/g, '\\binom').replace(/\\displaystyle|\\limits/g, '').replace(/\\([gln]e)q(?![a-z])/g, '\\$1').replace(/\\mathrm\{P\}/g, 'P').replace(/(\d)\\%/g, '$1 \\cdot 0.01').replace(/(?<!\\)\\(?=\s)/g, '').replace(/\\[bB]ig(?=[[\]()])/g, '').replace(/(\\(?:sin|cos|tan))\(([^()]*)\)(?:°|\^\\circ)/g, '$1(($2)^\\circ)').replace(/°/g, '^\\circ ').trim();
const deriv = (f, x, h = 1e-4) => (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / 12 / h;
const simpson = (f, a, b, n = 60) => { let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + (b - a) * i / n) * (i % 2 ? 4 : 2); return s * (b - a) / n / 3; };

/** The value of one side. env(x) gives the true values at x. Functions of x in it are used for derivatives and integrals. */
function value(src, env, x, x0) {
  if (!env.P$) { const e0 = env; env = t => { const e = e0(t); return e.P || e.fP || !(e.ev || e.rv || /P\s*\(/.test(src)) ? e : { ...e, P: z => prob(z, e) }; }; env.P$ = true; }
  // Functions in env are functions of x. The ones in fn are used with a bracket: F(60) needs fn: { F }.
  // fP is for a quantity with the name P that changes, such as a population. P itself is kept for probabilities.
  const at = t => ({ ...Object.fromEntries(Object.entries({ a: 1.3, b: .7, ...env(t) }).map(([k, v]) => [k, typeof v === 'function' && k !== 'P' ? v(t) : v])), ...(env(t).fP ? { P: env(t).fP(t) } : {}), ...env(t).fn });
  const raw = env(x), extra = {}; if (raw.fP) raw.P = raw.fP; let n = 0, s = src;
  const put = v => { const k = `qq${'abcdefghij'[n++]}`; extra[k] = v; return `{\\${k}}`; };
  // Determinants: \det\mathbf{A} from env.mat, or \begin{vmatrix} ... \end{vmatrix}.
  s = s.replace(/\\det\s*(\\mathbf\{\w+\}|\\begin\{pmatrix\}[\s\S]*?\\end\{pmatrix\}|\((?:[^()]|\([^()]*\))*\))|\\begin\{vmatrix\}([\s\S]*?)\\end\{vmatrix\}/g, (_, M, body) => put(matrix(M ? `\\det(${M})` : `\\det(\\begin{pmatrix}${body}\\end{pmatrix})`, raw.mat || {}, z => evz(z, env, x, x0)).s[0]));
  // An integral without limits goes from x0 to x, so that the constant drops out.
  for (let m; (m = /\\int(?!\s*_)/.exec(s));) {
    let d = 0, i = m.index + 4;
    for (; i < s.length; i++) { if ('{('.includes(s[i])) d++; if ('})'.includes(s[i])) d--; if (!d && s[i] === 'd' && /[a-zA-Z\\]/.test(s[i + 1] || '') && s[i - 1] !== '\\') break; }
    if (i >= s.length) throw new Error('no dx');
    const body = s.slice(m.index + 4, i), nm = /^\\?([a-zA-Z]+)/.exec(s[i + 1] === '\\' ? s.slice(i + 1) : s[i + 1]), v = nm[1], own = v === 'x' && typeof raw.x !== 'function', g = t => (env(t)[v] ?? env(t)[`f${v}`])(t);
    s = s.slice(0, m.index) + put(simpson(t => value(body, env, t, x0) * (own ? 1 : deriv(g, t)), x0, x)) + s.slice(i + 1 + nm[0].length);
  }
  // dv/dx, or dv/dt if env gives t as a function: t: t => t. A vector is written as \text{vecr} here.
  s = s.replace(/\\frac\{d(?:(?:\\(?=theta|phi))?([a-zA-Z]|theta|phi)|\\text\{(\w+)\})\}\{d\\?([a-zA-Z]+)\}/g, (_, v, w, u) => { const f = raw[v || w]; return put(w && f === 0 ? 0 : typeof f === 'function' && (u === 'x' || typeof raw[u] === 'function') ? deriv(f, x) / (u === 'x' ? 1 : deriv(raw[u], x)) : NaN); });
  // d2y/dx2 and d3y/dx3: env has the functions d2y and d3y.
  // Any other letters: the function in env is differentiated twice.
  s = s.replace(/\\frac\{d\^(\d)([a-zA-Z])\}\{d([a-z])\^\1\}/g, (_, n, v, u) => { if (raw[`d${n}${v}`]) return put(raw[`d${n}${v}`](x)); let f = raw[v]; if (typeof f !== 'function' || (u !== 'x' && typeof raw[u] !== 'function')) return put(NaN); for (let k = 0; k < +n; k++) { const g = f; f = z => deriv(g, z, 2e-3) / (u === 'x' ? 1 : deriv(raw[u], z)); } return put(f(x)); });
  // d/dx of what is in the bracket.
  for (let m; (m = /\\frac\{d\}\{d\\?([a-z]+)\}\s*(?:\\left)?\(/.exec(s));) {
    let d = 1, i = m.index + m[0].length; const j = i; for (; d && i < s.length; i++) d += s[i] === '(' ? 1 : s[i] === ')' ? -1 : 0;
    const body = s.slice(j, i - 1).replace(/\\right$/, ''), u = m[1]; s = s.slice(0, m.index) + put(deriv(z => value(body, env, z, x0), x) / (u === 'x' ? 1 : deriv(raw[u], x))) + s.slice(i);
  }
  // Sums of data and expected values: env has sumx, sumx2 (squares), sumfx, sumf, EX, EX2, VarX. From a table of probabilities they are worked out.
  s = s.replace(/\\sum\s*([a-z]{1,2})(\^2|\^\{2\})?(?![_a-z])/g, (_, v, sq) => put(raw[`sum${v}${sq ? 2 : ''}`]));
  s = s.replace(/\\mathrm\{(E|Var)\}\(([^()]*)\)/g, (_, k, a) => { const n = k + a.replace(/[^A-Za-z0-9]/g, ''); if (n in raw) return put(raw[n]); const v = Object.keys(raw.rv || {}).find(z => new RegExp(`${z}(?![a-z])`).test(a)), t = v && support(raw.rv[v]); if (!t) throw new Error(`no value for ${n}`); const f = x1 => val(ev(a, { ...raw, [v]: x1 })), m = t.reduce((z, [y, p]) => z + p * f(y), 0); return put(k === 'E' ? m : t.reduce((z, [y, p]) => z + p * (f(y) - m) ** 2, 0)); });
  // [F(x)] with two limits
  const m = /^([^[]*)\[(.*)\]_\{(.*)\}\^\{(.*)\}$/.exec(s) || /^([^[]*)\[([^\]]*)\]_\{([^{}]*)\}\^\{([^{}]*)\}(.*)$/.exec(s);
  if (m) { const [p, q] = [m[3], m[4]].map(z => val(ev(z, at(x)))); s = m[1] + put(value(m[2], env, q, x0) - value(m[2], env, p, x0)) + (m[5] || ''); }
  if (Object.values(extra).some(v => !Number.isFinite(v))) throw new Error('a derivative or an integral has no value');
  return val(ev(s, { ...at(x), ...extra }));
}
/** One entry or factor in a formula with matrices, as a complex number. */
function evz(z, env, x, x0) { const keep = PART; try { return [0, 1].map(p => { PART = p; return value(z, env, x, x0); }); } finally { PART = keep; } }
/** A value, and how far it can be off because decimals in the line are rounded. */
const slack = (src, f) => {
  const v = f(src); let e = 0;
  for (const m of src.matchAll(/\d+\.\d+/g)) {
    if (m[0].replace('.', '').replace(/^0+/, '').length < 3 && !src.slice(m.index + m[0].length).startsWith('^\\circ')) continue; // angles are given to 1 decimal place
    const p = 10 ** -m[0].split('.')[1].length;
    e += Math.abs(f(src.slice(0, m.index) + (+m[0] + p * .501).toFixed(9) + src.slice(m.index + m[0].length)) - v);
  }
  return [v, e];
};
const HOLDS = { '=': (a, b, t) => Math.abs(a - b) <= t, '\\equiv': (a, b, t) => Math.abs(a - b) <= t, '\\approx': (a, b, t) => Math.abs(a - b) <= 3 * t || (Number.isInteger(b) && Math.abs(a - b) <= .5 + t), '<': (a, b) => a < b, '\\lt': (a, b) => a < b, '>': (a, b) => a > b, '\\gt': (a, b) => a > b, '\\le': (a, b, t) => a <= b + t, '\\ge': (a, b, t) => a >= b - t, '\\ne': (a, b, t) => Math.abs(a - b) > t };

// Vectors: env.vec gives them as lists, { a: [1, 2], AB: [3, 0, 1], r_1: [...] }. A line with vectors is checked one part at a time. |a| is worked out first.
const COL = /\\begin\{pmatrix\}([^&]*?)\\end\{pmatrix\}/g;
const isVec = (s, V) => s.search(COL) >= 0 || [...s.matchAll(/\\(?:mathbf|overrightarrow)\{(\w+)\}(?:_\{?(\w+)\}?)?/g)].some(m => 'ijk'.includes(m[1]) || (m[2] ? `${m[1]}_${m[2]}` : m[1]) in V);
const axis = (s, n) => s.replace(COL, (_, b) => `(${b.split('\\\\')[n]?.trim() || 0})`).replace(/\\(?:mathbf|overrightarrow)\{(\w+)\}/g, '\\text{vec$1}');
const axisEnv = (E, n) => ({ ...E, ...Object.fromEntries(Object.entries(E.vec || {}).map(([k, v]) => [`vec${k}`, v[n] ?? 0])), veci: +(n === 0), vecj: +(n === 1), veck: +(n === 2) });
const sizes = (s, E, x) => s.replace(/\|([^|]+)\|/g, (m, X) => (isVec(X, E.vec || {}) ? `(${Math.hypot(...[0, 1, 2].map(n => value(tidy(axis(X, n)), () => axisEnv(E, n), x, x))).toFixed(9)})` : m));
// A scalar product of two vectors: \mathbf{a}.\mathbf{b}, \overrightarrow{AB}.\overrightarrow{AC}, or with a column.
const ONE = '(\\\\mathbf\\{\\w+\\}(?:_\\w)?|\\\\overrightarrow\\{\\w+\\}|\\\\begin\\{pmatrix\\}[^&]*?\\\\end\\{pmatrix\\})', DOT = new RegExp(`${ONE}\\s*\\.\\s*${ONE}`, 'g');
const dots = (s, E, x) => s.replace(DOT, (_, X, Y) => { const v = (Z, n) => value(tidy(axis(Z, n)), () => axisEnv(E, n), x, x); return `(${[0, 1, 2].reduce((t, n) => t + v(X, n) * v(Y, n), 0).toFixed(9)})`; });
// The standard formulas are quoted as they are. What is put into them is checked.
const LAWS = new Set(['F=ma', '\\mathbf{F}=m\\mathbf{a}', 'v=u+at', 'v^2=u^2+2as', 's=ut+\\frac{1}{2}at^2', 's=vt-\\frac{1}{2}at^2', 's=\\frac{1}{2}(u+v)t']);

/** Checks A = B = C. A line that starts with "=" carries on from the line before. */
function chain(...a) {
  if (PART !== null) return chain1(...a);
  try { return chain1(...a); } catch (e) { if (e.message !== 'not real') throw e; }
  try { PART = 0; chain1(...a); PART = 1; return chain1(...a); } finally { PART = null; }
}
function chain1(s, q, part, prev, sf3) {
  // Plus or minus: one of the two signs must give a true line.
  if (s.includes('\\pm')) { try { return chain(s.replace(/\\pm/g, '+'), q, part, prev, sf3); } catch { return chain(s.replace(/\\pm/g, '-'), q, part, prev, sf3); } }
  if (LAWS.has(tidy(s).replace(/\s/g, ''))) return prev;
  const E0 = q.env((q.at || [1])[0], part), isM = E0.mat && (/\\begin\{pmatrix\}/.test(s) || /\\mathbf\{/.test(s.replace(/\\det\s*\\mathbf/g, '')) || (/^\s*=/.test(s) && prev?.mat)); if (!isM && isVec(s, E0.vec || {})) {
    s = dots(s, E0, (q.at || [1])[0]); s = sizes(s, E0, (q.at || [1])[0]); if (isVec(s, E0.vec || {})) { let r; const before = prev?.vec; for (const n of [0, 1, 2]) r = chain(axis(before && /^\s*=/.test(s) ? before + s : s, n), { ...q, env: (x, i) => axisEnv(q.env(x, i), n) }, part, null, sf3); return { ...r, vec: sides(s)[0].pop() }; }
  }
  const [p, ops] = sides(tidy(s)); let on = false;
  if (!ops.length) return { last: p[0], diff: /\\int(?!\s*_)/.test(p[0]) };
  if (p[0] === '') { if (!prev) throw new Error('starts with = but nothing is before it'); p[0] = prev.last; on = prev.diff; }
  const diff = on || p.some(x => /\\int(?!\s*_)/.test(x)), at = q.at || [1], env = x => q.env(x, part), x0 = at[0] * .8;
  // Matrices: env.mat gives them as rows, { A: [[1, 2], [3, 4]] }. Every entry is compared.
  if (isM) {
    for (const x of at) {
      const one = z => matrix(z, { ...env(x).mat, ...Object.fromEntries(Object.entries(env(x).vec || {}).map(([k, v]) => [k, v.map(c => [c])])) }, y => evz(y, env, x, x0)), M = p.map(one), big = M.find(m => m.rows) || { rows: [[0]] };
      big.rows.forEach((row, i) => row.forEach((_, j) => { for (const c of [0, 1]) { const r = p.map(t => slack(t, z => entry(one(z), i, j, big)[c])); ops.forEach((o, k) => { const [a, e] = r[k], [b, g] = r[k + 1]; if (!'=\\equiv\\approx\\ne'.includes(o)) throw new Error(`cannot compare matrices with ${o}`); if (o !== '\\ne' && !HOLDS[o](a, b, e + g + 2e-6 * Math.max(1, Math.abs(a)))) throw new Error(`${p[k]} has ${a} in row ${i + 1}, column ${j + 1}, but ${p[k + 1]} has ${b}`); }); } }));
    }
    checked++; return { last: p[p.length - 1], diff: false, mat: true };
  }
  for (const x of at) {
    const r = p.map(t => slack(t, z => value(z, env, x, x0) - (diff ? value(z, env, x0, x0) : 0)));
    const dg = /\^\\circ\s*$/.test(p[p.length - 1]) ? Math.PI / 180 : 1; if (sf3 && r[r.length - 1][0]) r[r.length - 1][1] += dg * .501 * 10 ** (Math.floor(Math.log10(Math.abs(r[r.length - 1][0]) / dg + 1e-12)) + 1 - sf3); // “(3 s.f.)” or “(2 s.f.)” is written after it
    ops.forEach((o, i) => { const [a, e] = r[i], [b, g] = r[i + 1]; if (!HOLDS[o](a, b, e + g + 2e-6 * Math.max(1, Math.abs(a)))) throw new Error(`${p[i]} is ${a}, but ${p[i + 1]} is ${b}`); });
  }
  checked++; return { last: p[p.length - 1], diff };
}
/** env.roots: values of t (or x) that a question asks for. A line such as 2t - 6 = 0 only has to be true for one of them. */
function atRoots(s, q, part, prev, sf3) {
  try { return chain(s, q, part, prev, sf3); } catch (e) { for (const at of q.env((q.at || [1])[0], part).roots || []) try { return chain(s, { ...q, at: [at] }, part, prev, sf3); } catch { /* try the next one */ } throw e; }
}
// “Let y = 0” is a choice (and “from r = 1” is a range), not a fact, so it does not have to be true for the values in env.
const SET = /^\d*\\?[a-zA-Z]+(_\w|_\{\w+\})?\s*=\s*[^=]+$/, WHEN = /\b([Ll]et|[Ww]hen|[Ff]or|[Aa]t|[Pp]ut|[Ii]f|with|[Uu]ses?|limit,|assume that|reflection in the (line|plane))\s*$/i;
function read(text, q, part, prev) {
  const b = text.replace(/\$\^\{?-?\d\}?\$/g, '').replace(/\\\\\[\dpt\]/g, '\\\\').split('$'); let cond = false; // without the powers of units, as in m s$^{-1}$
  for (let i = 1; i < b.length; i += 2) {
    const s = b[i], before = b[i - 1];
    cond = SET.test(s.trim()) && (WHEN.test(before) || (/^r\s*=/.test(s) && /\b(from|to)\s*$/.test(before)) || (cond && /^(,| and)\s*$/.test(before)));
    // The sign alone, as in: a constraint with \ge. There is nothing to work out.
    if (/^\\[gl]eq?$/.test(s.trim())) continue;
    // Marks that name a function without its angle, as in: uses \sin^2 + \cos^2 = 1, or solves \cos = -\frac12.
    if (/^\\sin\^2 \+ \\cos\^2 = 1$|^\\(sin|cos|tan) = [^=]+$/.test(s.trim())) continue;
    // Two or three letters with one sign, as in: x, y \ge 0. Each letter is tested.
    const LET = /^((?:[a-z], )+[a-z])\s*(\\[gl]eq?\s*-?\d+)$/.exec(s.trim()); if (LET && LET[1].split(', ').every(k => k in q.env(1, part))) { for (const k of LET[1].split(', ')) chain(`${k} ${LET[2]}`, q, part, null); continue; }
    // All the solutions in one list, as in: x = -3, 1, 4. Each one has to be one of env.roots.
    const ALL = /^(\d*\\?[a-z]+) = (.+)$/.exec(s.trim()), many = ALL && !/[(<>=]|\\,/.test(ALL[2]) ? ALL[2].split(/,\s*/) : [];
    if (many.length > 1 && (q.env((q.at || [1])[0], part).roots || []).length) { try { for (const v of many) atRoots(`${ALL[1]} = ${v}`, q, part, null); } catch (e) { throw new Error(`$${s}$: ${e.message}`); } continue; }
    // Hypotheses and distributions: H0 and H1 are tested with mu and mu1, and N(a, b) with dist: [a, b].
    const H = /^(?:\\mathrm\{H\}|H)_([01]):\s*(.*)$/.exec(s), dist = /\\sim\s*\\mathrm\{N\}(?:\\left)?\((.*),(.*?)(?:\\right)?\)$/.exec(s), bin = /^(.*?)\\sim\s*\\mathrm\{B\}(?:\\left)?\((.*),(.*?)(?:\\right)?\)$/.exec(s);
    if (H) { const e = q.env(1, part); chain(H[2], { ...q, at: [1], env: () => Object.fromEntries(Object.entries(e).map(([k, v]) => [k, +H[1] && `${k}1` in e ? e[`${k}1`] : v])) }, part, null); continue; }
    if (bin) { const e = q.env(1, part).rv[bin[1].trim()].bin; chain(`${bin[2]} = ${e[0]}`, q, part, null); chain(`${bin[3]} = ${e[1]}`, q, part, null); continue; }
    if (dist) { const E = q.env(1, part), n = s.split('\\sim')[0].trim(), v = E.rv?.[n.replace(/\\bar\{?\s*(\w)\}?/, 'bar $1')]?.nor, e = v ? [v[0], v[1] ** 2] : n === 'Z' ? [0, 1] : E.dist; chain(`${dist[1]} = ${e[0]}`, q, part, null); chain(`${dist[2]} = ${e[1].toFixed(9)}`, q, part, null); continue; }
    if (/\\sim|^\\mathrm\{H\}_[01]$/.test(s)) { if (/\\sim/.test(s)) throw new Error(`cannot check $${s}$`); continue; }
    // A value that is called rounded must not have more figures than that. Wrong: 7.625 (3 s.f.).
    const RD = /(?:^|[^\d.])(\d+(?:\.\d+)?)(?:°|\^\\circ|\\%)?$/.exec(s.trim())?.[1], said = Number(/^[^$.]{0,12}\(([2-4]) s\.f\.\)/.exec(b[i + 1] || '')?.[1]);
    if (RD && said && RD.replace('.', '').replace(/^0+/, '').length > said && (RD.includes('.') || RD.replace(/0+$/, '').length > said)) throw new Error(`$${s}$ has more than ${said} significant figures`);
    // An event such as X > 3 is not a statement about a number. It only has to be readable.
    const rounded = z => /^-?[\d.]+(\^\\circ)?$/.test(sides(tidy(z))[0].pop()) && Number(/^[^$]{0,12}\(([234]) s\.f\.\)/.exec(b[i + 1] || '')?.[1]);
    const E = q.env(1, part), rv = Object.keys(E.rv || {}).find(k => new RegExp(`(^|[^a-zA-Z{])${k.startsWith('bar ') ? `\\\\bar\\{${k.slice(4)}\\}` : k}(?![a-zA-Z(_])`).test(s));
    if (rv && !(rv in E) && !/\(|\\mathrm/.test(s) && sides(tidy(s))[1].length) { prob(s, E); continue; }
    // The name of a class in a table, such as 10 <= x < 20.
    const K = /^(-?[\d.]+)\s*\\leq?\s*([a-z])\s*<\s*(-?[\d.]+)$/.exec(s.trim()); if (K && !(K[2] in E)) { if (!(+K[1] < +K[3])) throw new Error(`$${s}$ is not a class`); continue; }
    // Words and then "=", as in P(both red) = ... The words name the value, so there is nothing before the "=" to compare with.
    if (s.trim()[0] === '=' && (i === 1 ? /[a-zA-Z]/.test(before) : /^(M1 |A1 |B1 )?P\(.*\) $/.test(b.slice(0, i).join('$')))) {
      let t = s.trim().slice(1); const E1 = q.env(1, part); if (!E1.mat && isVec(t, E1.vec || {})) t = sizes(dots(t, E1, 1), E1, 1); try { value(sides(tidy(t))[0][0], x => q.env(x, part), (q.at || [1])[0], 0); prev = chain(t, q, part, null, rounded(s)); } catch (e) { throw new Error(`$${s}$: ${e.message}`); }
      continue;
    }
    try { prev = atRoots(s, q, part, prev, rounded(s)); } catch (e) { if (!cond) throw new Error(`$${s}$: ${e.message}`); }
  }
  return prev;
}

const parts = only || shard ? null : await Promise.all(Array.from({ length: SHARDS }, (_, i) => new Promise((ok, no) => { const p = spawn(process.execPath, [new URL(import.meta.url).pathname, `--shard=${i}`]); let o = '', e = ''; p.stdout.on('data', d => { o += d; }); p.stderr.on('data', d => { e += d; }); p.on('close', () => { try { ok(JSON.parse(o)); } catch { no(new Error(`part ${i} stopped: ${e}`)); } }); })));
if (parts) for (const p of parts) { full += p.full; checked += p.checked; bad.push(...p.bad); few.push(...p.few); }
for (const [k, c] of parts ? [] : CATALOGUE.entries()) {
  if (shard && k % SHARDS !== +shard) continue;
  const name = `${c.typeId}/${c.variantId}`; if (c.subject === 'cs' || !name.startsWith(only)) continue;
  const first = build(c.typeId, c.variantId, c.contextId, 1); if (!first || (c.theory && !first.work)) continue; // written questions have model answers
  if (!first.work) {
    if (first.solution.length < first.marks && !few.some(f => f.name === name)) few.push({ name, topic: c.topic, lines: first.solution.length, marks: first.marks, title: BY_ID[c.typeId].title });
    continue;
  }
  full++;
  for (let seed = 1; seed <= SEEDS; seed++) {
    const q = build(c.typeId, c.variantId, c.contextId, seed), say = m => bad.push(`${name} ${c.contextId} seed ${seed}: ${m}`);
    if (!q.env) { say('no env, so the steps cannot be checked'); break; }
    try {
      let prev = null; for (const x of q.work.steps) { prev = read(x.text, q, x.part, prev); if (x.why) read(x.why, q, x.part, null); }
      for (const m of q.markScheme) { read(m.text, q, m.part, null); if (m.note) read(m.note, q, m.part, null); }
      for (const x of q.work.fig || []) read(x.svg.replace(/<svg[\s\S]*?<\/svg>/g, ''), q, x.part, null);
      for (const x of q.work.alt || []) read(x.text, q, x.part, null);
      read(q.work.use, q, 0, null);
    } catch (e) { say(e.message); }
    q.parts.forEach((p, i) => { const l = q.work.steps.filter(x => x.part === i).length; if (l < p.marks) say(`part ${i + 1} has ${l} steps for ${p.marks} marks`); });
    if (q.work.use.length < 40) say('no line that says which method to use and why');
  }
}
if (shard) { process.stdout.write(JSON.stringify({ full, checked, bad, few })); process.exit(0); }
few.splice(0, few.length, ...new Map(few.map(f => [f.name, f])).values());
console.log(`Full solutions: ${full} kinds of question, ${checked} lines of working checked from the true values, ${bad.length} faults`);
const groups = {}; for (const b of bad) (groups[b.split(' ')[0]] ??= []).push(b);
for (const l of Object.values(groups)) l.slice(0, 4).forEach(x => console.log('   ' + x.slice(0, 400)));
const unit = {}; for (const f of few) { const k = f.topic.split(':')[0], u = k === 'maths' ? 'mechanics' : k; (unit[u] ??= []).push(f); }
console.log(`Short solutions, still to be rewritten: ${few.length} have fewer lines than marks (${Object.entries(unit).map(([k, l]) => `${k} ${l.length}`).join(', ')})`);
if (process.argv.includes('--list')) for (const [u, l] of Object.entries(unit)) {
  console.log(`\n${u}`);
  for (const f of l.sort((a, b) => a.topic.localeCompare(b.topic, 'en', { numeric: true }))) console.log(`  ${f.topic.padEnd(14)} ${f.name.padEnd(30)} ${f.lines} lines for ${f.marks} marks  ${f.title}`);
}
process.exitCode = bad.length ? 1 : 0;
