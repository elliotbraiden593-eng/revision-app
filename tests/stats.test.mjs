// The numbers of the Progress page, each compared with a plain count of the same results.
import test from 'node:test'; import assert from 'node:assert/strict';
import * as S from '../js/core/stats.js';
import { CATALOGUE, SUBJECTS, TOPICS } from '../js/core/registry.js';
import { PAPERS } from '../js/core/plan.js';
import { addDays, dayStart } from '../js/core/schedule.js';

const NOW = new Date(2027, 0, 6, 16).getTime(), D = 864e5, a = (topic, score, marks, ago, level = 3, x = {}) => ({ at: NOW - ago * D, topic, level, marks, score, hints: 0, sec: 90, mode: 'practice', ...x });
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, some = n => Array.from({ length: n }, () => { const c = CATALOGUE[Math.floor(rnd() * CATALOGUE.length)]; return a(c.topic, Math.floor(rnd() * (c.marks + 1)), c.marks, rnd() * 400, c.level, { sec: rnd() < .1 ? undefined : Math.round(rnd() * 500) }); }).sort((x, y) => x.at - y.at);
const state = attempts => ({ attempts, scores: [], notTaught: [] }), topic = 'pure:8.5';

test('progress: totals, time and subjects', () => {
  const L = some(800), t = S.totals(L); assert.equal(t.n, 800); assert.equal(t.right + t.wrong, 800); assert.equal(t.right, L.filter(x => x.score === x.marks).length); assert.equal(t.share, L.reduce((n, x) => n + x.score, 0) / L.reduce((n, x) => n + x.marks, 0)); assert.equal(t.sec, L.reduce((n, x) => n + (x.sec || 0), 0));
  assert.equal(Object.keys(SUBJECTS).reduce((n, k) => n + S.totals(L.filter(x => S.subjectOf(x) === k)).n, 0), 800); assert.deepEqual(S.totals([]), { n: 0, right: 0, wrong: 0, score: 0, marks: 0, sec: 0, share: null });
});
test('progress: the chosen time', () => { const L = [0, .6, .7, 5.9, 6.6, 6.7, 29, 30, 89, 90, 400].map(d => a(topic, 1, 2, d)); for (const [days] of S.RANGES) { const from = days ? new Date(2027, 0, 6 - days + 1).getTime() : 0; assert.equal(S.within(L, days, NOW).length, L.filter(x => x.at >= from).length, String(days)); } });
test('progress: every result is in exactly one step of the charts', () => {
  const L = some(1200); for (const [days, unit] of [[7, 'day'], [30, 'week'], [90, 'week'], [0, 'month']]) { const o = S.overTime(L, days, NOW), w = S.within(L, days, NOW); assert.equal(o.unit, unit); assert.equal(o.steps.reduce((n, s) => n + s.all.n, 0), w.length); assert.equal(o.steps.reduce((n, s) => n + s.all.score, 0), w.reduce((n, x) => n + x.score, 0)); for (const s of o.steps) { const mine = w.filter(x => x.at >= s.start && x.at < s.end); assert.equal(s.all.n, mine.length); for (const k of Object.keys(SUBJECTS)) assert.equal(s.by[k].n, mine.filter(x => S.subjectOf(x) === k).length); } for (let i = 1; i < o.steps.length; i++) assert.equal(o.steps[i].start, o.steps[i - 1].end); }
  assert.equal(S.overTime(L, 7, NOW).steps.length, 7); assert.deepEqual(S.overTime([], 30, NOW).steps, []); const one = S.overTime([a(topic, 1, 2, 0)], 30, NOW); assert.equal(one.steps.filter(s => s.all.n).length, 1); assert.equal(one.steps[0].all.share, null, 'no results is not 0%');
});
test('progress: days in a row', () => {
  const on = (...ds) => S.streak(ds.map(d => a(topic, 1, 1, d)), NOW); assert.deepEqual(on(), { now: 0, best: 0, today: false }); assert.deepEqual(on(0, 0, 1, 2), { now: 3, best: 3, today: true }); assert.deepEqual(on(1, 2), { now: 2, best: 2, today: false }, 'today is not over yet'); assert.equal(on(2, 3).now, 0); assert.deepEqual(on(0, 5, 6, 7, 8), { now: 1, best: 4, today: true });
  const spring = new Date(2027, 2, 30, 12).getTime(), L = [0, 1, 2, 3, 4].map(k => ({ ...a(topic, 1, 1, 0), at: addDays(spring, -k) + 6e6 })); assert.equal(S.streak(L, spring).now, 5, 'over the change of the clocks');
});
test('mastery: easy questions or only a few are never enough', () => {
  const m = L => S.masteryOf(topic, L, NOW), many = (n, share, level, days = 4) => Array.from({ length: n }, (_, i) => a(topic, 5 * share, 5, i % days, level)); assert.deepEqual([m([]).value, m([]).group], [0, 'none']);
  assert.ok(m(many(1, 1, 1)).value < 20); assert.ok(m(many(40, 1, 1)).value <= 55, 'only Foundation'); assert.notEqual(m(many(40, 1, 1)).group, 'strong'); assert.ok(m(many(40, 1, 2)).value <= 75, 'only Standard'); assert.equal(m(many(3, 1, 3)).group === 'mastered', false); assert.equal(m(many(12, 1, 3)).group, 'mastered'); assert.equal(m(many(12, 1, 3, 1)).group, 'strong', 'all on one day'); assert.deepEqual(m(many(12, 1, 3, 1)).missing, ['practice on another day']); assert.ok(m([...many(30, 1, 1), ...many(2, 1, 3)]).value <= 84);
});
test('mastery: better, more, more even and more recent results give more', () => {
  const m = L => S.masteryOf(topic, L, NOW).value, L = (n, share, ago = 0, level = 3) => Array.from({ length: n }, (_, i) => a(topic, 10 * share, 10, ago + i % 3, level)); let last = -1; for (const s of [0, .2, .4, .6, .8, 1]) { const v = m(L(10, s)); assert.ok(v > last); last = v; } last = 0; for (const n of [1, 2, 4, 8]) { const v = m(L(n, 1)); assert.ok(v > last, String(n)); last = v; }
  assert.ok(m(L(10, .9)) > m(L(10, .9, 60))); assert.ok(m(L(10, .9, 60)) > m(L(10, .9, 150))); assert.ok(m([1, .4, 1, .4, 1, .4].map((s, i) => a(topic, 10 * s, 10, i))) < m([.7, .7, .7, .7, .7, .7].map((s, i) => a(topic, 10 * s, 10, i))));
  for (let i = 0; i < 300; i++) { const x = S.masteryOf(topic, some(1 + i % 20).map(q => ({ ...q, topic })), NOW); assert.ok(x.value >= 0 && x.value <= 100 && Number.isInteger(x.value)); assert.ok(x.group !== 'none'); }
});
test('mastery: every topic can be mastered with its own questions', () => { for (const k of Object.keys(TOPICS)) { const qs = CATALOGUE.filter(c => c.topic === k).sort((x, y) => y.level - x.level), L = Array.from({ length: 36 }, (_, i) => a(k, qs[i % qs.length].marks, qs[i % qs.length].marks, i % 3, qs[i % qs.length].level)); assert.equal(S.masteryOf(k, L, NOW).group, 'mastered', k); } });
test('mastery: groups and lists', () => { const s = state(some(1500)), M = S.mastery(s, NOW); assert.equal(Object.keys(M).length, Object.keys(TOPICS).length); for (const sub of ['', ...Object.keys(SUBJECTS)]) assert.equal(S.groupCounts(M, sub).reduce((n, g) => n + g.n, 0), Object.values(TOPICS).filter(t => !sub || t.subject === sub).length); const { best, weakest } = S.bestAndWeakest(M, 'maths'); assert.equal(best.length, 5); assert.ok(best.at(-1).value >= weakest[0].value); assert.ok(!best.some(x => weakest.includes(x))); });
test('readiness: an indication from real results only', () => {
  const s = state(some(19).map(x => ({ ...x, topic }))); assert.equal(S.readiness(s, 'maths', undefined, NOW).value, null); assert.equal(S.readiness(s, 'maths', undefined, NOW).missing, 1); assert.equal(S.readiness(s, 'cs', undefined, NOW).missing, 20);
  const all = []; for (const k of Object.keys(TOPICS).filter(k => TOPICS[k].subject === 'maths')) for (let i = 0; i < 12; i++) all.push(a(k, 10, 10, i % 3, 4)); const t = state(all), v = () => S.readiness(t, 'maths', undefined, NOW), none = v(); assert.equal(none.cover, 1); assert.equal(none.mock, null); assert.ok(none.value > 70 && none.value <= 75, 'without a mock it stays at 75 or less');
  const mock = (got, ago, x = {}) => ({ id: `m${ago}`, at: NOW - ago * D, title: PAPERS[0].name, practice: false, marked: 10, n: 10, got, max: 100, minutes: 120, used: 100, seen: [], ...x }); t.scores = [mock(100, 1, { practice: true }), mock(100, 2, { title: PAPERS[7].name })]; assert.equal(v().mock, null, 'practice mode and other subjects do not count'); t.scores.push(mock(80, 3), mock(60, 4), mock(70, 5), mock(0, 50)); assert.ok(Math.abs(v().mock - .7) < 1e-9); assert.equal(v().mocks, 3); assert.equal(v().value, Math.round(100 * (.6 * none.know + .15 + .25 * .7)));
  assert.deepEqual(S.mockScores(t, { subject: 'maths' }, NOW).map(m => m.id), ['m50', 'm5', 'm4', 'm3', 'm1']); t.scores.push(mock(10, 2.5, { top: true })); assert.ok(Math.abs(v().mock - .7) < 1e-9, 'a mock with only A* questions does not count'); assert.equal(S.mockScores(t, { subject: 'maths', top: true }, NOW).length, 1); t.scores.pop(); assert.equal(S.mockScores(t, { days: 7 }, NOW).length, 5); assert.equal(dayStart(NOW) <= NOW, true);
});
