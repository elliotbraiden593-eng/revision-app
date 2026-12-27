// Works out formulas with matrices, as they are written in a solution. Used by tests/steps.mjs.
// A value is { rows: [[z, ...], ...] } or { s: z } for a number, where z = [re, im]. \mathbf{I} is the number 1 and \mathbf{0} is 0:
// a number that is added to a matrix goes on the diagonal.
import { add, sub, mul, div, C } from './latex.mjs';

const PM = /\\begin\{pmatrix\}([\s\S]*?)\\end\{pmatrix\}/g;
export const entry = (v, i, j, like) => (v.rows ? check(v, like).rows[i][j] : i === j ? v.s : [0, 0]);
const check = (v, like) => { if (v.rows.length !== like.rows.length || v.rows[0].length !== like.rows[0].length) throw new Error('the matrices have different sizes'); return v; };
const grid = (r, c, f) => ({ rows: Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => f(i, j))) });
const plus = (a, b, f) => { if (!a.rows && !b.rows) return { s: f(a.s, b.s) }; const l = a.rows ? a : b; if ((!a.rows || !b.rows) && l.rows.length !== l.rows[0].length && (a.s || b.s).some(Boolean)) throw new Error('a number is added to a matrix that is not square'); return grid(l.rows.length, l.rows[0].length, (i, j) => f(entry(a, i, j, l), entry(b, i, j, l))); };
const times = (a, b) => {
  if (!a.rows && !b.rows) return { s: mul(a.s, b.s) };
  if (!a.rows || !b.rows) { const [m, k] = a.rows ? [a, b.s] : [b, a.s]; return grid(m.rows.length, m.rows[0].length, (i, j) => mul(m.rows[i][j], k)); }
  if (a.rows[0].length !== b.rows.length) throw new Error('these matrices cannot be multiplied');
  return grid(a.rows.length, b.rows[0].length, (i, j) => b.rows.reduce((s, _, k) => add(s, mul(a.rows[i][k], b.rows[k][j])), [0, 0]));
};
const minor = (m, i, j) => m.filter((_, a) => a !== i).map(r => r.filter((_, b) => b !== j));
const det = m => { if (m.length !== m[0].length) throw new Error('no determinant'); return m.length === 1 ? m[0][0] : m[0].reduce((s, x, j) => add(s, mul(mul(x, det(minor(m, 0, j))), [j % 2 ? -1 : 1, 0])), [0, 0]); };
const transpose = a => grid(a.rows[0].length, a.rows.length, (i, j) => a.rows[j][i]);
const inverse = a => { if (!a.rows) return { s: div([1, 0], a.s) }; const m = a.rows, d = det(m); if (Math.hypot(...d) < 1e-9) throw new Error('this matrix has no inverse'); return m.length === 1 ? { rows: [[div([1, 0], d)]] } : grid(m.length, m.length, (i, j) => div(mul(det(minor(m, j, i)), [(i + j) % 2 ? -1 : 1, 0]), d)); };

/** src: the formula. mats: the matrices by name, as rows. num(text): the value of a number or of an entry, as [re, im]. */
export function matrix(src, mats, num) {
  const M = {}; let n = 0;
  const s = src.replace(/\\left|\\right/g, '').replace(PM, (_, b) => { const k = `mm${n++}`; M[k] = { rows: b.split('\\\\').map(r => r.split('&').map(x => num(x.trim()))) }; return `\\mathbf{${k}}`; });
  const look = k => { if (k in M) return M[k]; if (k in mats) return { rows: mats[k].map(r => r.map(C)) }; if (k === 'I') return { s: [1, 0] }; if (k === '0') return { s: [0, 0] }; if (/^[A-Za-z]{2,}$/.test(k)) return [...k].map(look).reduce(times); throw new Error(`no matrix for "${k}"`); };
  const has = z => /\\mathbf/.test(z);
  const close = (z, i) => { let d = 0; for (let k = i; k < z.length; k++) { if ('({['.includes(z[k])) d++; if (')}]'.includes(z[k]) && !--d) return k; } throw new Error(`a bracket is not closed: ${z}`); };
  /** Everything between + and - signs that are not inside brackets. */
  const sum = z => {
    if (!has(z)) return { s: num(z) };
    let d = 0, cur = '', neg = false, tot = null; const end = () => { if (cur.trim()) { const v = term(cur); tot = tot ? plus(tot, v, neg ? sub : add) : neg ? times({ s: [-1, 0] }, v) : v; } cur = ''; };
    for (let i = 0; i < z.length; i++) { const c = z[i]; if ('({['.includes(c)) d++; if (')}]'.includes(c)) d--; if (!d && (c === '+' || c === '-') && !/\\(times|cdot)\s*$/.test(cur)) { end(); neg = c === '-'; } else cur += c; }
    end(); return tot;
  };
  const term = z => {
    let v = { s: [1, 0] }, cur = ''; const flush = () => { const c = cur.replace(/\\(times|cdot)/g, ' \\times ').replace(/^(\s|\\times)+|(\s|\\times)+$/g, ''); if (c) v = times(v, { s: c === '-' ? [-1, 0] : num(c) }); cur = ''; };
    for (let i = 0; i < z.length;) {
      let f = null;
      if (z.startsWith('\\det', i)) { let k = i + 4; while (z[k] === ' ') k++; const e = z[k] === '(' ? close(z, k) : z.indexOf('}', k), a = sum(z.slice(k, e + 1).replace(/^\(([\s\S]*)\)$/, '$1')); if (!a.rows) throw new Error('no matrix after det'); f = { s: det(a.rows) }; i = e + 1; }
      else if (z.startsWith('\\mathbf{', i)) { const e = z.indexOf('}', i); let k = z.slice(i + 8, e); i = e + 1; const u = /^_\{?(\w+)\}?/.exec(z.slice(i)); if (u) { k += `_${u[1]}`; i += u[0].length; } f = look(k); }
      else if (z[i] === '(' && has(z.slice(i, close(z, i)))) { const e = close(z, i); f = sum(z.slice(i + 1, e)); i = e + 1; }
      if (!f) { if (z[i] === '(' || z[i] === '{') { const e = close(z, i); cur += z.slice(i, e + 1); i = e + 1; } else cur += z[i++]; continue; }
      const p = /^\s*\^(\{(?:[^{}]|\{[^{}]*\})*\}|\w)/.exec(z.slice(i));
      if (p) { i += p[0].length; const x = p[1].replace(/^\{([\s\S]*)\}$/, '$1').trim(); if (/^(T|\\mathrm\{T\}|\\mathsf\{T\})$/.test(x)) f = transpose(f); else { const e = Math.round(num(x)[0]), b = e < 0 ? inverse(f) : f; f = { s: [1, 0] }; for (let k = 0; k < Math.abs(e); k++) f = times(f, b); } }
      flush(); v = times(v, f);
    }
    flush(); return v;
  };
  return sum(s);
}
