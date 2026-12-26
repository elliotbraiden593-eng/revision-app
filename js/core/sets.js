// Practice sets: as many questions as asked for, or as fit in the time, and never the same question twice.
import { hash, randomSeed } from './rng.js';
import { build } from './registry.js';
import { ordered, minutes as timeFor } from './plan.js';
import { textOf } from './more.js';
export const COUNTS = [5, 10, 15, 20, 30, 50], MINUTES = [10, 20, 30, 45, 60], MOST_Q = 100;
/** A sensible number of questions from whatever was typed or saved. */
export const countOf = n => { n = Math.round(+n); return Number.isFinite(n) && n >= 1 ? Math.min(MOST_Q, n) : 10; };
/** A short mark for a question, to recognise it again in a later set. */
export const markOf = q => hash(textOf(q));
const key = c => `${c.typeId}|${c.variantId}|${c.contextId}`;
/** Makes a set for the filters f. `by` is 'count' or 'time'. `used` holds the marks of questions that were shown before.
 *  Different questions come first, the ones never answered before the others. Only then are some used again with new numbers.
 *  Returns the questions, with `short` true if there were not enough. */
export function makeSet(state, f, { by = 'count', count = 10, minutes = 20 } = {}, used = [], rand = Math.random) {
  const seen = new Set(used), out = [], n = by === 'time' ? MOST_Q : countOf(count); let left = by === 'time' ? minutes : Infinity;
  const add = c => { if (timeFor(c) > left) return false; const q = build(c.typeId, c.variantId, c.contextId, randomSeed()); if (!q) return false; const m = markOf(q); if (seen.has(m) || q.minutes > left) return false; seen.add(m); left -= q.minutes; out.push(q); return true; };
  const order = ordered(state, f, rand);
  // First a run through the different questions. One that was in an earlier set waits until the others are used up.
  const old = new Set(used), first = order.filter(c => !old.has(key(c))), later = order.filter(c => old.has(key(c)));
  for (const c of [...first, ...later]) { if (out.length >= n || left < 1) break; add(c); }
  // Then new numbers, one more of each in turn. A question that gives the same words 12 times in a row has no more versions.
  let pool = order.map(c => ({ c, miss: 0 }));
  while (by !== 'time' && out.length < n && pool.length) { for (const x of pool) { if (out.length >= n) break; x.miss = add(x.c) ? 0 : x.miss + 1; } pool = pool.filter(x => x.miss < 12); }
  return { questions: out, short: by !== 'time' && out.length < n };
}
/** What a set hands on to the next one: the marks of all its questions, and which questions they came from. */
export const usedBy = (questions, before = []) => [...new Set([...before, ...questions.flatMap(q => [markOf(q), key(q)])])].slice(-6000);
