// A compact way to write question types.
//   const [t, list] = pack('maths', 'pure');
//   t('8.5', 'by-parts', 3, 'Integration by parts', r => ({ q, p: [[prompt, answer, 'M1 ...', 'A1 ...']], h: [3 hints], s: [solution], m: 'common mistake', ok: ([a]) => true }))
// ok receives the answers and must work them out, or test them, in a different way.
import { round, sf, frac, gcd } from './fmt.js';
import { working } from './working.js';
/** Tidies maths written with templates: 1x -> x, + -3 -> - 3, x^{1} -> x. */
export const tidy = s => s.replace(/\$([^$]+)\$/g, (_, m) => `$${tidyMath(m)}$`);
export const tidyMath = m => m.replace(/(?<![\d._^{a-zA-Z\\])1(?=[a-zA-Z](?![a-zA-Z])|\\(?:sin|cos|tan|ln|sqrt|pi|theta|lambda|mu|alpha|mathbf|sinh|cosh|sec|cot|left))/g, '').replace(/(?<!_\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})(?<!_[^{])(?:\^\{1\}|\^1(?![\d}]))/g, '').replace(/\+\s*-\s*/g, '- ').replace(/-\s*-\s*/g, '+ ').replace(/([=(,{&]\s*)\+\s*/g, '$1');
const split = (ms, cs) => { if (cs) return ['1 mark', ms]; const m = /^([MABE]\d?)\s+(.*)$/s.exec(ms); return m ? [m[1].length === 1 ? m[1] + '1' : m[1], m[2]] : ['1 mark', ms]; };
const plain = a => (a.kind === 'choice' ? a.options[a.correct] : a.kind === 'self' ? null : a.values ?? a.value);
function conv(o, cs) {
  if (!o) return null; const d = tidy;
  const scheme = o.p.flatMap(([, , ...ms], part) => ms.map(x => { const [code, all] = split(x, cs), [text, note] = all.split(/ \|\|(?: |$)/); return { part, code, text: d(text), ...(note ? { note: d(note) } : {}) }; })); // 'M1 working || what is also accepted'
  return { params: {}, stem: d(o.q), diagram: o.d, solutionDiagram: o.s.sd ?? o.sd, hints: o.h.map(d), ...(Array.isArray(o.s) ? { solution: o.s.map(d) } : working(o.s, scheme, o.p.length)), mistake: d(o.m), calc: o.calc, code: o.code,
    parts: o.p.map(([prompt, answer, ...ms]) => ({ prompt: d(prompt), marks: ms.length, answer: answer.kind === 'choice' ? { ...answer, options: answer.options.map(d) } : answer.model ? { ...answer, model: d(answer.model) } : answer })),
    markScheme: scheme, check: o.ok, ...(o.sql ? { sql: o.sql } : {}), ...(o.run ? { run: o.run } : {}) };
}
export function pack(subject, prefix, defaults = {}, idp = prefix) {
  const list = [], pre = ref => (idp.endsWith('*') ? idp.slice(0, -1) + ref.replace(/\./g, '_') : idp); // 'cs*' puts the topic in the id
  const t = (ref, id, level, title, fn, contexts = ['plain'], extra = {}) => { list.push({ id: `${pre(ref)}-${id}`, subject, topic: `${prefix}:${ref}`, title, contexts, variants: [{ id: 'q', level }], ...defaults, ...extra, make: (r, v, cx) => conv(fn(r, cx), subject === 'cs'), verify: q => q.check(q.parts.map(p => plain(p.answer))) }); };
  /** Written question: parts are [prompt, mark, mark, ...]. The marks double as the model answer. extra.s is a full solution (js/core/working.js), for proofs. */
  const only = x => split(x, subject === 'cs')[1].split(/ \|\|(?: |$)/)[0];
  t.w = (ref, id, level, title, stem, parts, hints, mistake, { s, ...extra } = {}) => { list.push({ id: `${pre(ref)}-w-${id}`, subject, topic: `${prefix}:${ref}`, title, contexts: ['plain'], theory: true, fixed: true, variants: [{ id: 'q', level }], ...defaults, ...extra, make: () => ({ ...conv({ q: stem, p: parts.map(([a, ...ms]) => [a, { kind: 'self', model: ms.map(only).join('. ') + '.' }, ...ms].map(z => (z.model ? { ...z, model: z.model.replace(/\?\./g, '?') } : z))), h: hints, s: s || parts.map(([, ...ms], i) => `${parts.length > 1 ? `(${'abcdefg'[i]}) ` : ''}${ms.map(only).join('. ')}.`.replace(/\?\./g, '?')), m: mistake, d: extra.d }, subject === 'cs'), rawText: true }) }); };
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
export const BOOL = (value, o = { simplest: true }) => ({ kind: 'bool', value, ...o });
export const ME = model => ({ kind: 'self', model });
/** Code block. */
export const code = s => `<pre class="code">${s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>`;
/** Matching terms and meanings, in both directions. rows: [[term, meaning], ...] */
export const terms = t => (ref, id, title, rows, level = 1) => t(ref, id, level, title, r => { const [a, b] = r.sample(rows, 2), n = Math.min(3, rows.length - 1), oth = (x, k) => r.sample(rows.filter(y => y !== x), n).map(y => y[k]); return { q: 'Match each term with its meaning.', p: [[`Which term means: ${a[1]}?`, PICK(r, [a[0], ...oth(a, 0)]), a[0]], [`What is meant by ${b[0]}?`, PICK(r, [b[1], ...oth(b, 1)].map(cap)), cap(b[1])]], h: ['Pick out the key words in the description.', 'Rule out the ones you are sure about.', `The answer to (a) starts with “${a[0][0]}”.`], s: [`${cap(a[0])}: ${a[1]}.`, `${cap(b[0])}: ${b[1]}.`], m: `Mixing up ${a[0]} with ${b[0]}, or giving only part of a definition.`, ok: ([x, y]) => rows.find(k => k[0] === x)?.[1] === a[1] && rows.filter(k => cap(k[1]) === y)[0]?.[0] === b[0] }; }, ['plain'], { few: 4, calc: false });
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
/** Added after a value from D, to say that it is rounded. */
export const r3 = v => (short(v) ? '' : ' (3 s.f.)');
/** a/b, then the simplest form if it is different. */
export const cut = (a, b) => { const s = `\\dfrac{${a}}{${b}}`, f = fr(a, b); return f.replace('\\frac', '\\dfrac') === s ? s : `${s} = ${f}`; };
/** What to enter on the calculator. A bound of null means no bound. */
export const bpd = (x, n, p) => `Calculator: binomial PD with x $${x}$, numtrial $${n}$, p $${p}$.`;
export const bcd = (lo, hi, n, p) => `Calculator: binomial CD with lower $${lo}$, upper $${hi}$, numtrial $${n}$, p $${p}$.`;
export const ncd = (lo, hi, m, sd) => `Calculator: normal CD with lower $${lo ?? '-10^{99}'}$, upper $${hi ?? '10^{99}'}$, σ $${sd}$, μ $${m}$.`;
export const invn = (area, m, sd) => `Calculator: inverse normal with the left tail, area $${area}$, σ $${sd}$, μ $${m}$.`;
/** Polynomial from coefficients, highest power first. */
export const pol = (c, x = 'x') => { let s = ''; const n = c.length - 1; c.forEach((k, i) => { if (!k) return; const p = n - i, m = Math.abs(k), b = p ? `${m === 1 ? '' : num4(m)}${x}${p > 1 ? `^{${p}}` : ''}` : num4(m); s += s ? ` ${k < 0 ? '-' : '+'} ${b}` : `${k < 0 ? '-' : ''}${b}`; }); return s || '0'; };
/** The same polynomial in typed form, for answers. */
export const polx = (c, x = 'x') => c.map((k, i) => (k ? `(${k})*${x}^${c.length - 1 - i}` : '')).filter(Boolean).join('+') || '0';
export const pv = (c, x) => c.reduce((s, k) => s * x + k, 0);
export { round, sf, frac, gcd };
export const cap = s => s[0].toUpperCase() + s.slice(1);
export const rt = n => { let o = 1, r = n; for (let k = Math.floor(Math.sqrt(n)); k > 1; k--) if (r % (k * k) === 0) { o *= k; r /= k * k; } return r === 1 ? `${o}` : `${o === 1 ? '' : o}\\sqrt{${r}}`; };
/** Exact fraction (LaTeX) for a value that should be a simple fraction; a rounded decimal if it is not. */
export const fq = v => { for (let q = 1; q < 2600; q++) if (Math.abs(v * q - Math.round(v * q)) < 1e-7) return fr(Math.round(v * q), q); return D(v); };
/** The same for v times pi. */
export const pq = v => { const f = fq(v), m = /^(-?)\\frac\{(\d+)\}\{(\d+)\}$/.exec(f); return m ? `${m[1]}\\frac{${m[2] === '1' ? '' : m[2]}\\pi}{${m[3]}}` : f === '0' ? '0' : f === '1' ? '\\pi ' : f === '-1' ? '-\\pi ' : `${f}\\pi `; };
/** "+ 3x" or "- 3x"; br puts brackets round a negative value. */
export const sg = (a, x = '') => (a < 0 ? `- ${a === -1 && x ? '' : num4(-a)}${x}` : `+ ${a === 1 && x ? '' : num4(a)}${x}`);
export const br = v => (String(v).startsWith('-') ? `(${v})` : String(v));
