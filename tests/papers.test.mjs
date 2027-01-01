// The past paper log: what counts, what the marks show, and how the plan uses them. And the "Learn it" pages: every one complete.
import test from 'node:test'; import assert from 'node:assert/strict';
import * as P from '../js/core/papers.js'; import * as L from '../js/core/learn.js'; import * as Plan from '../js/core/planner.js';
import { evidence, topicStats, PAPERS, whatNow } from '../js/core/plan.js'; import { readiness, mastery } from '../js/core/stats.js';
import { TOPICS, CATALOGUE } from '../js/core/registry.js'; import { lostByReason } from '../js/core/mistakes.js'; import katex from '../vendor/katex/katex.js';

import { PAST, pastPaper, pastRows } from '../js/core/pastpapers.js'; import { boundariesOf, gradeFor } from '../js/core/boundaries.js'; import * as C from '../js/core/paperclock.js';
const NOW = new Date(2027, 0, 6, 16).getTime(), row = (n, topic, marks, got, why = '') => ({ n, topic, marks, got, why });
const paper = (qs, x = {}) => ({ ...P.newPaper({ paper: '9MA0/01', name: 'June 2023', date: '2027-01-04', timed: true, ...x }, NOW), qs });
const state = papers => ({ attempts: [], reviews: {}, notTaught: [], mistakes: [], reports: [], approved: {}, scores: [], mocks: [], papers, cards: { seen: {}, own: [], round: null }, planner: { ...Plan.freshPlanner(), prefs: { ...Plan.defaultPrefs(), subjects: ['maths'] } } });
const A = 'pure:7.1', B = 'pure:8.5';

test('papers: numbers of the questions go on by themselves', () => { const next = l => P.nextNumber(l.map(n => ({ n }))); assert.equal(next([]), '1'); assert.equal(next(['1', '2']), '3'); assert.equal(next(['7a']), '7b'); assert.equal(next(['12']), '13'); assert.equal(next(['Q4 (ii)']), ''); });
test('papers: only finished rows with possible marks count', () => {
  const p = paper([row('1', A, 5, 3), row('2', A, 6, null), row('3', '', 6, 6), row('4', B, 4, 5), row('5', B, null, 0), row('6', B, 4, 4)]), t = P.totals(p);
  assert.deepEqual([t.n, t.open, t.max, t.got, t.full, t.whole], [2, 4, 9, 7, 100, false]); assert.match(P.rowProblem(p.qs[3]), /more marks/); assert.equal(P.rowProblem(p.qs[1]), ''); assert.deepEqual(P.byTopic([p]).map(x => [x.topic, x.lost, x.max]), [[A, 2, 5], [B, 0, 4]]);
});
test('papers: every paper has topics and its real number of marks', () => { for (const x of PAPERS) { const p = { paper: x.id }; assert.ok(P.topicsOf(p).size > 5, x.id); assert.ok([75, 80, 100].includes(P.fullMarks(p)), `${x.id} ${P.fullMarks(p)}`); } });
test('papers: reasons, whole papers and order', () => {
  const p = paper([row('1', A, 10, 4, 'method'), row('2', B, 10, 8, 'slip'), row('3', B, 5, 5, 'time')]), r = lostByReason(P.losses([p])); assert.equal(r.total, 8); assert.deepEqual(r.rows.filter(x => x.marks).map(x => [x.key, x.marks]), [['method', 6], ['slip', 2]]);
  assert.equal(P.scored([p]).length, 0, 'a quarter of a paper says nothing about the whole'); const big = paper(Array.from({ length: 10 }, (_, i) => row(String(i), A, 9, 6)), { date: '2027-01-02' }); assert.deepEqual(P.scored([p, big]).map(x => [x.got, x.max]), [[60, 90]]); assert.deepEqual(P.listed([big, p]).map(x => x.date), ['2027-01-04', '2027-01-02']);
});
test('papers: lost marks lead the plan to the topic, with the reason', () => {
  const s = state([paper([row('1', A, 12, 2, 'method')])]), text = JSON.stringify(Plan.needs(s, s.planner.prefs, NOW).find(x => x.topic === A).why); assert.match(text, /10 of 12 marks lost in real papers/);
  assert.equal(evidence(s).length, 1); assert.ok(topicStats(s)[A].max === 12 && topicStats(s)[A].got === 2); const none = state([]); assert.equal(evidence(none), none.attempts, 'nothing changes without papers'); assert.ok(whatNow);
  Plan.refresh(s, NOW, true); assert.ok(s.planner.tasks.some(t => t.topics?.includes(A) || t.topic === A), 'the topic is in the plan'); s.papers = []; assert.doesNotMatch(JSON.stringify(Plan.needs(s, s.planner.prefs, NOW)), /real papers/);
});
test('papers: a whole paper in exam time counts for readiness, others do not', () => {
  const qs = Array.from({ length: 10 }, () => row('1', A, 10, 7)), v = x => { const s = state([paper(qs, x)]); return readiness(s, 'maths', NOW); }; const c = CATALOGUE.find(c => c.topic === A);
  const s = state([paper(qs)]); for (let i = 0; i < 40; i++) s.attempts.push({ at: NOW - 1000 * i - 9e6, topic: A, typeId: c.typeId, variantId: c.variantId, contextId: c.contextId, level: 2, marks: 5, score: 4, hints: 0, sec: 9, mode: 'practice' }); assert.ok(Math.abs(readiness(s, 'maths', NOW).mock - 0.7) < 1e-9); s.papers[0].timed = false; assert.equal(readiness(s, 'maths', NOW).mock, null); assert.ok(v()); assert.ok(mastery);
});
test('papers: a damaged backup cannot bring in anything strange', () => {
  const ok = paper([row('1', A, 5, 3, 'slip')]); assert.deepEqual(P.cleanPapers(JSON.parse(JSON.stringify([ok]))), [ok]);
  for (const bad of [null, 5, {}, { ...ok, id: '<b>' }, { ...ok, paper: 'x' }, { ...ok, date: '2027-13-01' }, { ...ok, at: 'now' }]) assert.equal(P.cleanPaper(bad), null);
  const odd = P.cleanPaper({ ...ok, name: 'x'.repeat(999), extra: 1, qs: [{ n: 5, topic: '__proto__', marks: 1e9, got: -1, why: 'x', html: '<b>' }, null, ...Array(200).fill(row('1', A, 1, 1))] }); assert.equal(odd.name.length, 40); assert.deepEqual(odd.qs[0], { n: '', topic: '', marks: null, got: null, why: '' }); assert.equal(odd.qs.length, 80); assert.ok(!('extra' in odd)); assert.deepEqual(P.cleanPapers('x'), []);
});

test('learn: every topic that starts switched off has a complete page', async () => {
  assert.equal(L.LEARN.length, Object.values(TOPICS).filter(t => t.off).length); const maths = s => { for (const m of s.replace(/<pre[\s\S]*?<\/pre>/g, '').matchAll(/\$([^$]+)\$/g)) katex.renderToString(m[1], { throwOnError: true }); assert.equal(s.replace(/<pre[\s\S]*?<\/pre>/g, '').split('$').length % 2, 1, `an open $ in: ${s}`); const open = (s.match(/<(code|pre|b)\b/g) || []).length; assert.equal(open, (s.match(/<\/(code|pre|b)>/g) || []).length, s); };
  for (const k of L.LEARN) {
    const l = await L.lesson(k); assert.ok(l, `${k} has no page`); const words = l.body.map(b => b.text || b.items.join(' ')).join(' ').split(/\s+/).length; assert.ok(words >= 45 && words <= 330, `${k}: ${words} words`); assert.ok(l.avoid, `${k}: no mistake to avoid`);
    for (const b of l.body) (b.items || [b.text]).forEach(maths); maths(l.avoid); l.steps.forEach(maths);
    const eg = L.example(l); assert.ok(eg && eg.topic === k, `${k}: example`); assert.ok(eg.work || eg.solution.length, `${k}: no working`); assert.equal(!!l.steps.length, !!l.mark, k); if (l.mark) { assert.equal(L.stepsFor(l, eg).length, l.steps.length, `${k}: the written steps belong to another version of the example (${L.print(eg)})`); assert.ok(l.steps.length >= 4, k); }
    for (const seed of [1, 909, 77777]) { const qs = L.easy(l, eg, seed); assert.equal(qs.length, 3, `${k}: questions`); assert.equal(new Set([eg, ...qs].map(L.print)).size, 4, `${k}: the same question twice`); for (const q of qs) assert.ok(q.topic === k && q.level <= (k === 'maths:9.1b' ? 3 : 2) && q.parts.some(p => p.answer.kind !== 'self'), `${k}: ${q.typeId}`); }
  }
});
test('learn: written steps are not shown for another version', async () => { const l = await L.lesson('cs:4.1.1.16'), e = L.example(l); for (let i = 0; i < 20; i++) assert.notEqual(L.print(L.another(l, e)), L.print(e)); assert.equal(L.stepsFor(l, L.example(l, 500)).length, 0); assert.equal(await L.lesson('pure:7.1'), null); assert.equal(L.canLearn('pure:7.1'), false); });
test('past papers: every one has all its marks, once each, on topics that can come up in it', () => {
  assert.equal(PAST.length, 66); assert.equal(PAST.reduce((n, x) => n + x.qs.length, 0), 2036, 'no question is dropped because its topic does not exist'); assert.equal(new Set(PAST.map(x => x.id)).size, PAST.length); assert.equal(new Set(PAST.map(x => x.paper + x.name)).size, PAST.length);
  for (const x of PAST) { const all = P.topicsOf(x); assert.equal(x.qs.reduce((n, q) => n + q.marks, 0), P.fullMarks(x), x.id); assert.equal(new Set(x.qs.map(q => q.n)).size, x.qs.length, x.id); assert.ok(x.qs.length <= P.MOST.rows && x.name.length <= P.MOST.name, x.id);
    for (const q of x.qs) assert.ok(all.has(q.topic) && q.marks > 0 && q.marks <= P.MOST.marks && q.n.length <= P.MOST.n && /^[SM]?\d/.test(q.n), `${x.id} ${q.n}`); let last = 0; for (const q of x.qs.filter(q => q.n[0] !== 'M')) { const n = parseInt(q.n.replace(/^S/, ''), 10); assert.ok(n === last || n === last + 1, `${x.id}: question ${last + 1} is missing`); last = n; } }
  for (const p of PAPERS) assert.ok(PAST.filter(x => x.paper === p.id).length >= 7, p.id); for (const x of PAST.filter(x => x.paper === '9MA0/03' && x.links.length > 2)) for (const k of 'SM') assert.equal(x.qs.filter(q => q.n[0] === k).reduce((n, q) => n + q.marks, 0), 50, `${x.id} ${k}`);
});
test('past papers: the links only go to the exam boards, each file once', () => { const all = PAST.flatMap(x => x.links.map(l => l[1])); assert.equal(all.length, 146); assert.equal(new Set(all).size, all.length); for (const u of all) assert.match(u, /^https:\/\/(qualifications\.pearson\.com|filestore\.aqa\.org\.uk|cdn\.sanity\.io\/files\/p28bar15\/green)\/[\w./-]+\.pdf$/i); });
test('past papers: a paper from the list counts nothing until the marks are in, and stays the same after cleaning', () => {
  const x = pastPaper('9ma0-03-2024'), p = P.newPaper({ paper: x.paper, name: x.name, from: x.id, date: '2027-01-04', qs: pastRows(x) }, NOW); assert.equal(P.totals(p).max, 0); assert.equal(evidence(state([p])).length, 0); assert.deepEqual(P.cleanPaper(p), p); assert.equal(P.cleanPaper({ ...p, from: '<b>' }).from, undefined);
  assert.ok(!('from' in P.cleanPaper(paper([]))), 'older papers do not change'); p.qs.forEach(q => (q.got = q.marks)); assert.ok(P.totals(p).whole); assert.equal(evidence(state([p])).length, p.qs.length); assert.notEqual(pastRows(x)[0], pastRows(x)[0]); assert.equal(pastRows(x)[0].got, null);
});

test('past papers: grade boundaries for every paper except the specimen ones, and the grade for a mark', () => {
  for (const x of PAST) { const b = boundariesOf(x.id); if (/Specimen/.test(x.name)) { assert.equal(b, null); continue; } assert.ok(b?.length === 6, x.id); const l = b.filter(v => v !== null), old = x.paper.startsWith('9') && /2019|2020/.test(x.name); assert.equal(l.length, old ? 5 : 6, x.id); assert.equal(b[0] === null, old, x.id); assert.ok(l.every((v, i) => Number.isInteger(v) && v > 0 && v < P.fullMarks(x) && (!i || v < l[i - 1])), x.id); }
  const g = m => gradeFor('9ma0-01-2025', m); assert.deepEqual([88, 87, 74, 73, 24, 23, 0].map(m => g(m).grade), ['A*', 'A', 'A', 'B', 'E', 'U', 'U']); assert.deepEqual([g(87).next, g(87).need, g(23).next, g(23).need, g(100).next], ['A*', 1, 'E', 1, '']);
  assert.deepEqual(gradeFor('9ma0-01-2019', 90), { grade: 'A', next: '', need: 0, top: true }); assert.deepEqual(gradeFor('9ma0-01-2019', 50), { grade: 'B', next: 'A', need: 6, top: false }); assert.equal(gradeFor('7517-1-sqp', 50), null); assert.equal(gradeFor(undefined, 50), null);
});
test('past papers: the clock goes on when the app is closed, and stops in a break', () => {
  const p = P.newPaper({ paper: '9MA0/01', from: '9ma0-01-2025' }, NOW), c = C.newClock(p, NOW), M = 60000; assert.equal(C.left(c, NOW), 120 * M); assert.equal(C.left(c, NOW + 30 * M), 90 * M); assert.deepEqual(C.pace(c, NOW), { n: '1a', marks: 0, full: 100 }); assert.equal(C.pace(c, NOW + 60 * M).marks, 50); assert.deepEqual(C.pace(c, NOW + 500 * M), { n: pastPaper('9ma0-01-2025').qs.at(-1).n, marks: 100, full: 100 });
  C.pause(c, NOW + 30 * M); assert.equal(C.left(c, NOW + 90 * M), 90 * M); C.resume(c, NOW + 90 * M); assert.equal(C.left(c, NOW + 100 * M), 80 * M); assert.equal(C.clockOf({ paperClock: c, papers: [] }), null, 'the paper was deleted'); assert.equal(C.clockOf({ paperClock: c, papers: [p] }), c); assert.equal(C.clockOf({ papers: [] }), null);
});
