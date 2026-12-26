// "Practise more like this": chooses questions like one that has just been answered.
import { BY_ID, build } from './registry.js';
import { available } from './plan.js';
import { randomSeed } from './rng.js';

/** The longest a set can be, and the run that ends an "in a row" set. */
export const MOST = 10, RUN = 3;
const kind = q => `${q.typeId}|${q.variantId}`;
/** Everything that makes a question what it is. Wrong choices and their order do not count, so the same question with other choices is still the same question. */
export const textOf = q => JSON.stringify([q.stem, q.diagram || '', q.parts.map(p => [p.prompt, p.answer.options?.[p.answer.correct] ?? ''])]);
/** The numbers that the student sees, in order, without the coordinates inside drawings. */
export const numbersOf = q => (textOf(q).replace(/<\/?[a-z][a-z0-9]*(?=[\s/>])[^>]*>/gi, ' ').match(/\d+(\.\d+)?/g) || []).join(' ');
const contexts = q => { const t = BY_ID[q.typeId], v = t.variants.find(x => x.id === q.variantId); return v.contexts || t.contexts || ['plain']; };
/** False for a fixed written question: every seed gives the same words. */
export function canChange(q) {
  const cs = contexts(q), text = textOf(q);
  for (let k = 1; k <= 24; k++) { const o = build(q.typeId, q.variantId, cs[k % cs.length], k); if (o && textOf(o) !== text) return true; }
  return false;
}
/** Up to `n` questions of the same type and variant. None repeats the original numbers, and no two are the same. */
export function sameKind(q, n, rand = Math.random) {
  const own = numbersOf(q), texts = new Set([textOf(q)]), nums = new Set([own]), out = [], twin = [], words = [];
  const others = contexts(q).filter(c => c !== q.contextId).map(c => [rand(), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]), order = [...others, q.contextId];
  for (let miss = 0; out.length < n && miss < 60;) {
    const o = build(q.typeId, q.variantId, order[(out.length + Math.floor(miss / 15)) % order.length], randomSeed()), text = o && textOf(o);
    if (!o || texts.has(text)) { miss++; continue; }
    const x = numbersOf(o); texts.add(text);
    if (nums.has(x)) { (x === own ? words : twin).push(o); miss++; continue; }
    nums.add(x); out.push(o); miss = 0;
  }
  // Too few sets of numbers: the same numbers in another question of the set are fine, but the original ones are not.
  // A question that never changes its numbers changes its words instead.
  return [...out, ...(out.length || twin.length ? twin : words)].slice(0, n);
}
/** Other questions on the same topic that may be shown. The topic itself counts as switched on, because a mock can include it. */
const others = (state, q) => available({ ...state, notTaught: (state.notTaught || []).filter(k => k !== q.topic) }).filter(c => c.topic === q.topic && kind(c) !== kind(q));
function take(list, n, not) {
  const texts = new Set(not.map(textOf)), out = [];
  for (const c of list) { if (out.length >= n) break; const o = build(c.typeId, c.variantId, c.contextId, randomSeed()); if (!o || texts.has(textOf(o))) continue; texts.add(textOf(o)); out.push(o); }
  return out;
}
/** Up to `n` different questions on the same topic, closest difficulty first, then the least practised. */
export function onTopic(state, q, n, rand = Math.random) {
  const seen = {}; for (const a of state.attempts || []) seen[kind(a)] = (seen[kind(a)] || 0) + 1;
  return take(others(state, q).map(c => ({ c, r: Math.abs(c.level - q.level) * 1000 + Math.min(99, seen[kind(c)] || 0) + rand() })).sort((a, b) => a.r - b.r).map(x => x.c), n, [q]);
}
/** One easier question on the same topic: the nearest lower level, or else fewer marks at the same level. */
export function easier(state, q, not = [], rand = Math.random) {
  const list = others(state, q).filter(c => c.level < q.level || (c.level === q.level && c.marks < q.marks));
  return take(list.map(c => ({ c, r: (c.level === q.level ? 9 : q.level - c.level) + rand() * .5 })).sort((a, b) => a.r - b.r).map(x => x.c), 1, [q, ...not])[0] || null;
}
/** True if new versions of this very question can be made. A reported question is not used again. */
export const changes = (state, q) => !(state.reports || []).some(r => !r.resolved && kind(r) === kind(q)) && canChange(q);
/** The questions for a set, and whether they are the same kind or only the same topic. */
export function moreOf(state, q, n = MOST, rand = Math.random) { const same = changes(state, q); return { same, questions: same ? sameKind(q, n, rand) : onTopic(state, q, n, rand) }; }
/** How many right answers in a row at the end of a list of true and false. */
export const runOf = list => { let n = 0; for (const x of list) n = x ? n + 1 : 0; return n; };
