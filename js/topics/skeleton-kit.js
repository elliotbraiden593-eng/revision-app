// Helpers for the three C# skeleton programs. Computer Science Paper 1 has questions about one program (Section C) and changes to it (Section D).
import { pack, code } from '../core/kit.js';
/** Position of the class or subroutine whose first line contains `head`. The text must occur exactly once. */
const find = (src, head) => { const i = src.indexOf(head); if (i < 0 || src.indexOf(head, i + 1) >= 0) throw new Error(`"${head}" must occur exactly once in the program`); return src.lastIndexOf('\n', i) + 1; };
const block = (src, head) => { const a = find(src, head); let d = 0, k = src.indexOf('{', a); for (; k < src.length; k++) { if (src[k] === '{') d++; if (src[k] === '}' && !--d) break; } return [a, k + 1]; };
const dent = (s, n) => s.trim().split('\n').map(l => (l ? ' '.repeat(n) + l : l)).join('\n'), undent = s => { const L = s.split('\n'), n = Math.min(...L.filter(l => l.trim()).map(l => l.search(/\S/))); return L.map(l => l.slice(n)).join('\n').trim(); };
/** One change: { swap: head, code } replaces a subroutine, { add: head, code } puts new code after it, { line, to } changes one line. */
function change(src, e) {
  if (e.line) { const a = find(src, e.line), b = src.indexOf('\n', a), n = src.slice(a, b).search(/\S/); return src.slice(0, a) + dent(e.to, n) + src.slice(b); }
  const [a, b] = block(src, e.swap || e.add), n = src.slice(a, b).search(/\S/); return e.swap ? src.slice(0, a) + dent(e.code, n) + src.slice(b) : `${src.slice(0, b)}\n\n${dent(e.code, n)}${src.slice(b)}`;
}
const nice = s => s.split('\n')[0].replace(/\($/, '');
/** id: program name, title, about: one or two sentences, src: the C# program. */
export function skeleton(id, title, about, src) {
  src = src.trim(); const [t, list] = pack('cs', 'cs', { calc: false }, `sk-${id}*`);
  const full = `<p>This question is about the skeleton program <b>${title}</b>. ${about}</p><details class="skel" data-program="${id}"><summary>Show the program</summary><div class="skelbar"><button type="button" class="btn small" data-copy>Copy the program</button></div>${code(src)}</details>`;
  const show = (...heads) => code(heads.map(h => undent(src.slice(...block(src, h)))).join('\n\n'));
  // Section D: change the program. run: [prompt, answer, mark, C# setup, C# expression] is a test that the student carries out. tests/csharp.mjs checks that the expression gives the answer.
  const task = (ref, name, level, heading, text, edits, marks, hints, explain, mistake, tests, run) => {
    const source = edits.reduce(change, src), one = edits.map(e => (e.line ? `<p>Change <code>${e.line.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code> to:</p>${code(e.to)}` : `<p>${e.swap ? 'Replace' : 'Add this after'} <code>${nice(e.swap || e.add)}</code>${e.swap ? ' with' : ''}:</p>${code(e.code)}`)).join('');
    list.push({ id: `sk-${id}-${name}`, subject: 'cs', topic: `cs:${ref}`, title: heading, theory: true, calc: false, fixed: true, contexts: ['plain'], section: 'D', program: id, variants: [{ id: 'q', level, slow: 1.35 }], skeleton: { source, tests: [...tests, ...(run ? [[run[3], `Convert.ToString(${run[4]}) == ${JSON.stringify(run[1].value)}`.replace(/== (-?\d+)$/, '== "$1"')]] : [])] },
      make: () => ({ params: {}, rawText: true, stem: `${full}${text}`, code: edits.map(e => (e.swap ? undent(src.slice(...block(src, e.swap))) : '')).filter(Boolean).join('\n\n'),
        parts: [{ prompt: 'Change the program. Write or paste the parts that you changed or added.', marks: marks.length, answer: { kind: 'self', code: true } }, ...(run ? [{ prompt: run[0], marks: 1, answer: run[1] }] : [])], hints, solution: [...explain, one],
        markScheme: [...marks.map(x => ({ part: 0, code: '1 mark', text: x })), ...(run ? [{ part: 1, code: '1 mark', text: run[2] }] : [])], mistake }) });
  };
  const extra = { section: 'C', program: id }, wrap = () => { for (const x of list) if (!x.wrapped) { const make = x.make; x.wrapped = true; if (x.section === 'C') x.make = (...a) => { const q = make(...a); return q && { ...q, stem: full + q.stem, rawText: true, ...(q.run ? { run: { ...q.run, types: src } } : {}) }; }; } return list; };
  const ask = (ref, name, level, heading, stem, parts, hints, mistake) => t.w(ref, name, level, heading, stem, parts, hints, mistake, extra);
  const trace = (ref, name, level, heading, fn, more = {}) => t(ref, name, level, heading, fn, ['plain'], { ...extra, ...more });
  return { task, ask, trace, show, done: wrap };
}
