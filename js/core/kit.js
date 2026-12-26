// A compact way to write question types.
//   const [t, list] = pack('maths', 'pure');
//   t('8.5', 'by-parts', 3, 'Integration by parts', r => ({ q, p: [[prompt, answer, 'M1 ...', 'A1 ...']], h: [3 hints], s: [solution], m: 'common mistake', ok: ([a]) => true }))
// ok receives the answers and must work them out, or test them, in a different way.
import { round, sf, frac, gcd } from './fmt.js';
/** Tidies maths written with templates: 1x -> x, + -3 -> - 3, x^{1} -> x. */
export const tidy = s => s.replace(/\$([^$]+)\$/g, (_, m) => `$${tidyMath(m)}$`);
export const tidyMath = m => m.replace(/(?<![\d._^{a-zA-Z\\])1(?=[a-zA-Z](?![a-zA-Z])|\\(?:sin|cos|tan|ln|sqrt|pi|theta|lambda|mu|alpha|mathbf|sinh|cosh|sec|cot|left))/g, '').replace(/\^\{1\}|\^1(?![\d}])/g, '').replace(/\+\s*-\s*/g, '- ').replace(/-\s*-\s*/g, '+ ').replace(/([=(,{&]\s*)\+\s*/g, '$1');
const split = ms => { const m = /^([MABE]\d?)\s+(.*)$/s.exec(ms); return m ? [m[1].length === 1 ? m[1] + '1' : m[1], m[2]] : ['1 mark', ms]; };
const plain = a => (a.kind === 'choice' ? a.options[a.correct] : a.kind === 'self' ? null : a.values ?? a.value);
function conv(o) {
  if (!o) return null; const d = tidy;
  return { params: {}, stem: d(o.q), diagram: o.d, solutionDiagram: o.sd, hints: o.h.map(d), solution: o.s.map(d), mistake: d(o.m), calc: o.calc, code: o.code,
    parts: o.p.map(([prompt, answer, ...ms]) => ({ prompt: d(prompt), marks: ms.length, answer: answer.kind === 'choice' ? { ...answer, options: answer.options.map(d) } : answer.model ? { ...answer, model: d(answer.model) } : answer })),
    markScheme: o.p.flatMap(([, , ...ms], part) => ms.map(x => { const [code, text] = split(x); return { part, code, text: d(text) }; })), check: o.ok };
}
export function pack(subject, prefix, defaults = {}) {
  const list = [];
  const t = (ref, id, level, title, fn, contexts = ['plain'], extra = {}) => { list.push({ id: `${prefix}-${id}`, subject, topic: `${prefix}:${ref}`, title, contexts, variants: [{ id: 'q', level }], ...defaults, ...extra, make: (r, v, cx) => conv(fn(r, cx)), verify: q => q.check(q.parts.map(p => plain(p.answer))) }); };
  /** Written question: parts are [prompt, mark, mark, ...]. The marks double as the model answer. */
  t.w = (ref, id, level, title, stem, parts, hints, mistake, extra = {}) => { list.push({ id: `${prefix}-w-${id}`, subject, topic: `${prefix}:${ref}`, title, contexts: ['plain'], theory: true, fixed: true, variants: [{ id: 'q', level }], ...defaults, ...extra, make: () => ({ ...conv({ q: stem, p: parts.map(([a, ...ms]) => [a, { kind: 'self', model: ms.map(x => split(x)[1]).join('. ') + '.' }, ...ms]), h: hints, s: parts.map(([, ...ms], i) => `${parts.length > 1 ? `(${'abcdefg'[i]}) ` : ''}${ms.map(x => split(x)[1]).join('. ')}.`), m: mistake, d: extra.d }), rawText: true }) }); };
  return [t, list];
}
// Answers
const short = v => Math.abs(v * 1e4 - Math.round(v * 1e4)) < 1e-7 && String(round(v, 4)).replace(/[-.]/g, '').replace(/^0+/, '').length <= 4;
/** Number. Exact when it is a short decimal; otherwise 2 or 3 s.f. are accepted. ex forces an exact answer. */
export const N = (v, o = {}) => ({ kind: 'number', value: round(v, 12), dropUnits: true, ...(o.ex || short(v) ? { exact: true } : { sf: o.sf || [2, 3] }), ...(o.u ? { unit: o.u } : {}), ...(o.pc ? { percent: true } : {}), ...(o.r ? { range: o.r } : {}) });
export const EX = v => N(v, { ex: true });
export const X = (value, vars = 'x', o = {}) => ({ kind: 'expr', value: tidyExpr(value), vars: vars.split(''), ...o });
export const XC = (value, vars = 'x') => X(value, vars, { plusC: true });
export const EQ = value => ({ kind: 'equation', value: tidyExpr(value) });
export const SET = (values, o = {}) => ({ kind: 'set', values: values.map(v => round(v, 12)), dropUnits: true, ...(o.ex || values.every(short) ? { exact: true } : { sf: o.sf || [2, 3] }) });
export const LIST = (values, o = {}) => ({ ...SET(values.flat(), o), kind: 'list', rows: Array.isArray(values[0]) ? values.length : 1, like: o.like });
export const Z = (...values) => ({ kind: 'complex', values: values.map(z => z.map(v => round(v, 12))) });
export const REG = (value, ends, variable = 'x') => ({ kind: 'region', value: tidyExpr(value), ends: [...ends].sort((a, b) => a - b), variable });
export const TXT = (value, o = {}) => ({ kind: 'text', value: String(value), ...o });
export const BITS = value => ({ kind: 'bits', value });
export const ME = model => ({ kind: 'self', model });
/** Multiple choice: the right answer comes first and is then shuffled. */
export const PICK = (r, opts) => { const u = [...new Set(opts)], o = r.shuffle(u.map((_, i) => i)); return { kind: 'choice', options: o.map(i => u[i]), correct: o.indexOf(0) }; };
export const tidyExpr = s => s.replace(/\+\s*-/g, '-').replace(/-\s*-/g, '+');
// LaTeX
export const fr = (a, b = 1) => { const g = gcd(a, b) || 1; let p = a / g, q = b / g; if (q < 0) { p = -p; q = -q; } return q === 1 ? `${p}` : `${p < 0 ? '-' : ''}\\frac{${Math.abs(p)}}{${q}}`; };
export const mat = M => `\\begin{pmatrix} ${M.map(r => r.join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;
export const vec = v => mat(v.map(x => [x]));
export const ij = v => { const n = ['\\mathbf{i}', '\\mathbf{j}', '\\mathbf{k}'], s = v.map((x, i) => (x ? `${x < 0 ? '- ' : '+ '}${Math.abs(x) === 1 ? '' : num4(Math.abs(x))}${n[i]}` : '')).filter(Boolean).join(' '); return s ? s.replace(/^\+ /, '').replace(/^- /, '-') : '\\mathbf{0}'; };
export const num4 = v => String(round(v, 6));
/** Decimal as text: exact if short, otherwise 3 s.f. (or n). */
export const D = (v, n = 3) => (short(v) ? num4(v) : sf(v, n));
/** Polynomial from coefficients, highest power first. */
export const pol = (c, x = 'x') => { let s = ''; const n = c.length - 1; c.forEach((k, i) => { if (!k) return; const p = n - i, m = Math.abs(k), b = p ? `${m === 1 ? '' : num4(m)}${x}${p > 1 ? `^{${p}}` : ''}` : num4(m); s += s ? ` ${k < 0 ? '-' : '+'} ${b}` : `${k < 0 ? '-' : ''}${b}`; }); return s || '0'; };
/** The same polynomial in typed form, for answers. */
export const polx = (c, x = 'x') => c.map((k, i) => (k ? `(${k})*${x}^${c.length - 1 - i}` : '')).filter(Boolean).join('+') || '0';
export const pv = (c, x) => c.reduce((s, k) => s * x + k, 0);
export { round, sf, frac, gcd };
export const cap = s => s[0].toUpperCase() + s.slice(1);
export const rt = n => { let o = 1, r = n; for (let k = Math.floor(Math.sqrt(n)); k > 1; k--) if (r % (k * k) === 0) { o *= k; r /= k * k; } return r === 1 ? `${o}` : `${o === 1 ? '' : o}\\sqrt{${r}}`; };
