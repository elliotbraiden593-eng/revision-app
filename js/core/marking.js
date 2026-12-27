// Marks typed answers. Equivalent forms are accepted: 1/2 = 0.5, y=2x+1 = 2x-y+1=0, 3+4i = 4i+3.
import { markBool, parseBool, btex } from './bool.js';
import { parse, evaluate, normalise, toLatex, cx } from './expr.js';

export const sigfig = (v, n) => (v === 0 ? 0 : Number(v.toPrecision(n)));
const close = (a, b, rel = 1e-9) => Math.abs(a - b) <= rel * Math.max(1, Math.abs(b));

/** Equal, whatever the size of the numbers. Answers are stored to 12 decimal places. */
const equal = (a, b) => Math.abs(a - b) <= Math.max(1e-9 * Math.abs(b), 2e-12);
// Significant figures a typed decimal could be showing: "50" could be 1 or 2.
function sfRange(raw) {
  const d = raw.replace(/^[-+]/, '').replace(/^0+(?=\d)/, '');
  const digits = d.replace('.', '').replace(/^0+/, '');
  const max = digits.length;
  const min = d.includes('.') ? max : digits.replace(/0+$/, '').length || 1;
  return [min, max];
}
const UNIT = /\s*(m\s*\/?\s*s\s*(\^?\s*-?\s*[12])?|ms\^?-?[12]?|kg|N|J|km|m|s|bits?|bytes?|°|degrees?|deg|radians?|rads?|%)\s*$/;
function readNumber(input, a) {
  let s = normalise(input).replace(/^[a-zA-Zμ]\s*=\s*/, '');
  if (a.percent) s = s.replace(/%$/, '');
  if (a.unit || a.dropUnits) s = s.replace(UNIT, '') || s;
  s = s.replace(/(\d)[, ](?=\d{3}(\D|$))/g, '$1').replace(/(\d)\s*[xX]\s*(?=\d)/g, '$1*').trim();
  const lit = /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s), std = /^([-+]?(?:\d+\.?\d*|\.\d+))\s*(?:\*\s*10\s*\^\s*\(?\s*([-+]?\d+)\s*\)?|[eE]([-+]?\d+))$/.exec(s); // 1.23 × 10^5, or 1.23e5
  if (std && !(a.exact && std[3])) return { v: +`${std[1]}e${+(std[2] ?? std[3])}`, literal: std[1] };
  const v = evaluate(parse(s));
  if (Math.abs(v.im) > 1e-9) throw new Error('expected a real number');
  return { v: v.re, literal: lit ? s : null };
}
function markNumber(input, a) {
  const { v, literal } = readNumber(input, a);
  if (!Number.isFinite(v)) return { ok: false };
  if ([a.value, ...(a.also || [])].some(x => equal(v, x))) return { ok: true }; // also: other values that are right
  if (a.exact) {
    const near = Math.abs(v - a.value) < 0.006 * Math.abs(a.value);
    return { ok: false, note: near ? 'That is close, but this question wants the exact value.' : '' };
  }
  const [lo, hi] = a.sf || [2, 3];
  if (literal) {
    const [mn, mx] = sfRange(literal);
    for (let n = Math.max(lo, mn); n <= mx; n++) if (equal(sigfig(a.value, Math.min(n, 15)), v)) return { ok: true };
    if (mx < lo && [lo, hi].some(n => equal(sigfig(a.value, n), v))) return { ok: true, note: `Right. In the exam write it to ${lo} or ${hi} significant figures, such as ${sigfig(a.value, hi).toPrecision(hi)}.` };
    if (mx < lo && equal(sigfig(a.value, mx), v)) return { ok: false, note: `Right value, but give it to at least ${lo} significant figures.` };
    if (mn > hi && Math.abs(v - a.value) < 5e-4 * Math.abs(a.value)) return { ok: true };
  } else if (Math.abs(v - a.value) < 1e-3 * Math.abs(a.value)) return { ok: true };
  if (a.value && Math.abs(v + a.value) < 1e-3 * Math.abs(a.value)) return { ok: false, note: 'Right size, wrong sign.' };
  return { ok: false };
}
const near2 = (a, b) => cx.abs(cx.sub(a, b)) < 1e-6 * Math.max(1, cx.abs(b));
const splitList = s => normalise(s).replace(/[a-z]\s*=\s*/gi, '').split(/,|;|\band\b|\bor\b/i).map(x => x.trim()).filter(Boolean);
function markComplexSet(input, a) {
  const got = splitList(input).map(s => evaluate(parse(s))), want = a.values.map(([re, im]) => ({ re, im }));
  if (got.length !== want.length) return { ok: false, note: `This needs ${want.length} answer${want.length > 1 ? 's, separated by a comma' : ''}.` };
  const left = want.slice();
  for (const g of got) { const i = left.findIndex(w => near2(g, w)); if (i < 0) return { ok: false }; left.splice(i, 1); }
  return { ok: true };
}
const PTS = [[1.37, 2.11], [-2.53, 0.71], [3.19, -1.83], [-0.47, -2.91], [5.03, 4.41], [-4.27, 3.07], [0.83, -5.59]];
export function sideDiff(eq) {
  const s = normalise(eq).split('=');
  if (s.length !== 2) throw new Error('type an equation with one "=" sign');
  const l = parse(s[0]), r = parse(s[1]);
  return (x, y, z = 0.37 * x - 1.9 * y + 0.613) => cx.sub(evaluate(l, { x, y, z }), evaluate(r, { x, y, z }));
}
export function sameEquation(e1, e2) {
  const f = sideDiff(e1), g = sideDiff(e2); let k = null, n = 0;
  for (const [x, y] of PTS) {
    const a = f(x, y), b = g(x, y);
    if (cx.abs(b) < 1e-9 || cx.abs(a) < 1e-12) { if (cx.abs(b) < 1e-9 && cx.abs(a) < 1e-9) continue; return false; } // the point is on the curve
    const q = cx.div(a, b);
    if (k === null) k = q; else if (cx.abs(cx.sub(q, k)) > 1e-7 * Math.max(1, cx.abs(k))) return false; n++;
  }
  return n >= 4;
}
function markIneq(input, a) {
  const m = /^(.+?)(<=|>=|<|>)(.+)$/.exec(normalise(input).replace(/\s/g, ''));
  if (!m) throw new Error('type an inequality, such as x > 3');
  let [, l, op, r] = m;
  const is = x => x === a.variable || x.toLowerCase() === a.variable.toLowerCase(); if (is(r)) { [l, r] = [r, l]; op = op.replace(/[<>]/, c => (c === '<' ? '>' : '<')); }
  if (!is(l)) return { ok: false, note: `Write it in terms of ${a.variable}.` };
  if (!close(evaluate(parse(r)).re, a.value)) return { ok: false };
  if (op[0] !== a.op) return { ok: false, note: 'Check the direction of the inequality.' };
  if (op.length > 1 && !a.orEqual) return { ok: false, note: 'Should the end value be included?' };
  return { ok: true };
}
function markBits(input, a) {
  const clean = s => s.replace(/[\s_|]/g, '');
  const g = clean(input);
  if (!/^[01.]+$/.test(g)) throw new Error('use only 0s and 1s');
  if (g.replace('.', '') === a.value.replace('.', '')) return { ok: true };
  if (g.replace('.', '').length !== a.value.replace('.', '').length) return { ok: false, note: `The answer needs ${a.value.replace('.', '').length} bits.` };
  return { ok: false };
}
const SAMPLES = [0.37, 0.71, 1.13, 1.59, 2.23, 0.083, 3.07, 4.41, -0.53, -1.27, 7.3, 0.021, 0.047, -0.036, 0.152, 9.6, 13.7, -6.2, -11.4];
const tryAt = (n, env) => { try { const v = evaluate(n, env); return Number.isFinite(v.re) && Number.isFinite(v.im) ? v : null; } catch (e) { if (/letter/.test(e.message)) throw e; return null; } };
/** Same function? With plusC the two may differ by a constant, but the "+ c" must be there. */
export function sameExpr(input, a) {
  let s = normalise(input).replace(/^\s*[a-z]\s*(\(\s*[a-z]\s*\))?\s*=\s*/i, '').replace(/^\s*d[a-z]\s*\/\s*d[a-z]\s*=\s*/i, ''); const vars = a.vars || ['x'];
  let hasC = false; if (a.plusC) { const t = s.replace(/([+-])\s*[cCkK]\s*$/, ''); hasC = t !== s; s = t; }
  const g = parse(s), w = parse(a.value); let n = 0, off = null;
  for (const [i, x] of SAMPLES.entries()) {
    const env = Object.fromEntries(vars.map((v, k) => [v, k ? SAMPLES[(i * 3 + k * 4) % 8] : x])), want = tryAt(w, env); if (!want || Math.abs(want.im) > 1e-9) continue;
    const got = tryAt(g, env); if (!got) { if (x > 0) return { ok: false }; continue; }
    const d = cx.sub(got, want); if (a.plusC) { if (off === null) off = d; else if (cx.abs(cx.sub(d, off)) > 1e-7 * Math.max(1, cx.abs(want))) return { ok: false }; } else if (cx.abs(d) > 1e-7 * Math.max(1, cx.abs(want))) return { ok: false }; n++;
  }
  if (n < 3) return { ok: false }; if (a.plusC && !hasC) return { ok: false, note: 'The function is right, but add the constant, + c.' }; return { ok: true };
}
const bracketed = s => normalise(s).replace(/\bor\b|\band\b|;|\n/gi, ',').replace(/[a-zA-Z]\s*=\s*/g, '');
function markSet(input, a) {
  let s = bracketed(input).replace(/^\s*[({[]\s*(.*,.*)[)}\]]\s*$/, '$1'); const got = []; for (const x of s.split(',').map(x => x.trim()).filter(Boolean)) { const m = /^(.*?)(?:\+-|±|\+\/-)(.*)$/.exec(x); got.push(...(m ? [`${m[1] || '0'}+(${m[2]})`, `${m[1] || '0'}-(${m[2]})`] : [x])); }
  if (got.length !== a.values.length) { got.forEach(x => evaluate(parse(x))); return { ok: false, note: a.ordered ? `This needs ${a.values.length} numbers, separated by commas.` : `Check how many solutions there are. You gave ${got.length}.` }; }
  const left = a.values.slice(); for (const [k, x] of got.entries()) { const i = a.ordered ? (markNumber(x, { ...a, value: a.values[k] }).ok ? k : -1) : left.findIndex(v => v !== null && markNumber(x, { ...a, value: v }).ok); if (i < 0) return { ok: false }; left[i] = null; } return { ok: true };
}
/** Turns "x < 2 or x >= 5" or "-1 < x < 3" into a yes/no test for a number. */
export function region(src, v = 'x') {
  const parts = normalise(src).replace(/[{}]/g, '').split(/\bor\b|∪|,/i).map(s => s.split(/\band\b/i).flatMap(c => { const k = c.replace(/\s/g, '').split(/(<=|>=|<|>)/); if (k.length < 3) throw new Error('type an inequality, such as 1 < x < 4'); const out = []; for (let i = 0; i + 2 < k.length; i += 2) out.push([parse(k[i]), k[i + 1], parse(k[i + 2])]); return out; }));
  return x => parts.some(p => p.every(([l, o, r]) => { const a = evaluate(l, { [v]: x }).re, b = evaluate(r, { [v]: x }).re, d = a - b, z = Math.abs(d) < 1e-9; return o === '<' ? d < 0 && !z : o === '>' ? d > 0 && !z : o === '<=' ? d < 0 || z : d > 0 || z; }));
}
function markRegion(input, a) {
  const f = region(input, a.variable), w = region(a.value, a.variable), b = a.ends, pts = b.flatMap(e => [e, e - 1e-3, e + 1e-3, e - 40, e + 40]); for (let i = 1; i < b.length; i++) pts.push((b[i] + b[i - 1]) / 2);
  const bad = pts.filter(x => f(x) !== w(x)); if (!bad.length) return { ok: true }; return { ok: false, note: bad.every(x => b.includes(x)) ? 'Nearly. Check whether the end values are included.' : '' };
}
const tidyText = (s, a) => { s = String(s).trim().toUpperCase().replace(/[−–—]/g, '-').replace(/[‘’“”"'`]/g, a.quotes ? "'" : ''); return a.spaces ? s.replace(/[\s,]+/g, ' ') : s.replace(/[\s,;>→]+/g, '').replace(/-(?=[A-Z])/g, ''); };
/** Returns {ok, note?, error?}. error means the text could not be read, so no mark is taken. */
export function mark(answer, input) {
  if (answer.kind === 'choice') return { ok: Number(input) === answer.correct };
  if (input == null || !String(input).trim()) return { ok: false, blank: true };
  try {
    switch (answer.kind) {
      case 'number': return markNumber(input, answer);
      case 'complex': return markComplexSet(input, answer);
      case 'equation': return { ok: sameEquation(input, answer.value) };
      case 'ineq': return markIneq(input, answer);
      case 'bits': return markBits(input, answer);
      case 'bool': return markBool(input, answer);
      case 'expr': return sameExpr(input, answer);
      case 'set': case 'list': return markSet(input, { ...answer, ordered: answer.kind === 'list' });
      case 'region': return markRegion(input, answer);
      case 'text': return { ok: [answer.value, ...(answer.alts || [])].some(v => tidyText(v, answer) === tidyText(input, answer)) };
    }
  } catch (e) { return { ok: false, error: e.message }; }
  return { ok: false, self: true };
}
/** LaTeX preview of what has been typed, so you can see how it is being read. */
export function preview(answer, input) {
  if (answer.kind === 'bool') { try { return btex(parseBool(String(input).replace(/^\s*[A-Za-z]\s*=/, ''))); } catch { return ''; } }
  if (!input || !['number', 'complex', 'equation', 'ineq', 'expr', 'set', 'region'].includes(answer.kind)) return '';
  try {
    let s = normalise(input);
    if (answer.kind === 'number') s = s.replace(UNIT, '') || s;
    return s.split(/(<=|>=|<|>|=|,|\bor\b|\band\b)/).map(x => ({ '<=': '\\le ', '>=': '\\ge ' }[x] || (/^[<>=,]$/.test(x) ? x : /^(or|and)$/.test(x) ? `\\text{ ${x} }` : !x.trim() ? '' : toLatex(parse(x))))).join('');
  } catch { return ''; }
}
