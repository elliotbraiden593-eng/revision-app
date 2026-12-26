// Every question type, plus the code that builds and checks one question from it.
import { RNG, hash } from './rng.js';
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
/** Topic key -> details. Practice filters, taught switches and the dashboard all use these. */
export const TOPICS = {
  'maths:8.2': { subject: 'maths', ref: '8.2', group: "Mechanics: forces and Newton's laws", name: "Newton's second law on slopes" },
  'maths:8.6': { subject: 'maths', ref: '8.6', group: "Mechanics: forces and Newton's laws", name: 'Friction' },
  'further:2.7': { subject: 'further', ref: '2.7', group: 'Core Pure: complex numbers', name: 'Loci and regions' },
  'cs:4.5.4.1': { subject: 'cs', ref: '4.5.4.1', group: 'Binary number system', name: 'Unsigned binary' },
  'cs:4.5.4.2': { subject: 'cs', ref: '4.5.4.2', group: 'Binary number system', name: 'Binary arithmetic' },
  'cs:4.5.4.3': { subject: 'cs', ref: '4.5.4.3', group: 'Binary number system', name: "Two's complement" },
  'cs:4.5.4.4': { subject: 'cs', ref: '4.5.4.4', group: 'Binary number system', name: 'Fixed and floating point' },
  'cs:4.5.4.5': { subject: 'cs', ref: '4.5.4.5', group: 'Binary number system', name: 'Rounding errors' },
  'cs:4.5.4.6': { subject: 'cs', ref: '4.5.4.6', group: 'Binary number system', name: 'Absolute and relative errors' },
  'cs:4.5.4.7': { subject: 'cs', ref: '4.5.4.7', group: 'Binary number system', name: 'Range and precision' },
  'cs:4.5.4.8': { subject: 'cs', ref: '4.5.4.8', group: 'Binary number system', name: 'Normalisation' },
  'cs:4.5.4.9': { subject: 'cs', ref: '4.5.4.9', group: 'Binary number system', name: 'Underflow and overflow' }
};
export const TYPES = [...friction, ...loci, ...binary, ...binaryTheory, ...csharp];
export const BY_ID = Object.fromEntries(TYPES.map(t => [t.id, t]));

/** Flat list of every distinct question: type x structural variant x context. */
export const CATALOGUE = TYPES.flatMap(t => t.variants.flatMap(v => (v.contexts || t.contexts || ['plain']).map(c => ({
  typeId: t.id, variantId: v.id, contextId: c, topic: v.topic || t.topic, subject: t.subject, level: v.level, marks: v.marks, theory: !!(v.theory ?? t.theory)
}))));

const BAD = /(?<!is )undefined|NaN|Infinity|\[object|null|--|\+ -|- -|-0(?![.\d])/;
/** Text problems that must never reach the screen. */
export function textProblems(q) {
  const texts = [q.stem, ...q.parts.flatMap(p => [p.prompt, ...(p.answer.options || [])]), ...q.hints, ...q.solution, ...q.markScheme.map(m => m.text), q.mistake];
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
    q.ref = TOPICS[q.topic].ref;
    q.minutes = Math.max(1, Math.round(marks * SUBJECTS[t.subject].minPerMark * (v.slow || 1)));
    if (!q.theory && !(t.verify && t.verify(q))) continue;
    if (textProblems(q).length) continue;
    if (q.parts.some(p => p.answer.range && !(p.answer.value >= p.answer.range[0] && p.answer.value <= p.answer.range[1]))) continue;
    return q;
  }
  return null;
}
export const rebuild = r => build(r.typeId, r.variantId, r.contextId, r.seed);
