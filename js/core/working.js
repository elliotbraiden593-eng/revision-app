// Full worked solutions. The short form, inside a question:
//   s: { use: 'The method and why',
//        a: [['one step', 'why, if it is not obvious', marks], ...], b: [...],   // one list for each part
//        alt: { a: 'another method that also gets the marks' }, fig: { b: svg }, // fig a is above the first step
//        env: x => ({ x, y: ... }), at: [.3, .7] }                               // true values for the letters, for tests/steps.mjs
// marks: how many rows of the mark scheme this step earns, in their order. Leave out what is not needed: ['step', 1] also works.
import { tidy as tidyText, num4, D, r3 } from './kit.js';
import { sf } from './fmt.js';
const L = 'abcdefghij';
export function working(w, markScheme, parts, tidy = tidyText) {
  const lines = [tidy(w.use)], steps = [];
  for (let part = 0; part < parts; part++) {
    const rows = markScheme.flatMap((m, k) => (m.part === part ? [k] : [])), list = w[L[part]] || []; let at = 0;
    list.forEach((x, i) => { const [text, ...o] = [].concat(x), n = o.find(v => typeof v === 'number') || 0, why = o.find(v => typeof v === 'string'); steps.push({ part, text: tidy(text), ...(why ? { why: tidy(why) } : {}), rows: rows.slice(at, at += n) }); lines.push(`${parts > 1 && !i ? `(${L[part]}) ` : ''}${tidy(text)}`, ...(why ? [tidy(why)] : [])); });
    if (at !== rows.length) throw new Error(`part ${L[part]}: the steps earn ${at} marks, the mark scheme has ${rows.length}`);
  }
  const alt = Object.entries(w.alt || {}).map(([k, v]) => ({ part: L.indexOf(k), text: tidy(v) })), fig = Object.entries(w.fig || {}).filter(x => x[1]).map(([k, v]) => ({ part: L.indexOf(k), svg: tidy(v) })); lines.push(...alt.map(x => x.text));
  return { solution: lines, work: { use: tidy(w.use), steps, ...(alt.length ? { alt } : {}), ...(fig.length ? { fig } : {}) }, env: w.env, at: w.at };
}
/** Checks the full working in a file from somewhere else. A copy that cannot be used is left out: the plain solution is still there. */
export function cleanWorking(w, parts, rows) {
  const s = x => typeof x === 'string', part = x => Number.isInteger(x?.part) && x.part >= 0 && x.part < parts, list = (x, f) => x === undefined || (Array.isArray(x) && x.every(f));
  return !!w && s(w.use) && Array.isArray(w.steps) && w.steps.every(x => part(x) && s(x.text) && (x.why === undefined || s(x.why)) && Array.isArray(x.rows) && x.rows.every(k => Number.isInteger(k) && k >= 0 && k < rows)) && list(w.alt, x => part(x) && s(x.text)) && list(w.fig, x => part(x) && s(x.svg));
}
/** For topics that do not use pack(): the solution and the mark rows of each part together. ...full(w, ['M1 ... || also accepted', 'A1 ...'], [...]) */
export function full(w, ...parts) {
  const scheme = parts.flatMap((rows, part) => rows.map(x => { const [, code, all] = /^([MAB]\d)\s+(.*)$/s.exec(x), [text, note] = all.split('||').map(y => tidyText(y.trim())); return { part, code, text, ...(note ? { note } : {}) }; }));
  return { ...working(w, scheme, parts.length), markScheme: scheme };
}
// S3 is added after sf(v) if that is rounded. G2 starts the note for an answer that uses g = 9.8.
export const S3 = v => (Math.abs(+sf(v) - v) < 1e-9 * Math.max(1, Math.abs(v)) ? '' : ' (3 s.f.)');
/** The same after D(v). D shows short exact values with all their figures, and they are not rounded. */
export const DF = v => S3(v) && r3(v);
/** A value in the middle of the working: exact if it is short, or else 4 figures (large values keep one decimal place). */
export const S4 = v => (Math.abs(+sf(v, 4) - v) < 1e-9 * Math.max(1, Math.abs(v)) ? String(+sf(v, 4)) : Math.abs(v) >= 1000 ? v.toFixed(1) : sf(v, 4));
/** Beside a line that shows a value from S4: says so if it was rounded. */
export const UN = (...v) => (v.some(x => Math.abs(+S4(x) - x) > 1e-9 * Math.max(1, Math.abs(x))) ? ' Use the unrounded value.' : '');
export const G2 = v => (+sf(v, 2) === +sf(v) ? '||' : `|| Also accept $${sf(v, 2)}$, because $g = 9.8$ is given to 2 significant figures.`);
export const BAL = 'Nothing moves in this direction, so the forces balance.';
/** A negative number in brackets. */
export const br = v => (v < 0 ? `(${num4(v)})` : num4(v));
/** The value of a polynomial at t = T, written out: 2 \times 3^2 - 5 \times 3 + 1 */
export const sub = (c, T) => c.map((k, i) => { const n = c.length - 1 - i; return !k ? '' : n ? `${Math.abs(k) === 1 ? (k < 0 ? '-' : '') : `${num4(k)} \\times `}${T}${n > 1 ? `^${n}` : ''}` : num4(k); }).filter(Boolean).join(' + ');
/** An answer with its name, its unit and how it was rounded: an for sf(v), dn for D(v), ag for the mark of an answer that uses g. */
export const an = (n, v, u = '') => `$${n}${sf(v)}$${u}${S3(v)}`, dn = (n, v, u = '') => `$${n}${D(v)}$${u}${DF(v)}`, ag = (n, v, u, more = '') => `A1 ${an(n, v, u)} ${G2(v)}${more}`;
/** A coefficient in front of a letter, without 1. */
export const cf = (c, x) => (c === 1 ? '' : c === -1 ? '-' : num4(c)) + x;
export const MOVE = 'Resultant force = mass × acceleration.', SWAP = 'The mark allows $\\sin$ and $\\cos$ the wrong way round.';
