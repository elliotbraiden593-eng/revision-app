// Which keys the maths keypad shows. The main keys are always the same. Extra keys only come when the question needs them.
import { FNS } from './editor.js';
/** The main keys: name, what is on the key, and how it is read out. */
export const MAIN = [['7', '7'], ['8', '8'], ['9', '9'], ['÷', '÷', 'divide'], ['frac', 'frac', 'Fraction'], ['(', '(', 'open bracket'], ['del', '⌫', 'Delete'], ['4', '4'], ['5', '5'], ['6', '6'], ['×', '×', 'times'], ['pow', 'pow', 'Power'], [')', ')', 'close bracket'], ['left', '←', 'Left'], ['1', '1'], ['2', '2'], ['3', '3'], ['−', '−', 'minus'], ['sqrt', 'sqrt', 'Square root'], [',', ',', 'comma'], ['right', '→', 'Right'], ['0', '0'], ['.', '.', 'decimal point'], ['+', '+', 'plus'], ['π', 'π', 'pi']];
const NAMES = { '<': 'less than', '>': 'more than', '≤': 'less than or equal to', '≥': 'more than or equal to', '±': 'plus or minus', '|': 'absolute value bar', ';': 'next row', '·': 'and', '+': 'or', '¬': 'not', '⊕': 'exclusive or', '=': 'equals' };
export const nameOf = k => NAMES[k] || k;
const uniq = a => [...new Set(a)], has = (re, s) => re.test(s);
/** Letters of a typed expression, without the names of functions. */
const lettersIn = s => uniq((s.replace(new RegExp(`${FNS.join('|')}|sqrt|exp|abs|pi`, 'g'), ' ').match(/[a-zA-Z]/g) || []).filter(c => c !== 'e'));
/** The extra keys for part i of a question, or for 0/1 patterns and Boolean algebra all the keys, in `plain`. Returns null if the answer is words, which are written with the keyboard. */
export function keysFor(q, i) {
  const A = q.parts[i].answer, k = A.kind, text = JSON.stringify([q.stem, q.parts.map(p => p.prompt), q.solution, q.markScheme?.map(m => m.text)]), value = String(A.value ?? '');
  if (k === 'bits') return { plain: ['0', '1', ...(value.includes('.') || /\bpoint\b/i.test(text) ? ['.'] : [])] };
  if (k === 'bool') { const in1 = value.replace(/\b(NOT|AND|OR|XOR|NAND|NOR|XNOR)\b/g, ' ').match(/[A-Z]/g) || [], seen = (`${q.stem} ${q.parts[i].prompt}`.replace(/<[^>]*>/g, ' ').match(/(?<![A-Za-z])[A-F](?![A-Za-z])/g) || []), top = [...in1, ...seen].filter(c => c <= 'F').sort().at(-1) || 'B'; return { plain: uniq([...'ABCDEF'].filter(c => c <= top).concat(in1.sort())).concat(['·', '+', '¬', '⊕', '(', ')', '0', '1']) }; }
  if (!['number', 'set', 'list', 'expr', 'equation', 'complex', 'region', 'ineq'].includes(k)) return null;
  const out = [], exact = k === 'expr' || k === 'equation' || k === 'complex' || k === 'region' || A.exact, words = `${text} ${value}`, fn = n => has(new RegExp(`(?<![a-z])${n}(?![a-z])`), words);
  if (k === 'expr') out.push(...A.vars); if (k === 'equation') out.push(...uniq(['x', 'y', ...lettersIn(value)]).sort(), '=');
  if (k === 'region' || k === 'ineq') out.push(A.variable, '<', '>', '≤', '≥', ...(k === 'region' ? ['or'] : [])); if (k === 'complex') out.push('i'); if (k === 'set') out.push('±'); if (k === 'list' && A.rows > 1) out.push(';'); if (A.plusC) out.push('c');
  if (exact) {
    if (fn('ln') || fn('log') || has(/e\^|\\mathrm\{e\}|(?<![a-z])exp(?![a-z])/, words)) out.push('e', 'ln'); if (fn('log')) out.push('log');
    if (k !== 'number' && k !== 'list' && k !== 'set' && k !== 'region') {
      if (['sin', 'cos', 'tan'].some(fn)) out.push('sin', 'cos', 'tan'); if (['sec', 'cosec', 'cot'].some(fn)) out.push('sec', 'cosec', 'cot');
      if (['sinh', 'cosh', 'tanh', 'sech', 'cosech', 'coth'].some(fn)) out.push('sinh', 'cosh', 'tanh'); if (['sech', 'cosech', 'coth'].some(fn)) out.push('sech', 'cosech', 'coth'); if (['arsinh', 'arcosh', 'artanh'].some(fn)) out.push('arsinh', 'arcosh', 'artanh');
    }
    if (['arcsin', 'arccos', 'arctan'].some(fn)) out.push('arcsin', 'arccos', 'arctan');
    if (k === 'expr' && has(/\\left\s*\||\\lvert|\\vert|abs\(|\|/, words) && out.includes('ln')) out.push('|');
  }
  return { extra: uniq(out) };
}
