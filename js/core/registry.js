// Every question type, plus the code that builds and checks one question from it.
import { RNG, hash } from './rng.js';
import { ALL_TOPICS, UNITS } from './topics.js';
import { MARKS } from './marks.js';
import { PART } from './split.js';
import packs from '../topics/index.js';
import friction from '../topics/friction.js';
import loci from '../topics/loci.js';
import binary from '../topics/binary.js';
import binaryTheory from '../topics/binary-theory.js';
import csharp from '../topics/csharp.js';

export const SUBJECTS = {
  maths: { name: 'Maths', board: 'Edexcel 9MA0', minPerMark: 1.2 },
  further: { name: 'Further Maths', board: 'Edexcel 9FM0', minPerMark: 1.2 },
  cs: { name: 'Computer Science', board: 'AQA 7517', minPerMark: 1.5 }
};
export const LEVELS = ['', 'Foundation', 'Standard', 'Exam-style', 'A* challenge'];
export const TYPES = [...friction, ...loci, ...binary, ...binaryTheory, ...csharp, ...packs];
for (const t of TYPES) if (Object.hasOwn(PART, t.id)) t.topic = PART[t.id];
// Marks come from each question's own mark scheme. "npm run build" records them in marks.js.
for (const t of TYPES) for (const v of t.variants) v.marks ??= MARKS[`${t.id}|${v.id}`] ?? 1;
const used = new Set(TYPES.flatMap(t => t.variants.map(v => v.topic || t.topic)));
/** Topic key -> details, for every specification point that has questions. */
export const TOPICS = Object.fromEntries(Object.entries(ALL_TOPICS).filter(([k]) => used.has(k)));
export { ALL_TOPICS, UNITS };
export const BY_ID = Object.fromEntries(TYPES.map(t => [t.id, t]));

/** Flat list of every distinct question: type x structural variant x context. */
export const CATALOGUE = TYPES.flatMap(t => t.variants.flatMap(v => (v.contexts || t.contexts || ['plain']).map(c => ({
  typeId: t.id, variantId: v.id, contextId: c, topic: v.topic || t.topic, subject: t.subject, level: v.level, marks: v.marks, theory: !!(v.theory ?? t.theory), ...(t.also ? { also: t.also } : {}), ...(t.csharp ? { section: 'B' } : t.section ? { section: t.section, program: t.program } : {})
}))));

const BAD = /(?<!is )undefined|NaN|Infinity|\[object|(?<![Aa] )null(?! (hypothes|value|pointer|means)|\.)|--|\+ -|- -|-0(?![.\d])/;
/** Text problems that must never reach the screen. */
export function textProblems(q) {
  const texts = [q.stem, ...q.parts.flatMap(p => [p.prompt, ...(p.answer.options || [])]), ...q.hints, ...q.solution, ...q.markScheme.flatMap(m => (m.note ? [m.text, m.note] : [m.text])), q.mistake];
  if (/NaN|undefined|\[object|Infinity/.test(`${q.diagram || ''}${q.solutionDiagram || ''}${JSON.stringify(q.work?.fig || '')}`)) return ['diagram'];
  return texts.filter(t => typeof t !== 'string' || !t || (!q.rawText && BAD.test(t.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<pre[\s\S]*?<\/pre>/g, ''))));
}
/** Build one question. Tries again until its second-method check passes; returns null if it never does. */
export function build(typeId, variantId, contextId, seed) {
  const t = BY_ID[typeId]; if (!t) return null;
  const v = t.variants.find(x => x.id === variantId); if (!v) return null;
  const ctxs = v.contexts || t.contexts || ['plain'];
  const ctx = ctxs.includes(contextId) ? contextId : ctxs[seed % ctxs.length];
  for (let n = 0; n < 400; n++) {
    const rng = new RNG(hash(`${typeId}|${variantId}|${ctx}|${seed}|${n}`));
    let q; q = t.make(rng, v, ctx);
    if (!q) continue;
    // An exact 0 can come out as 1e-16 after sines and cosines.
    for (const { answer: a } of q.parts) if (a.kind === 'complex') a.values = a.values.map(z => z.map(x => (Math.abs(x) < 1e-12 ? 0 : x)));
    const marks = q.parts.reduce((s, p) => s + p.marks, 0);
    Object.assign(q, { typeId, variantId, contextId: ctx, seed, attempts: n + 1, subject: t.subject, topic: v.topic || t.topic, title: t.title, level: v.level, marks, calc: q.calc ?? v.calc ?? t.calc ?? true, theory: !!(v.theory ?? t.theory) });
    q.ref = TOPICS[q.topic].ref; if (t.also) q.also = t.also;
    q.minutes = Math.max(1, Math.round(marks * SUBJECTS[t.subject].minPerMark * (v.slow || 1)));
    if (!q.theory && !(t.verify && t.verify(q))) continue;
    if (textProblems(q).length) continue;
    if (q.parts.some(p => p.answer.range && !(p.answer.value >= p.answer.range[0] && p.answer.value <= p.answer.range[1]))) continue;
    return q;
  }
  return null;
}
export const rebuild = r => build(r.typeId, r.variantId, r.contextId, r.seed);
