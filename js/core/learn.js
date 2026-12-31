// "Learn it" pages: a short explanation, one worked example and three easy questions for each topic that starts switched off.
// The words are in js/learn/. The example and the questions are the app's own questions, so their numbers and working are covered by the same checks.
//
// How a page is written. Each topic starts with "# topic ¦ question type of the example", for example "# further:9.1 ¦ cr-ifpower".
// Add "|variant" if the variant is not "q". After that, each line is one thing:
//   text        a paragraph            - text    a point of a list         1. text   a numbered step
//   ~ text      a step of the example, written out. It belongs to the first version of the example only: the third part of the topic line is the
//               mark (print) of that version, and the steps are shown only while the question on the page has the same mark.
//   = $maths$   a formula on its own   ! text    the mistake to avoid      <pre>     code; ⏎ starts a new line
import { hash } from './rng.js';
import { build, CATALOGUE, UNITS, TOPICS } from './registry.js';

/** The topics with a page, in the order of the course. */
export const LEARN = UNITS.flatMap(u => u.t.filter(x => x[2]).map(x => `${u.p}:${x[0]}`)).filter(k => TOPICS[k]);
const has = new Set(LEARN);
export const canLearn = topic => has.has(topic);

export function parseLessons(text) {
  const out = {}; let l = null;
  for (const line of text.split('\n').map(x => x.trim()).filter(Boolean)) {
    if (line.startsWith('# ')) { const [topic, eg, mark = ''] = line.slice(2).split(' ¦ ').map(x => x.trim()), [typeId, variantId = 'q'] = (eg || '').split('|'); if (!eg || out[topic]) throw new Error(`Lesson line: ${line}`); l = out[topic] = { topic, typeId, variantId, mark, body: [], steps: [], avoid: '' }; continue; }
    if (!l) throw new Error(`Text before the first topic: ${line.slice(0, 40)}`);
    const m = /^(?:(-|=|!|~|(\d+)\.) )?(.*)$/.exec(line), last = l.body.at(-1), add = (kind, extra) => (last?.kind === kind && (kind !== 'ol' || +m[2] === last.from + last.items.length) ? last.items.push(m[3]) : l.body.push({ kind, items: [m[3]], ...extra }));
    if (m[1] === '-') add('ul'); else if (m[2]) add('ol', { from: +m[2] }); else if (m[1] === '~') l.steps.push(m[3]); else if (m[1] === '!') l.avoid = m[3]; else if (m[1] === '=') l.body.push({ kind: 'formula', text: m[3] }); else l.body.push(line.startsWith('<pre') ? { kind: 'code', text: line.replaceAll('⏎', '\n') } : { kind: 'p', text: line });
  }
  return out;
}
const files = { stats: () => import('../learn/maths.js'), maths: () => import('../learn/maths.js'), further: () => import('../learn/further.js'), fm1: () => import('../learn/further.js') };
const csFile = topic => (/^cs:4\.(1|2|3|4|13)\./.test(topic) ? import('../learn/cs1.js') : import('../learn/cs2.js'));
const read = new Map();
/** The page of a topic, or null. The words are loaded when they are needed. */
export async function lesson(topic) {
  if (!canLearn(topic)) return null; const m = await (topic.startsWith('cs:') ? csFile(topic) : files[topic.split(':')[0]]());
  if (!read.has(m)) read.set(m, parseLessons(m.default)); return read.get(m)[topic] || null;
}

const kindOf = c => `${c.typeId}|${c.variantId}`, textOf = q => q.stem + (q.diagram || '') + q.parts.map(p => p.prompt).join();
/** Builds a question of this kind that looks different from all in `not`, or null. */
function make(kind, topic, seed, not = []) {
  const cs = CATALOGUE.filter(c => c.topic === topic && kindOf(c) === kind);
  for (let i = 0; i < 40; i++) { const c = cs[(seed + i) % cs.length], q = c && build(c.typeId, c.variantId, c.contextId, seed + i); if (q && !not.some(x => textOf(x) === textOf(q))) return q; }
  return null;
}
/** Tells versions of a question apart. */
export const print = q => hash(textOf(q)).toString(36);
/** The written steps, if they belong to this version of the example. */
export const stepsFor = (l, q) => (l.steps.length && l.mark === print(q) ? l.steps : []);
/** Another version than the one on the page, or null if there is none. */
export function another(l, q, rand = Math.random) { for (let i = 0; i < 12; i++) { const x = example(l, Math.floor(rand() * 2 ** 31)); if (x && print(x) !== print(q)) return x; } return null; }
export const example = (l, seed = 1) => make(`${l.typeId}|${l.variantId}`, l.topic, seed);
/** Three questions: one like the example, then the two easiest other kinds. If there are not enough, a kind comes again with other numbers. Questions with only a written answer are left out, and Exam-style ones are only used if a topic has nothing easier. */
export function easy(l, eg, seed) {
  const mine = `${l.typeId}|${l.variantId}`, all = CATALOGUE.filter(c => c.topic === l.topic && !c.theory && !c.also), low = all.filter(c => c.level <= 2);
  const kinds = [...new Set((low.length ? low : all.filter(c => c.level === 3)).sort((a, b) => a.level - b.level || /-wrong$/.test(a.typeId) - /-wrong$/.test(b.typeId) || a.marks - b.marks).map(kindOf))].filter(k => k !== mine), out = [];
  for (const k of [mine, ...kinds, mine, mine, ...kinds]) { if (out.length === 3) break; const q = make(k, l.topic, seed + out.length * 101, [eg, ...out]); if (q) out.push(q); }
  return out;
}
/** What was done on a topic in the app so far. */
export function doneOn(state, topic) { const l = state.attempts.filter(a => a.topic === topic), max = l.reduce((n, a) => n + a.marks, 0); return { n: l.length, share: max ? l.reduce((n, a) => n + a.score, 0) / max : null }; }
