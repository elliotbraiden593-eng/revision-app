// Full worked solutions. The short form, inside a question:
//   s: { use: 'The method and why',
//        a: [['one step', 'why, if it is not obvious', marks], ...], b: [...],   // one list for each part
//        alt: { a: 'another method that also gets the marks' }, fig: { b: svg }, // fig a is above the first step
//        env: x => ({ x, y: ... }), at: [.3, .7] }                               // true values for the letters, for tests/steps.mjs
// marks: how many rows of the mark scheme this step earns, in their order. Leave out what is not needed: ['step', 1] also works.
import { tidy as tidyText } from './kit.js';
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
