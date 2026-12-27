// Checks the worked solutions of Maths and Further Maths.
//   node tests/steps.mjs            checks every line of the full solutions, and counts the ones that still have too few steps
//   node tests/steps.mjs --list     also lists them, by topic
// 1. In a full solution (js/core/working.js) both sides of every =, < and > are worked out from the true values in `env`, for many seeds.
//    Integrals without limits and derivatives are worked out numerically. A line that cannot be read is an error, not a pass.
// 2. A solution has too few steps if it has fewer lines than marks. In a full solution this is checked for each part.
import { CATALOGUE, BY_ID, build } from '../js/core/registry.js';
import { ev } from './latex.mjs';

const SEEDS = 60, only = process.argv.find((a, i) => i > 1 && a[0] !== '-') || '', bad = [], few = [];
let full = 0, checked = 0;
const REL = /^(\\(?:le|ge|ne|lt|gt|approx|equiv)(?![a-zA-Z])|[=<>])/;
const val = z => { if (Math.abs(z[1]) > 1e-9) throw new Error('not real'); return z[0]; };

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
const tidy = s => s.replace(/\\dfrac|\\tfrac/g, '\\frac').replace(/\\displaystyle|\\limits/g, '').replace(/\\mathrm\{P\}/g, 'P').replace(/\\Big(?=[[\]])/g, '').trim();
const deriv = (f, x, h = 1e-4) => (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / 12 / h;
const simpson = (f, a, b, n = 60) => { let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + (b - a) * i / n) * (i % 2 ? 4 : 2); return s * (b - a) / n / 3; };

/** The value of one side. env(x) gives the true values at x. Functions of x in it are used for derivatives and integrals. */
function value(src, env, x, x0) {
  const at = t => Object.fromEntries(Object.entries({ a: 1.3, b: .7, ...env(t) }).map(([k, v]) => [k, typeof v === 'function' && k !== 'P' ? v(t) : v]));
  const raw = env(x), extra = {}; let n = 0, s = src;
  const put = v => { const k = `qq${'abcdefghij'[n++]}`; extra[k] = v; return `{\\${k}}`; };
  // An integral without limits goes from x0 to x, so that the constant drops out.
  for (let m; (m = /\\int(?!\s*_)/.exec(s));) {
    let d = 0, i = m.index + 4;
    for (; i < s.length; i++) { if ('{('.includes(s[i])) d++; if ('})'.includes(s[i])) d--; if (!d && s[i] === 'd' && /[a-z]/.test(s[i + 1] || '') && s[i - 1] !== '\\') break; }
    if (i >= s.length) throw new Error('no dx');
    const body = s.slice(m.index + 4, i), v = s[i + 1], g = t => (v === 'x' ? t : env(t)[v](t));
    s = s.slice(0, m.index) + put(simpson(t => value(body, env, t, x0) * (v === 'x' ? 1 : deriv(g, t)), x0, x)) + s.slice(i + 2);
  }
  s = s.replace(/\\frac\{d([a-z])\}\{dx\}/g, (_, v) => put(typeof raw[v] === 'function' ? deriv(raw[v], x) : NaN));
  // [F(x)] with two limits
  const m = /^([^[]*)\[(.*)\]_\{(.*)\}\^\{(.*)\}$/.exec(s);
  if (m) { const [p, q] = [m[3], m[4]].map(z => val(ev(z, at(x)))); s = m[1] + put(value(m[2], env, q, x0) - value(m[2], env, p, x0)); }
  if (Object.values(extra).some(v => !Number.isFinite(v))) throw new Error('a derivative or an integral has no value');
  return val(ev(s, { ...at(x), ...extra }));
}
/** A value, and how far it can be off because decimals in the line are rounded. */
const slack = (src, f) => {
  const v = f(src); let e = 0;
  for (const m of src.matchAll(/\d+\.\d+/g)) {
    if (m[0].replace('.', '').replace(/^0+/, '').length < 3) continue;
    const p = 10 ** -m[0].split('.')[1].length;
    e += Math.abs(f(src.slice(0, m.index) + (+m[0] + p * .501).toFixed(9) + src.slice(m.index + m[0].length)) - v);
  }
  return [v, e];
};
const HOLDS = { '=': (a, b, t) => Math.abs(a - b) <= t, '\\equiv': (a, b, t) => Math.abs(a - b) <= t, '\\approx': (a, b, t) => Math.abs(a - b) <= 3 * t, '<': (a, b) => a < b, '\\lt': (a, b) => a < b, '>': (a, b) => a > b, '\\gt': (a, b) => a > b, '\\le': (a, b, t) => a <= b + t, '\\ge': (a, b, t) => a >= b - t, '\\ne': (a, b, t) => Math.abs(a - b) > t };

/** Checks A = B = C. A line that starts with "=" carries on from the line before. */
function chain(s, q, part, prev) {
  const [p, ops] = sides(tidy(s)); let on = false;
  if (!ops.length) return prev;
  if (p[0] === '') { if (!prev) throw new Error('starts with = but nothing is before it'); p[0] = prev.last; on = prev.diff; }
  const diff = on || p.some(x => /\\int(?!\s*_)/.test(x)), at = q.at || [1], env = x => q.env(x, part), x0 = at[0] * .8;
  for (const x of at) {
    const r = p.map(t => slack(t, z => value(z, env, x, x0) - (diff ? value(z, env, x0, x0) : 0)));
    ops.forEach((o, i) => { const [a, e] = r[i], [b, g] = r[i + 1]; if (!HOLDS[o](a, b, e + g + 2e-6 * Math.max(1, Math.abs(a)))) throw new Error(`${p[i]} is ${a}, but ${p[i + 1]} is ${b}`); });
  }
  checked++; return { last: p[p.length - 1], diff };
}
// “Let y = 0” is a choice, not a fact, so it does not have to be true for the values in env.
const SET = /^\\?[a-zA-Z]+(_\w|_\{\w+\})?\s*=\s*[^=]+$/, WHEN = /\b([Ll]et|[Ww]hen|[Ff]or|[Aa]t|[Pp]ut|[Ii]f|with|[Uu]ses?|limit,|assume that)\s*$/i;
function read(text, q, part, prev) {
  const b = text.split('$'); let cond = false;
  for (let i = 1; i < b.length; i += 2) {
    const s = b[i], before = b[i - 1];
    cond = SET.test(s.trim()) && (WHEN.test(before) || (cond && /^(,| and)\s*$/.test(before)));
    // Hypotheses and distributions: H0 and H1 are tested with mu and mu1, and N(a, b) with dist: [a, b].
    const H = /^\\mathrm\{H\}_([01]):\s*(.*)$/.exec(s), dist = /\\sim\s*\\mathrm\{N\}\\left\((.*),(.*)\\right\)$/.exec(s);
    if (H) { const e = q.env(1, part); chain(H[2], { ...q, at: [1], env: () => ({ ...e, mu: +H[1] ? e.mu1 : e.mu }) }, part, null); continue; }
    if (dist) { const e = q.env(1, part).dist; chain(`${dist[1]} = ${e[0]}`, q, part, null); chain(`${dist[2]} = ${e[1].toFixed(9)}`, q, part, null); continue; }
    if (/\\sim|^\\mathrm\{H\}_[01]$/.test(s)) { if (/\\sim/.test(s)) throw new Error(`cannot check $${s}$`); continue; }
    try { prev = chain(s, q, part, prev); } catch (e) { if (!cond) throw new Error(`$${s}$: ${e.message}`); }
  }
  return prev;
}

for (const c of CATALOGUE) {
  const name = `${c.typeId}/${c.variantId}`; if (c.subject === 'cs' || c.theory || !name.startsWith(only)) continue;
  const first = build(c.typeId, c.variantId, c.contextId, 1); if (!first) continue;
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
