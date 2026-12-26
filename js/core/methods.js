// "Pick the method": shows a real question from the app and asks only how to start. The scores are kept apart from the marks for full questions.
import { METHODS } from '../methods/names.js';
import { PURE } from '../methods/pure.js';
import { APPLIED } from '../methods/applied.js';
import { FURTHER } from '../methods/further.js';
import { TOPICS, build } from './registry.js';
import { available, matching } from './plan.js';
import { RNG, hash, randomSeed } from './rng.js';

export const ROUND = 10;
const structure = c => `${c.typeId}|${c.variantId}`;
/** Question structure -> one or more entries. With more than one, the first that fits the wording is used. */
export const ENTRIES = new Map();
for (const [k, right, others, why, x = {}] of [...PURE, ...APPLIED, ...FURTHER]) {
  const key = k.includes('|') ? k : `${k}|q`, list = ENTRIES.get(key) || []; ENTRIES.set(key, list);
  list.push({ ...x, right, others: others.split(' '), also: x.also ? x.also.split(' ') : [], why });
}
export const methodName = id => METHODS[id] || 'A method that is no longer in the app';

const wording = (e, q) => {
  const cut = s => (e.cut || []).reduce((t, [a, b]) => t.replace(a, b), s).replace(/\s+([.,])/g, '$1').trim();
  return { stem: e.stem === false ? '' : cut(q.stem), ask: e.say || (e.p === -1 ? '' : cut(q.parts[e.p || 0].prompt)) };
};
/** The question as it is shown here, with its four choices in a fixed order for each seed. Null if there is no entry for this question or its wording. */
export function pose(q) {
  const all = q && ENTRIES.get(structure(q)); if (!all) return null;
  const e = all.find(e => { if (!e.when) return true; if (typeof e.when === 'function') return e.when(q); const w = wording(e, q); return e.when.test(`${w.stem} ${w.ask}`); }); if (!e) return null;
  return { ...wording(e, q), diagram: q.diagram, right: e.right, also: e.also, why: e.why, choices: new RNG(hash(`${structure(q)}|${q.seed}`)).shuffle([e.right, ...e.others]) };
}
export const isRight = (p, id) => id === p.right || p.also.includes(id);

/** Catalogue entries that can be used, with topics that are switched off and reported questions left out. */
export const methodPool = (state, f = {}) => matching(state, { subject: f.subject, topic: f.topic }).filter(c => ENTRIES.has(structure(c)));
/** Topics with at least one question here, for the filter. */
export const methodTopics = (state, subject) => [...new Set(available(state).filter(c => (!subject || c.subject === subject) && ENTRIES.has(structure(c))).map(c => c.topic))];
export const howMany = (state, f) => new Set(methodPool(state, f).map(structure)).size;

/** A round of up to ten different question structures. Topics and methods are mixed, and structures that were not seen for the longest time come first. */
export function makeRound(state, f = {}, rand = Math.random) {
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const seen = new Map((state.methods?.log || []).map(x => [x.key, x.at])), byKey = new Map(), topics = new Map(), out = [], used = {};
  for (const c of methodPool(state, f)) { const k = structure(c); if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(c); }
  for (const k of mix([...byKey.keys()])) { const t = byKey.get(k)[0].topic; if (!topics.has(t)) topics.set(t, []); topics.get(t).push(k); }
  for (const list of topics.values()) list.sort((a, b) => (seen.get(a) || 0) - (seen.get(b) || 0));
  const posed = k => { for (let i = 0; i < 60; i++) { const c = byKey.get(k)[Math.floor(rand() * byKey.get(k).length)], q = build(c.typeId, c.variantId, c.contextId, randomSeed()), p = pose(q); if (p) return { item: { typeId: q.typeId, variantId: q.variantId, contextId: q.contextId, seed: q.seed }, topic: q.topic, right: p.right }; } return null; };
  // One question from each topic in turn. The same right method comes at most twice while there is something else to use.
  for (let limit = 2; out.length < ROUND && [...topics.values()].some(l => l.length); ) {
    let added = false;
    for (const t of mix([...topics.keys()])) { if (out.length === ROUND) break; const l = topics.get(t); for (let i = 0; i < l.length; i++) { const x = posed(l[i]); if (!x) { l.splice(i--, 1); continue; } if ((used[x.right] || 0) >= limit) continue; used[x.right] = (used[x.right] || 0) + 1; out.push(x); l.splice(i, 1); added = true; break; } }
    if (!added) limit++;
  }
  // The order keeps questions with the same right method or topic apart where that is possible.
  let best = out, low = Infinity; for (let i = 0; i < 40 && low; i++) { const o = mix(out.slice()), n = o.reduce((s, x, k) => s + (k && x.right === o[k - 1].right ? 5 : 0) + (k && x.topic === o[k - 1].topic ? 1 : 0), 0); if (n < low) { low = n; best = o; } }
  return best.map(x => x.item);
}

/** Score and mix-ups from the log, for one subject or for all. */
export function methodStats(log = [], subject = '') {
  const list = log.filter(x => !subject || TOPICS[x.topic]?.subject === subject), pairs = new Map();
  for (const x of list) if (!x.ok) { const k = `${x.right}>${x.picked}`, p = pairs.get(k) || { right: x.right, picked: x.picked, n: 0, at: 0 }; p.n++; p.at = Math.max(p.at, x.at); pairs.set(k, p); }
  return { tries: list.length, ok: list.filter(x => x.ok).length, mixups: [...pairs.values()].sort((a, b) => b.n - a.n || b.at - a.at) };
}
/** For a backup file: keeps only complete lines. */
export const cleanLog = list => (Array.isArray(list) ? list : []).filter(x => x && [x.key, x.topic, x.right, x.picked].every(s => typeof s === 'string' && s.length < 80) && Number.isFinite(x.at) && typeof x.ok === 'boolean').map(({ at, key, topic, right, picked, ok }) => ({ at, key, topic, right, picked, ok }));
