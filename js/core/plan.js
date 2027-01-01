// Chooses questions: practice sets, the 20-minute "What should I do now?" session, and mocks.
import { CATALOGUE, SUBJECTS, TOPICS, ALL_TOPICS, build } from './registry.js';
import { randomSeed } from './rng.js';
import { dueReviews } from './schedule.js';
import { paperResults } from './paperrows.js';
import { worth } from './pastpapers.js';

const key = c => `${c.typeId}|${c.variantId}|${c.contextId}`;
export const minutes = c => Math.max(1, Math.round(c.marks * SUBJECTS[c.subject].minPerMark));
export function available(state) {
  const off = new Set(state.notTaught || []), hidden = new Set((state.reports || []).filter(r => !r.resolved).map(r => `${r.typeId}|${r.variantId}`));
  // A question that mixes topics needs all of them to be switched on.
  return CATALOGUE.filter(c => !off.has(c.topic) && !c.also?.some(k => off.has(k)) && !hidden.has(`${c.typeId}|${c.variantId}`));
}
/** Every result that says something about a topic, oldest first: the answers in the app, and the questions of real past papers. */
export function evidence(state) { const l = state.attempts || [], r = paperResults(state.papers); return r.length ? [...l, ...r].sort((a, b) => a.at - b.at) : l; }
const FADE = 0.85;
/** Score per topic: marks won / marks tried, the most recent answers on that topic counting more. Answers on other topics change nothing. */
export function topicStats(state) {
  const out = {};
  for (const k of Object.keys(TOPICS)) out[k] = { topic: k, tries: 0, got: 0, max: 0, w: 0, s: 0 };
  for (const a of evidence(state)) {
    const o = out[a.topic]; if (!o) continue;
    o.w *= FADE; o.s *= FADE; // each new answer on the topic makes the older ones count a little less
    o.tries++; o.got += a.score; o.max += a.marks; o.w += a.marks; o.s += a.score * (a.hints >= 3 ? 0.8 : 1);
  }
  for (const o of Object.values(out)) o.strength = o.tries ? o.s / o.w : null;
  return out;
}
/** The level to aim at next in a topic. A* only opens once Exam-style is going well. */
export function targetLevel(state, topic) {
  const all = evidence(state), recent = l => { const a = all.filter(x => x.topic === topic && x.level === l).slice(-5); return a.length < 2 ? null : a.reduce((s, x) => s + x.score, 0) / a.reduce((s, x) => s + x.marks, 0); };
  let lvl = 1;
  for (let l = 1; l <= 3; l++) if ((recent(l) ?? 0) >= 0.7) lvl = l + 1;
  return lvl;
}
export const matching = (state, f) => available(state).filter(c => (!f.subject || c.subject === f.subject) && (!f.unit || TOPICS[c.topic].unit === f.unit || TOPICS[c.topic].part === f.unit) && (!f.topic || c.topic === f.topic) && (!f.level || c.level === f.level) && (!f.maxMinutes || minutes(c) <= f.maxMinutes) && (f.theory !== false || !c.theory));
/** Mistakes that are due and whose topic is still switched on. */
export function dueNow(state, now = Date.now()) { const on = new Set(available(state).map(c => `${c.typeId}|${c.variantId}`)); return dueReviews(state.reviews || {}, now).filter(r => on.has(`${r.typeId}|${r.variantId}`)); }
export function practice(state, f, rand = Math.random) {
  let pool = matching(state, f);
  const seen = {}; for (const a of state.attempts || []) seen[`${a.typeId}|${a.variantId}|${a.contextId}`] = (seen[`${a.typeId}|${a.variantId}|${a.contextId}`] || 0) + 1;
  pool = pool.map(c => ({ c, r: rand() + (seen[key(c)] || 0) })).sort((a, b) => a.r - b.r).map(x => x.c);
  const out = [], used = {}; let t = 0;
  const limitQ = f.count || 100, limitT = f.minutes || Infinity;
  for (let pass = 0; pass < 6 && out.length < limitQ; pass++) for (const c of pool) {
    if (out.length >= limitQ) break;
    if ((used[c.typeId] || 0) > pass || out.some(o => key(o) === key(c)) || t + minutes(c) > limitT) continue;
    used[c.typeId] = (used[c.typeId] || 0) + 1; t += minutes(c); out.push(c);
  }
  return out;
}
/** Every question that fits the filters, in the order to use them: one of each type before a second one, and the least practised first. */
export function ordered(state, f, rand = Math.random) {
  const seen = {}, turn = {}; for (const a of state.attempts || []) { const k = key(a); seen[k] = (seen[k] || 0) + 1; }
  const list = matching(state, f).map(c => ({ c, r: rand() + (seen[key(c)] || 0) })).sort((a, b) => a.r - b.r); for (const x of list) x.t = turn[x.c.typeId] = (turn[x.c.typeId] ?? -1) + 1;
  return list.sort((a, b) => a.t - b.t || a.r - b.r).map(x => x.c);
}
/** Mistakes that are due, as catalogue entries, as many as fit in the time. */
export function dueItems(state, now, limit, pool = available(state)) {
  const items = []; let t = 0;
  for (const r of dueReviews(state.reviews || {}, now)) {
    const c = pool.find(c => c.typeId === r.typeId && c.variantId === r.variantId);
    if (!c || t + minutes(c) > limit) continue;
    // First return is the same question; later ones use new numbers.
    items.push({ ...c, contextId: r.stage === 0 ? r.contextId : c.contextId, seed: r.stage === 0 ? r.seed : undefined, review: true }); t += minutes(c);
  }
  return items;
}
/** 20 minutes: mistakes that are due, then the weakest and least-tried topics at the right level. */
export function whatNow(state, now = Date.now(), budget = 20, rand = Math.random) {
  const pool = available(state), items = dueItems(state, now, budget * 0.7, pool), why = []; let t = items.reduce((n, c) => n + minutes(c), 0);
  if (items.length) why.push(`${items.length} mistake${items.length > 1 ? 's' : ''} due for another go`);
  const stats = topicStats(state), names = [];
  const topics = [...new Set(pool.map(c => c.topic))].map(k => ({ k, p: (stats[k].strength ?? 0.45) + Math.min(stats[k].tries, 6) * 0.02 - worth(k).size * 0.15 + rand() * 0.12 })).sort((a, b) => a.p - b.p);
  const lastSubject = []; 
  for (let round = 0; round < 4 && t < budget - 1; round++) for (const { k } of topics) {
    if (round === 0 && lastSubject.filter(s => s === TOPICS[k].subject).length >= 1) continue; // mix subjects first
    const lvl = targetLevel(state, k);
    const c = pool.filter(c => c.topic === k && t + minutes(c) <= budget && !items.some(i => i.typeId === c.typeId))
      .map(c => ({ c, d: Math.abs(c.level - lvl) + rand() * 0.6 + (c.theory ? 0.2 : 0) })).sort((a, b) => a.d - b.d)[0];
    if (!c) continue;
    items.push(c.c); lastSubject.push(TOPICS[k].subject); t += minutes(c.c); if (!names.includes(TOPICS[k].name)) names.push(TOPICS[k].name);
    if (t >= budget - 1) break;
  }
  if (names.length) why.push(`practice on ${names.slice(0, 3).join(', ')}`);
  return { items, minutes: t, why };
}
/** Turn catalogue entries into real questions. Anything that fails its check is dropped. */
export const realise = items => items.map(c => build(c.typeId, c.variantId, c.contextId, c.seed ?? randomSeed())).filter(Boolean);

const refs = (...pre) => Object.keys(ALL_TOPICS).filter(k => pre.some(p => k.startsWith(p)));
const PURE = refs('pure:'), CORE = refs('further:'), CS1 = refs('cs:4.1.', 'cs:4.2.', 'cs:4.3.', 'cs:4.4.', 'cs:4.13'), CS2 = refs('cs:4.5.', 'cs:4.6.', 'cs:4.7.', 'cs:4.8', 'cs:4.9.', 'cs:4.10', 'cs:4.11', 'cs:4.12');
export const PAPERS = [
  { id: '9MA0/01', subject: 'maths', name: 'Maths Paper 1: Pure', minutes: 120, sections: [{ name: 'Pure Mathematics', marks: 100, long: 4, topics: PURE }] },
  { id: '9MA0/02', subject: 'maths', name: 'Maths Paper 2: Pure', minutes: 120, sections: [{ name: 'Pure Mathematics', marks: 100, long: 4, topics: PURE }] },
  { id: '9MA0/03', subject: 'maths', name: 'Maths Paper 3: Statistics and Mechanics', minutes: 120, sections: [{ name: 'Section A: Statistics', marks: 50, long: 2, topics: refs('stats:') }, { name: 'Section B: Mechanics', marks: 50, long: 2, topics: refs('maths:') }] },
  { id: '9FM0/01', subject: 'further', name: 'Further Maths Paper 1: Core Pure 1', minutes: 90, sections: [{ name: 'Core Pure', marks: 75, long: 4, topics: CORE }] },
  { id: '9FM0/02', subject: 'further', name: 'Further Maths Paper 2: Core Pure 2', minutes: 90, sections: [{ name: 'Core Pure', marks: 75, long: 4, topics: CORE }] },
  { id: '9FM0/3C', subject: 'further', name: 'Further Mechanics 1', minutes: 90, sections: [{ name: 'Further Mechanics 1', marks: 75, long: 4, topics: refs('fm1:') }] },
  { id: '9FM0/3D', subject: 'further', name: 'Decision Mathematics 1', minutes: 90, sections: [{ name: 'Decision Mathematics 1', marks: 75, long: 4, topics: refs('d1:') }] },
  { id: '7517/1', subject: 'cs', name: 'Computer Science Paper 1 (on screen)', minutes: 150, sections: [{ name: 'Section A: Theory', marks: 40, long: 2, topics: CS1 }, { name: 'Section B: Programming', marks: 12, use: 'B', topics: CS1 }, { name: 'Section C: Skeleton program', marks: 14, use: 'C', topics: CS1 }, { name: 'Section D: Changing the program', marks: 34, use: 'D', topics: CS1 }], note: 'Sections C and D use one of three original skeleton programs. AQA releases the real one before the exam, so practise with that too.' },
  { id: '7517/2', subject: 'cs', name: 'Computer Science Paper 2', minutes: 150, sections: [{ name: 'Paper 2', marks: 100, long: 4, topics: CS2 }] }
];
/** How many of a paper's specification points can appear, with the topics that are switched on. */
export function coverage(state, paper, all) { const off = new Set(all ? [] : state.notTaught || []), t = [...new Set(paper.sections.flatMap(x => x.topics))]; return { on: t.filter(k => TOPICS[k] && !off.has(k)).length, total: t.length }; }
/** A long question, like the ones that carry most of the marks in the real papers. */
export const LONG = 8;
/** The level of the A* questions. */
export const TOP = 4;
/** Choose questions adding to exactly `target` marks, with as many different types as possible. `top` puts the A* questions first. The first `long` of them are long questions on different topics, if there are enough. At most two are essays. */
export function exactMarks(pool, target, rand = Math.random, long = 0, top = false) {
  for (let go = 0; go < 60; go++) {
    const order = pool.map(c => ({ c, r: rand() - (c.level >= 3 ? 0.25 : 0) - (top && c.level >= TOP ? 2 : 0) + (c.theory ? 0.1 : 0) })).sort((a, b) => a.r - b.r).map(x => x.c), out = [], types = {}, vars = new Set(), first = new Set(), essays = { n: 0 }, essay = c => c.theory && !c.section && c.marks >= LONG; let left = target;
    for (const c of order) { if (out.length >= long) break; if (c.marks < LONG || c.marks > left * .6 || types[c.typeId] || first.has(c.topic) || (essay(c) && essays.n > 1)) continue; if (essay(c)) essays.n++; out.push(c); first.add(c.topic); vars.add(`${c.typeId}|${c.variantId}`); types[c.typeId] = 1; left -= c.marks; }
    for (let cap = 1; cap <= 4 && left; cap++) for (const c of order) {
      const vk = `${c.typeId}|${c.variantId}`;
      if (c.marks > left || vars.has(vk) || (types[c.typeId] || 0) >= cap) continue;
      if (left - c.marks !== 0 && left - c.marks < 2) continue;
      if (essay(c) && essays.n > 1) continue; if (essay(c)) essays.n++;
      out.push(c); vars.add(vk); types[c.typeId] = (types[c.typeId] || 0) + 1; left -= c.marks;
      if (!left) break;
    }
    if (!left) return out;
  }
  return null;
}
/** How the marks of a normal mock are split over the four levels. An A* needs about 80 to 85% of the marks in the real exams, so about a fifth of a paper is for the best answers only. This is an estimate: the exam boards do not publish a split. */
export const MIX = { 1: 0.1, 2: 0.3, 3: 0.4, 4: 0.2 };
/** The marks to aim at for each level. Where a level has too few questions, the other levels share the rest. */
export function levelMarks(pool, target) {
  const has = {}, seen = new Set(), want = {}; for (const c of pool) { const k = `${c.typeId}|${c.variantId}`; if (!seen.has(k)) { seen.add(k); has[c.level] = (has[c.level] || 0) + c.marks; } }
  let left = target, open = Object.keys(MIX).filter(l => has[l]);
  while (open.length && left > 1e-9) { const all = open.reduce((n, l) => n + MIX[l], 0), share = left; left = 0; for (const l of open) { const w = (want[l] || 0) + share * MIX[l] / all; want[l] = Math.min(w, has[l]); left += w - want[l]; } open = open.filter(l => want[l] < has[l]); }
  return want;
}
/** Questions for a normal mock: exactly `target` marks, close to the split of levels in MIX, with `long` long questions on different topics, and as few repeats of a type as possible. */
export function mixedMarks(pool, target, rand = Math.random, long = 0) {
  const want = levelMarks(pool, target), levels = Object.keys(want), essay = c => c.theory && !c.section && c.marks >= LONG; let best = null, off = Infinity;
  for (let go = 0; go < 60 && off > target * 0.1; go++) {
    const order = pool.map(c => ({ c, r: rand() + (c.theory ? 0.1 : 0) })).sort((a, b) => a.r - b.r).map(x => x.c), room = { ...want }, out = [], types = {}, vars = new Set(), first = new Set(); let left = target, essays = 0;
    const fits = (c, cap) => c.marks <= left && left - c.marks !== 1 && !vars.has(`${c.typeId}|${c.variantId}`) && (types[c.typeId] || 0) < cap && !(essay(c) && essays > 1);
    const take = c => { out.push(c); vars.add(`${c.typeId}|${c.variantId}`); types[c.typeId] = (types[c.typeId] || 0) + 1; room[c.level] -= c.marks; left -= c.marks; if (essay(c)) essays++; };
    // Long questions first, from the level that has the most marks left, because most of them are hard.
    while (out.length < long) { const ok = order.filter(c => c.marks >= LONG && c.marks <= left * 0.6 && !first.has(c.topic) && fits(c, 1)); if (!ok.length) break; const c = ok.find(c => c.marks <= room[c.level]) || ok.reduce((a, b) => (room[b.level] - b.marks > room[a.level] - a.marks ? b : a)); take(c); first.add(c.topic); }
    for (let cap = 1; left && cap <= 4;) { let c; for (const l of levels.sort((a, b) => room[b] - room[a])) if ((c = order.find(c => c.level === +l && c.marks <= room[l] + 2 && fits(c, cap)))) break; c ||= order.find(c => fits(c, cap)); if (c) take(c); else cap++; }
    if (left) continue; const d = levels.reduce((n, l) => n + Math.abs(room[l]), 0); if (d < off) { off = d; best = out; }
  }
  return best;
}
/** Build a mock. Sections with no questions yet are left out and the time is cut to match.
 *  With `top` every question is an A* question. A section that does not have enough of them is filled up with Exam-style ones, and `filled` names it. */
export function mock(state, paperId, rand = Math.random, all = false, top = false) {
  const paper = PAPERS.find(p => p.id === paperId), pool = available(all ? { ...state, notTaught: [] } : state), full = paper.sections.reduce((s, x) => s + x.marks, 0);
  const sections = [], programs = [...new Set(pool.map(c => c.program).filter(Boolean))].map(p => [rand(), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  // Sections C and D ask about the same program, so use one that has enough questions for both.
  const forSection = (s, prog) => pool.filter(c => s.topics.includes(c.topic) && c.section === s.use && (!c.program || c.program === prog) && (!top || c.level >= TOP - 1)), uses = paper.sections.filter(s => 'CD'.includes(s.use || '-'));
  const program = programs.find(p => uses.every(s => exactMarks(forSection(s, p), s.marks, rand))) ?? programs[0];
  for (const s of paper.sections) {
    // The choice is random and can end in a dead end, so try again a few times.
    const from = forSection(s, program), best = from.filter(c => c.level >= TOP); let picked;
    if (top && best.reduce((n, c) => n + c.marks, 0) >= s.marks) for (let go = 0; go < 4 && !picked; go++) picked = exactMarks(best, s.marks, rand, s.long);
    if (!top) picked = mixedMarks(from, s.marks, rand, s.long);
    for (let go = 0; go < 12 && !picked; go++) picked = exactMarks(from, s.marks, rand, s.long, top);
    if (!picked) continue;
    const qs = realise(picked).sort((a, b) => a.level - b.level || a.marks - b.marks);
    if (qs.reduce((n, q) => n + q.marks, 0) === s.marks) sections.push({ name: s.name, marks: s.marks, questions: qs });
  }
  if (!sections.length) return null;
  const marks = sections.reduce((n, s) => n + s.marks, 0);
  const questions = sections.flatMap(s => s.questions), low = s => s.questions.some(q => q.level < TOP);
  return { paper, sections, marks, minutes: Math.round(paper.minutes * marks / full), complete: marks === full, questions, ...(top ? { top: questions.filter(q => q.level >= TOP).reduce((n, q) => n + q.marks, 0), filled: sections.filter(low).map(s => s.name) } : {}) };
}
