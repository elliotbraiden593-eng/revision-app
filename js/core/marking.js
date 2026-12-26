// Marks typed answers. Equivalent forms are accepted: 1/2 = 0.5, y=2x+1 = 2x-y+1=0, 3+4i = 4i+3.
import { parse, evaluate, normalise, toLatex, cx } from './expr.js';

export const sigfig = (v, n) => (v === 0 ? 0 : Number(v.toPrecision(n)));
const close = (a, b, rel = 1e-9) => Math.abs(a - b) <= rel * Math.max(1, Math.abs(b));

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
  s = s.replace(/(\d),(?=\d{3}(\D|$))/g, '$1');
  const lit = /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s.trim());
  const v = evaluate(parse(s));
  if (Math.abs(v.im) > 1e-9) throw new Error('expected a real number');
  return { v: v.re, literal: lit ? s.trim() : null };
}
function markNumber(input, a) {
  const { v, literal } = readNumber(input, a);
  if (!Number.isFinite(v)) return { ok: false };
  if (close(v, a.value)) return { ok: true };
  if (a.exact) {
    const near = Math.abs(v - a.value) < 0.006 * Math.abs(a.value);
    return { ok: false, note: near ? 'That is close, but this question wants the exact value.' : '' };
  }
  const [lo, hi] = a.sf || [2, 3];
  if (literal) {
    const [mn, mx] = sfRange(literal);
    for (let n = Math.max(lo, mn); n <= mx; n++) if (close(sigfig(a.value, Math.min(n, 15)), v)) return { ok: true };
    if (mx < lo && [lo, hi].some(n => close(sigfig(a.value, n), v))) return { ok: true, note: `Right. In the exam write it to ${lo} or ${hi} significant figures, such as ${sigfig(a.value, hi).toPrecision(hi)}.` };
    if (mx < lo && close(sigfig(a.value, mx), v)) return { ok: false, note: `Right value, but give it to at least ${lo} significant figures.` };
    if (mn > hi && Math.abs(v - a.value) < 5e-4 * Math.abs(a.value)) return { ok: true };
  } else if (Math.abs(v - a.value) < 1e-3 * Math.abs(a.value)) return { ok: true };
  if (close(v, -a.value, 1e-3)) return { ok: false, note: 'Right size, wrong sign.' };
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
  return (x, y) => cx.sub(evaluate(l, { x, y }), evaluate(r, { x, y }));
}
export function sameEquation(e1, e2) {
  const f = sideDiff(e1), g = sideDiff(e2); let k = null;
  for (const [x, y] of PTS) {
    const a = f(x, y), b = g(x, y);
    if (cx.abs(b) < 1e-9 || cx.abs(a) < 1e-12) return cx.abs(b) < 1e-9 && cx.abs(a) < 1e-9 ? k !== null : false;
    const q = cx.div(a, b);
    if (k === null) k = q; else if (cx.abs(cx.sub(q, k)) > 1e-7 * Math.max(1, cx.abs(k))) return false;
  }
  return true;
}
function markIneq(input, a) {
  const m = /^(.+?)(<=|>=|<|>)(.+)$/.exec(normalise(input).replace(/\s/g, ''));
  if (!m) throw new Error('type an inequality, such as x > 3');
  let [, l, op, r] = m;
  if (r === a.variable) { [l, r] = [r, l]; op = op.replace(/[<>]/, c => (c === '<' ? '>' : '<')); }
  if (l !== a.variable) return { ok: false, note: `Write it in terms of ${a.variable}.` };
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
    }
  } catch (e) { return { ok: false, error: e.message }; }
  return { ok: false, self: true };
}
/** LaTeX preview of what has been typed, so you can see how it is being read. */
export function preview(answer, input) {
  if (!input || !['number', 'complex', 'equation', 'ineq'].includes(answer.kind)) return '';
  try {
    let s = normalise(input);
    if (answer.kind === 'number') s = s.replace(UNIT, '') || s;
    return s.split(/(<=|>=|<|>|=|,)/).map(x => ({ '<=': '\\le ', '>=': '\\ge ' }[x] || (/^[<>=,]$/.test(x) ? x : toLatex(parse(x))))).join('');
  } catch { return ''; }
}
