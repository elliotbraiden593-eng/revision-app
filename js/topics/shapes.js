// Three question forms that several Computer Science topics share: sorting examples into two groups, putting steps in order, and finding a wrong statement.
import { LIST, TXT, PICK, ME } from '../core/kit.js';
import { tbl } from '../core/draw.js';
export const P1 = ['plain'], rows = (h, R) => tbl([h, ...R]), sum = a => a.reduce((x, y) => x + y, 0), j = a => a.join(', '), int = Number.isInteger, W = s => `Console.WriteLine(${s});`, mono = s => `<code>${String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code>`, run = (B, lines, types = '') => ({ body: [B].flat().map(b => `{\n${b}\n}`).join('\n'), types, out: lines.join('\n') }), same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]), up = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a)), rnd = (x, d) => +x.toFixed(d);
export const shapes = t => ({
  /** items: [text, 0 | 1]. ask: the question about the first group; A, B: the labels of the groups in the solution. more: [prompt, model answer, mark...] */
  sift: (ref, id, level, title, stem, ask, A, B, items, h, m, more, extra) => t(ref, id, level, title, r => {
    const S = r.sample(items, 6), n = S.flatMap((x, i) => (x[1] ? [] : [i + 1])); if (n.length < 2 || n.length > 4) return null;
    return { q: `${stem}<br>${S.map((x, i) => `${i + 1}. ${x[0]}`).join('<br>')}`, p: [[`${ask} Write the numbers in increasing order.`, LIST(n), 'At least two are correct, and at most one is wrong', j(n)], ...(more ? [[more[0], ME(more[1]), ...more.slice(2)]] : [])],
      h, s: S.map((x, i) => `${i + 1}. ${x[0]}: ${x[1] ? B : A}.`), m, ok: ([v]) => { const no = items.filter(x => x[1]).map(x => x[0]); return S.every((x, i) => v.includes(i + 1) !== no.includes(x[0])) && v.length === S.length - S.filter(x => no.includes(x[0])).length; } };
  }, ['plain'], extra),
  /** steps: the correct order. */
  order: (ref, id, level, title, stem, steps, h, m, more, extra) => t(ref, id, level, title, r => {
    const o = r.shuffle(steps.map((_, i) => i)), L = 'ABCDEFGH', right = steps.map((_, i) => L[o.indexOf(i)]); if (o.every((x, i) => x === i)) return null;
    return { q: `${stem}<br>${o.map((x, i) => `${L[i]}. ${steps[x]}`).join('<br>')}`, p: [['Write the letters in the correct order.', TXT(j(right), { like: 'B, A, C' }), 'The first and the last step are correct', 'At least two other steps follow each other correctly', j(right)], ...(more ? [[more[0], ME(more[1]), ...more.slice(2)]] : [])],
      h, s: steps.map((x, i) => `${right[i]}. ${x}`), m, ok: ([v]) => { const w = v.split(', '); return w.length === steps.length && new Set(w).size === w.length && w.every((c, i) => steps[o[L.indexOf(c)]] === steps[i]); } };
  }, ['plain'], extra),
  /** wrongs: [wrong statement, correct version]; trues: correct statements. */
  fault: (ref, id, level, title, stem, wrongs, trues, h, m, extra) => t(ref, id, level, title, r => {
    const [w, x, y, z] = r.sample(wrongs, 4), T = r.sample(trues, 4);
    return { q: stem, p: [['Which statement is wrong?', PICK(r, [w[0], ...T.slice(0, 3)]), `Wrong: “${w[0]}”`], ['Write a correct version of the wrong statement.', ME(w[1]), w[1]], ['Which statement is correct?', PICK(r, [T[3], x[0], y[0], z[0]]), `Correct: “${T[3]}”`]],
      h, s: [`Wrong: “${w[0]}” Correct: “${w[1]}”`, ...[x, y, z].map(v => `Also wrong: “${v[0]}” Correct: “${v[1]}”`)], m, ok: ([a, , c]) => wrongs.some(v => v[0] === a) && !wrongs.some(v => v[0] === c) && trues.includes(c) && T.slice(0, 3).every(v => trues.includes(v)) };
  }, ['plain'], extra)
});
