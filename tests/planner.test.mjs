// The revision planner: which topics it chooses and why, how a plan is made and updated, and backups.
import { EXERCISES } from '../js/core/code.js';
import test from 'node:test'; import assert from 'node:assert/strict';
import * as P from '../js/core/planner.js';
import { TOPICS, CATALOGUE } from '../js/core/registry.js';
import { minutes, PAPERS } from '../js/core/plan.js';
import { addDays } from '../js/core/schedule.js';

const NOW = new Date(2027, 0, 6, 16).getTime(), TODAY = '2027-01-06', D = 864e5; // a Wednesday
const fresh = (prefs = {}) => ({ attempts: [], reviews: {}, notTaught: [], mistakes: [], reports: [], approved: {}, cards: { seen: {}, own: [], round: null }, planner: { ...P.freshPlanner(), prefs: { ...P.defaultPrefs(), ...prefs } } });
const one = topic => CATALOGUE.find(c => c.topic === topic && !c.theory);
const did = (s, topic, share, ago, x = {}) => { const c = one(topic); s.attempts.push({ at: NOW - ago * D, topic, typeId: c.typeId, variantId: c.variantId, contextId: c.contextId, level: c.level, marks: 10, score: Math.round(10 * share), hints: 0, sec: 60, mode: 'practice', ...x }); };
const due = (s, c, date) => (s.reviews[`${c.typeId}|${c.variantId}`] = { typeId: c.typeId, variantId: c.variantId, contextId: c.contextId, seed: 1, stage: 0, due: P.timeOf(date) });
const live = s => s.planner.tasks.filter(t => t.status !== 'deleted'), sum = l => l.reduce((n, t) => n + t.minutes, 0);

test('planner: dates', () => {
  assert.equal(P.dateOf(NOW), TODAY); assert.equal(P.weekday(TODAY), 2); assert.equal(P.monday(TODAY), '2027-01-04'); assert.equal(P.monday('2027-01-10'), '2027-01-04'); assert.equal(P.monday('2027-01-04'), '2027-01-04');
  assert.equal(P.plus('2027-02-28', 1), '2027-03-01'); assert.equal(P.plus('2027-03-27', 2), '2027-03-29', 'the clocks change'); assert.equal(P.daysTo('2027-03-20', '2027-04-02'), 13);
  for (const x of ['2027-02-30', '2027-1-1', '', null, 5, '1999-01-01']) assert.equal(P.isDate(x), false);
});
test('planner: the time and the free days are respected', () => {
  const s = fresh({ days: [45, 0, 60, 45, 30, 120, 5], length: 25 }); assert.equal(P.refresh(s, NOW), true);
  for (let d = TODAY; d <= '2027-01-17'; d = P.plus(d, 1)) { const want = s.planner.prefs.days[P.weekday(d)], got = sum(P.tasksOn(s.planner, d)); if (want < 10) assert.equal(got, 0, d); else assert.equal(got, want, d); }
  assert.ok(s.planner.tasks.every(t => t.date >= TODAY && t.date <= '2027-01-17' && t.minutes >= 10 && t.minutes < 35)); const topics = s.planner.tasks.map(t => t.topic).filter(Boolean); assert.equal(new Set(topics).size, topics.length, 'no topic twice');
  for (const k of ['maths', 'further', 'cs']) assert.ok(s.planner.tasks.filter(t => t.subject === k).length >= 3, k);
});
test('planner: only chosen subjects and topics that are switched on', () => {
  const s = fresh({ subjects: ['cs'] }); s.notTaught = Object.keys(TOPICS).filter(k => !k.startsWith('cs:4.6')); P.refresh(s, NOW); assert.ok(live(s).length > 5); assert.ok(live(s).every(t => t.topic.startsWith('cs:4.6')));
  s.notTaught = Object.keys(TOPICS); P.refresh(s, NOW, true); assert.equal(live(s).length, 0, 'nothing is switched on');
});
test('planner: weak topics, old topics, mistakes and mocks come first, with true reasons', () => {
  const s = fresh(), top = () => P.needs(s, s.planner.prefs, NOW), at = k => top().findIndex(x => x.topic === k), why = k => top().find(x => x.topic === k).why.join('. ');
  for (const k of ['pure:8.5', 'pure:6.3', 'pure:4.2', 'pure:2.4']) for (let i = 0; i < 4; i++) did(s, k, k === 'pure:8.5' ? .2 : .9, k === 'pure:6.3' ? 40 : 1, k === 'pure:4.2' ? { mode: 'mock' } : {});
  assert.equal(at('pure:8.5'), 0); assert.match(why('pure:8.5'), /^20% of marks so far/); assert.ok(at('pure:6.3') < at('pure:2.4')); assert.match(why('pure:6.3'), /Last practised 40 days ago/);
  assert.ok(at('pure:4.2') < at('pure:2.4'), 'marks lost in a mock count more'); assert.match(why('pure:3.1'), /^Not tried yet/);
  const before = top().find(x => x.topic === 'pure:2.4').score; s.mistakes.push({ topic: 'pure:2.4' }, { topic: 'pure:2.4' }, { topic: 'pure:2.4', fixed: 1 }); assert.ok(top().find(x => x.topic === 'pure:2.4').score > before); assert.match(why('pure:2.4'), /2 mistakes not fixed yet/);
});
test('planner: a few right answers do not hide a topic, and a higher target asks for harder questions', () => {
  const s = fresh(), score = k => P.needs(s, s.planner.prefs, NOW).find(x => x.topic === k).score; did(s, 'pure:8.5', 1, 0); for (let i = 0; i < 12; i++) did(s, 'pure:6.3', 1, 0); assert.ok(score('pure:8.5') > score('pure:6.3'));
  const a = score('pure:6.3'); s.planner.prefs.targets = { maths: 'A*' }; assert.ok(score('pure:6.3') > a);
});
test('planner: exams', () => {
  const s = fresh({ exams: [{ id: 'e1', paper: '9MA0/03', subject: 'maths', name: '', date: '2027-01-20' }] }), get = (k, d) => P.needs(s, s.planner.prefs, NOW, d).find(x => x.topic === k), stat = PAPERS[2].sections[0].topics.find(k => TOPICS[k]);
  assert.ok(get(stat, TODAY).score > get('pure:8.5', TODAY).score); assert.ok(get(stat, '2027-01-19').score > get(stat, TODAY).score, 'closer counts more'); assert.ok(get(stat, TODAY).why.includes('Maths Paper 3: Statistics and Mechanics on 20 January'));
  assert.equal(get(stat, '2027-01-21'), undefined, 'the only paper with it is over'); assert.ok(get('pure:8.5', '2027-01-21')); s.planner.prefs.exams[0] = { id: 'e1', paper: '', subject: 'cs', name: 'Test', date: '2027-01-08' };
  P.refresh(s, NOW); assert.ok(live(s).filter(t => t.date > '2027-01-08').every(t => !t.why.includes('Test on')), 'a test that is over is not a reason'); assert.ok(live(s).some(t => t.subject === 'cs' && t.why.includes('Test on 8 January')));
});
test('planner: due mistakes and flashcards are planned on the day they are due', () => {
  const s = fresh(), [a, b, c] = ['pure:8.5', 'pure:6.3', 'cs:4.6.4.1'].map(one); due(s, a, '2027-01-02'); due(s, b, TODAY); due(s, c, '2027-01-09'); s.cards.seen['p.none'] = { stage: 1, due: NOW, at: NOW }; P.refresh(s, NOW);
  const m = s.planner.tasks.filter(t => t.kind === 'mistakes'); assert.deepEqual(m.map(t => t.date), [TODAY, '2027-01-09']); assert.ok(m[0].minutes >= Math.min(20, minutes(a) + minutes(b))); assert.ok(!s.planner.tasks.some(t => t.kind === 'cards'), 'an unknown card does not count');
  const items = P.mistakeItems(s, s.planner.prefs, 60, NOW); assert.deepEqual(items.map(i => i.typeId).sort(), [a.typeId, b.typeId].sort()); assert.ok(items.every(i => i.review && i.seed === 1)); assert.equal(P.mistakeItems(s, s.planner.prefs, 1, NOW).length, 1, 'always at least one');
  s.planner.prefs.subjects = ['cs']; assert.equal(P.mistakeItems(s, s.planner.prefs, 60, NOW).length, 0);
});
test('planner: a lot of due mistakes leave time for topics', () => { const s = fresh(); CATALOGUE.filter(c => !c.theory).slice(0, 60).forEach(c => due(s, c, '2027-01-02')); P.refresh(s, NOW); for (const d of [TODAY, '2027-01-07', '2027-01-08']) assert.ok(P.tasksOn(s.planner, d).some(t => t.kind === 'topic') && P.tasksOn(s.planner, d).some(t => t.kind === 'mistakes'), d); });
test('planner: updating once a day keeps everything its owner did', () => {
  const s = fresh(); P.refresh(s, NOW); assert.equal(P.refresh(s, NOW + 36e5), false, 'once a day'); const T = P.tasksOn(s.planner, TODAY), L = P.tasksOn(s.planner, '2027-01-08'), own = P.addTask(s.planner, { date: '2027-01-08', kind: 'own', title: 'Read notes', minutes: 20 }, NOW);
  P.setStatus(s.planner, T[0].id, 'done', NOW); P.report(s.planner, T[1].id, { n: 1, marks: 5, score: 3, sec: 80.4 }, false, NOW); P.moveTask(s.planner, L[0].id, '2027-01-12', NOW); P.setStatus(s.planner, L[1].id, 'deleted', NOW); const kept = [T[0], T[1], L[0], L[1], own].map(t => structuredClone(t));
  assert.equal(P.refresh(s, addDays(NOW, 1) + 6e7), true); for (const t of kept) assert.deepEqual(s.planner.tasks.find(x => x.id === t.id), t); const ids = s.planner.tasks.map(t => t.id); assert.equal(new Set(ids).size, ids.length);
  assert.ok(sum(P.tasksOn(s.planner, '2027-01-08')) <= 45, 'the time of moved and deleted sessions is not filled again'); assert.equal(P.tasksOn(s.planner, '2027-01-08').filter(t => t.auto).length, 0); assert.equal(sum(P.tasksOn(s.planner, '2027-01-12')), 45, 'the plan makes room for a moved session');
  assert.equal(s.planner.tasks.find(t => t.id === T[1].id).did.sec, 80);
});
test('planner: a new plan uses the latest results', () => { const s = fresh({ subjects: ['maths'] }); P.refresh(s, NOW); for (let i = 0; i < 6; i++) did(s, 'pure:2.4', 0, 0); P.refresh(s, addDays(NOW, 1) + 6e7); assert.equal(P.tasksOn(s.planner, '2027-01-07')[0].topic, 'pure:2.4'); assert.match(P.tasksOn(s.planner, '2027-01-07')[0].why, /^0% of marks so far/); });
test('planner: missed sessions, the week and recommended topics', () => {
  const s = fresh(); P.refresh(s, NOW); const T = P.tasksOn(s.planner, TODAY); P.setStatus(s.planner, T[0].id, 'done', NOW); const later = '2027-01-08'; assert.deepEqual(P.missed(s.planner, later).map(t => t.date), [TODAY, '2027-01-07', '2027-01-07']);
  P.setStatus(s.planner, T[1].id, 'skipped', NOW); const w = P.weekStats(s.planner, '2027-01-04'); assert.equal(w.done, 1); assert.equal(w.skipped, 1); assert.equal(w.left, w.all - 2); assert.equal(w.doneMinutes, T[0].minutes);
  const r = P.recommended(s, NOW), planned = new Set(live(s).filter(t => t.status !== 'skipped').map(t => t.topic)); assert.ok(r.length === 5 && r.every(x => !planned.has(x.topic)));
});
test('planner: questions for a topic fit the time and the level', () => {
  const s = fresh(); for (const k of ['pure:8.5', 'maths:8.6', 'cs:4.5.4.1', 'd1:1.4'].filter(k => TOPICS[k])) for (const m of [10, 25, 60]) { const q = P.topicItems(s, k, m), t = q.reduce((n, c) => n + minutes(c), 0); assert.ok(q.length && q.every(c => c.topic === k)); assert.ok(t <= m + 1 || q.length === 1, `${k} ${m}: ${t}`); assert.equal(new Set(q.map(c => `${c.typeId}|${c.variantId}|${c.contextId}`)).size, q.length); }
  for (const k of Object.keys(TOPICS)) assert.ok(P.topicItems(s, k, 10).length, `${k} has a question`); s.notTaught = ['pure:8.5']; assert.equal(P.topicItems(s, 'pure:8.5', 25).length, 0);
});
test('planner: finished mocks and flashcards', () => { const s = fresh(), m = P.addTask(s.planner, { date: TODAY, kind: 'mock', paper: '9MA0/01', subject: 'maths', title: 'x', minutes: 120 }, NOW), c = P.addTask(s.planner, { date: TODAY, kind: 'cards', title: 'Flashcards', minutes: 10 }, NOW); assert.equal(P.plannedMock(s.planner, '9MA0/02', NOW), null); assert.equal(P.plannedMock(s.planner, '9MA0/01', NOW), m); assert.equal(P.cardsDone(s.planner, NOW + D), null); P.cardsDone(s.planner, NOW); assert.equal(c.status, 'done'); });
test('planner: one C# session a week, only when a topic with exercises is switched on', () => {
  const s = fresh({ subjects: ['maths', 'cs'] }), code = () => live(s).filter(t => t.kind === 'code'); P.refresh(s, NOW); const weeks = code().map(t => P.monday(t.date)); assert.ok(weeks.length >= 1); assert.equal(new Set(weeks).size, weeks.length, 'never two in a week');
  P.refresh(s, NOW, true); assert.equal(code().length, weeks.length); for (const t of code()) { assert.equal(t.subject, 'cs'); assert.ok(t.minutes >= 15); }
  s.notTaught = Object.keys(TOPICS).filter(k => k.startsWith('cs:4.1') || k.startsWith('cs:4.2') || k.startsWith('cs:4.3') || k.startsWith('cs:4.4') || k.startsWith('cs:4.5')); P.refresh(s, NOW, true); assert.equal(code().length, 0, 'programming is switched off');
  s.notTaught = []; s.code = Object.fromEntries(EXERCISES.map(x => [x.id, { at: 1, done: 1 }])); P.refresh(s, NOW, true); assert.equal(code().length, 0, 'every exercise is solved');
  const m = fresh({ subjects: ['maths'] }); P.refresh(m, NOW); assert.ok(live(m).every(t => t.kind !== 'code'));
});
test('planner: finished C# exercises count for the C# session of today', () => {
  const s = fresh(), t = P.addTask(s.planner, { kind: 'code', subject: 'cs', title: 'C# practice', date: TODAY, minutes: 15 }, NOW), other = P.addTask(s.planner, { kind: 'code', subject: 'cs', title: 'C# practice', date: P.plus(TODAY, 1), minutes: 15 }, NOW);
  P.codeDone(s.planner, { marks: 3, score: 3, sec: 100 }, NOW); assert.equal(t.status, 'todo'); assert.deepEqual(t.did, { n: 1, marks: 3, score: 3, sec: 100 }); P.codeDone(s.planner, { marks: 5, score: 2, sec: 200.4 }, NOW); assert.equal(t.status, 'done'); assert.deepEqual(t.did, { n: 2, marks: 8, score: 5, sec: 300 });
  assert.equal(P.codeDone(s.planner, { marks: 5, score: 2, sec: 1 }, NOW), null); assert.equal(other.status, 'todo'); assert.equal(P.cleanPlanner(JSON.parse(JSON.stringify(s.planner))).tasks.length, 2);
});
test('planner: a backup is checked', () => {
  const s = fresh({ targets: { maths: 'A*' }, exams: [{ id: 'e1', paper: '9MA0/01', subject: 'maths', name: '', date: '2027-06-01' }, { id: 'e2', paper: '', subject: 'cs', name: 'Test', date: '2027-02-01' }], at: 5 }); P.refresh(s, NOW); P.report(s.planner, s.planner.tasks[0].id, { n: 2, marks: 9, score: 7, sec: 300 }, true, NOW); P.moveTask(s.planner, s.planner.tasks[1].id, '2027-01-09', NOW);
  assert.deepEqual(P.cleanPlanner(JSON.parse(JSON.stringify(s.planner))), s.planner);
  const odd = P.cleanPlanner({ prefs: { subjects: ['x', 'cs', 'constructor'], days: [1e9, -5, 'a'], length: 7, targets: { maths: 'Z', __proto__: 'A' }, exams: [{ paper: 'no', date: '2027-01-01' }, { subject: 'cs', date: 'x' }] }, tasks: [null, 5, { id: '<b>' }, { ...s.planner.tasks.find(t => t.kind === 'topic'), topic: 'none' }, { ...s.planner.tasks[0], status: 'toString' }], off: { x: 5 }, made: 7 });
  assert.deepEqual(odd, { prefs: { subjects: ['cs'], days: [600, 0, 0, 0, 0, 0, 0], length: 25, targets: {}, exams: [], at: 0 }, tasks: [], off: {}, made: '' }); assert.deepEqual(P.cleanPlanner(null), P.freshPlanner());
});
