// Boolean expressions: reading, truth tables, LaTeX and circuit drawings.
import { svg, line, text, path, circle } from './svg.js';
/** Reads A.B, AB, A+B, ¬A, !A, A', NOT A, A AND B, A XOR B, A⊕B. Returns a tree such as ['+', 'A', ['!', 'B']]. */
export function parseBool(src) {
  const s = String(src).toUpperCase().replace(/\bXNOR\b/g, '=').replace(/\bXOR\b|⊕|\^/g, '#').replace(/\bAND\b|∧|·|•|\*|&+|×/g, '.').replace(/\bOR\b|∨|\|+/g, '+').replace(/\bNOT\b|¬|~/g, '!').replace(/[’‘`]/g, "'").replace(/\s+/g, ''); let p = 0;
  const post = n => { while (s[p] === "'") { p++; n = ['!', n]; } return n; };
  const atom = () => { const c = s[p]; if (c === '!') { p++; return ['!', atom()]; } if (c === '(') { p++; const n = or(); if (s[p] !== ')') throw new Error('check the brackets'); p++; return post(n); } if (/[A-Z01]/.test(c || '')) { p++; return post(c); } throw new Error(c ? `“${c}” is not expected here` : 'the expression is unfinished'); };
  const and = () => { let n = atom(); while (s[p] === '.' || /[A-Z01!(]/.test(s[p] || '')) { if (s[p] === '.') p++; n = ['.', n, atom()]; } return n; };
  const xor = () => { let n = and(); while (s[p] === '#') { p++; n = ['#', n, and()]; } return n; };
  const or = () => { let n = xor(); while (s[p] === '+') { p++; n = ['+', n, xor()]; } return n; };
  if (!s) throw new Error('type an expression'); const n = or(); if (p < s.length) throw new Error(`“${s[p]}” is not expected here`); return n;
}
export const bev = (n, e) => (typeof n === 'string' ? (n === '1' || n === '0' ? +n : e[n]) : n[0] === '!' ? 1 - bev(n[1], e) : n[0] === '.' ? bev(n[1], e) & bev(n[2], e) : n[0] === '+' ? bev(n[1], e) | bev(n[2], e) : bev(n[1], e) ^ bev(n[2], e));
export const vars = n => [...new Set(typeof n === 'string' ? (/[01]/.test(n) ? [] : [n]) : n.slice(1).flatMap(vars))].sort();
export const envs = v => Array.from({ length: 2 ** v.length }, (_, i) => Object.fromEntries(v.map((x, k) => [x, (i >> (v.length - 1 - k)) & 1])));
export const column = (n, v = vars(n)) => envs(v).map(e => bev(n, e)).join('');
export const ops = n => (typeof n === 'string' ? 0 : 1 + n.slice(1).reduce((s, x) => s + ops(x), 0));
export function btex(n, up = 0) { if (typeof n === 'string') return n; const [o, a, b] = n; if (o === '!') return `\\overline{${btex(a)}}`; const pr = { '+': 1, '#': 2, '.': 3 }[o], s = `${btex(a, pr)} ${{ '.': '\\cdot', '+': '+', '#': '\\oplus' }[o]} ${btex(b, pr)}`; return pr < up ? `(${s})` : s; }
export const BT = s => btex(parseBool(s));
/** Compare truth tables, and check that it is as short as the model. */
export function markBool(input, a) {
  let s = String(input); if (/^\s*[A-Za-z]\s*=/.test(s)) s = s.replace(/^[^=]*=/, ''); const g = parseBool(s), w = parseBool(a.value), v = [...new Set([...vars(g), ...vars(w)])].sort();
  if (column(g, v) !== column(w, v)) return { ok: false }; if (a.simplest && ops(g) > ops(w)) return { ok: false, note: 'This is equivalent, but it can be made simpler.' }; return { ok: true };
}
const G = { AND: ['.'], OR: ['+'], XOR: ['#'], NAND: ['.', 1], NOR: ['+', 1], NOT: ['!'] };
/** Gate tree, such as ['NAND', 'A', ['NOT', 'B']], as an ordinary expression tree. */
export const gx = n => { if (typeof n === 'string') return n; const [o, inv] = G[n[0]], t = [o, ...n.slice(1).map(gx)]; return inv ? ['!', t] : t; };
/** ANSI distinctive-shape symbol with its output at (x + 46, y). */
export function gate(k, x, y) {
  const inv = k === 'NAND' || k === 'NOR' || k === 'NOT', w = inv ? 38 : 46; let b;
  if (k === 'NOT') b = path(`M ${x + 4} ${y - 14} L ${x + 38} ${y} L ${x + 4} ${y + 14} Z`, 'd-block');
  else if (k === 'AND' || k === 'NAND') b = path(`M ${x} ${y - 17} L ${x + w - 17} ${y - 17} A 17 17 0 0 1 ${x + w - 17} ${y + 17} L ${x} ${y + 17} Z`, 'd-block');
  else b = path(`M ${x} ${y - 17} Q ${x + w * .55} ${y - 17} ${x + w} ${y} Q ${x + w * .55} ${y + 17} ${x} ${y + 17} Q ${x + 11} ${y} ${x} ${y - 17} Z`, 'd-block') + (k === 'XOR' ? path(`M ${x - 6} ${y - 17} Q ${x + 5} ${y} ${x - 6} ${y + 17}`, 'd-line') : '');
  return b + (inv ? circle(x + 42, y, 4, 'd-open') : '');
}
/** Draws a gate tree from left to right. names labels the gate outputs, such as P and Q. */
export function circuit(tree, { out = 'Q', alt } = {}) {
  const depth = n => (typeof n === 'string' ? 0 : 1 + Math.max(...n.slice(1).map(depth))), D = depth(tree), W = 78; let row = 0, b = '';
  const go = (n, d) => { const x = 40 + (d - 1) * W; if (typeof n === 'string') { const y = 26 + 40 * row++; b += text(14, y + 5, n, 'd-label'); return [24, y]; } const kids = n.slice(1).map(k => go(k, d - 1)), y = kids.reduce((s, k) => s + k[1], 0) / kids.length; kids.forEach((k, i) => { const ty = kids.length === 1 ? y : y + (i ? 9 : -9), mx = x - 12, r = /OR$/.test(n[0]) ? 6 : 0; b += line(k[0], k[1], mx, k[1]) + line(mx, k[1], mx, ty) + line(mx, ty, x + (n[0] === 'NOT' ? 4 : r), ty); }); b += gate(n[0], x, y); return [x + 46, y]; };
  const [x, y] = go(tree, D); return svg(x + 60, row * 40 + 14, b + line(x, y, x + 24, y) + text(x + 38, y + 5, out, 'd-label'), alt || 'Logic circuit');
}
