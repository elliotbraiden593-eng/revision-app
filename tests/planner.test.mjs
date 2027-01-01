// The revision planner: which topics it chooses and why, how a plan is made and updated, and backups.
import { EXERCISES } from '../js/core/code.js';
import test from 'node:test'; import assert from 'node:assert/strict';
import * as P from '../js/core/planner.js';
import { TOPICS, CATALOGUE } from '../js/core/registry.js';
import { minutes, PAPERS } from '../js/core/plan.js';
import { addDays } from '../js/core/schedule.js';
import { topicStats } from '../js/core/plan.js';
import { PAST, pastPaper, pastRows, worth } from '../js/core/pastpapers.js';
import { newPaper } from '../js/core/papers.js';

const NOW = new Date(2027, 0, 6, 16).getTime(), TODAY = '2027-01-06', D = 864e5; // a Wednesday
const fresh = (prefs = {}) => ({ attempts: [], reviews: {}, notTaught: [], mistakes: [], reports: [], approved: {}, cards: { seen: {}, own: [], round: null }, planner: { ...P.freshPlanner(), prefs: { ...P.defaultPrefs(), paper: -1, ...prefs } } });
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
  assert.ok(s.planner.tasks.every(t => t.date >= TODAY && t.date <= '2027-01-17' && t.minutes >= 10 && t.minutes < 35)); const last = {}; for (const t of s.planner.tasks.filter(t => t.topic)) { if (last[t.topic]) assert.ok(P.daysTo(last[t.topic], t.date) >= 7, 'no topic twice in a week'); last[t.topic] = t.date; }
  for (const k of ['maths', 'further', 'cs']) assert.ok(s.planner.tasks.filter(t => t.subject === k).length >= 5, k);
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
test('planner: a lot of due mistakes leave time for topics', () => { const s = fresh(); CATALOGUE.filter(c => !c.theory).slice(0, 60).forEach(c => due(s, c, '2027-01-02')); P.refresh(s, NOW); for (const d of [TODAY, '2027-01-07', '2027-01-08']) assert.ok(P.tasksOn(s.planner, d).some(t => t.topic) && P.tasksOn(s.planner, d).some(t => t.kind === 'mistakes'), d); });
test('planner: updating once a day keeps everything its owner did', () => {
  const s = fresh(); P.refresh(s, NOW); assert.equal(P.refresh(s, NOW + 36e5), false, 'once a day'); const T = P.tasksOn(s.planner, TODAY), L = P.tasksOn(s.planner, '2027-01-08'), own = P.addTask(s.planner, { date: '2027-01-08', kind: 'own', title: 'Read notes', minutes: 20 }, NOW);
  P.setStatus(s.planner, T[0].id, 'done', NOW); P.report(s.planner, T[1].id, { n: 1, marks: 5, score: 3, sec: 80.4 }, false, NOW); P.moveTask(s.planner, L[0].id, '2027-01-12', NOW); P.setStatus(s.planner, L[1].id, 'deleted', NOW); const kept = [T[0], T[1], L[0], L[1], own].map(t => structuredClone(t));
  assert.equal(P.refresh(s, addDays(NOW, 1) + 6e7), true); for (const t of kept) assert.deepEqual(s.planner.tasks.find(x => x.id === t.id), t); const ids = s.planner.tasks.map(t => t.id); assert.equal(new Set(ids).size, ids.length);
  assert.ok(sum(P.tasksOn(s.planner, '2027-01-08')) <= 45, 'the time of moved and deleted sessions is not filled again'); assert.equal(P.tasksOn(s.planner, '2027-01-08').filter(t => t.auto).length, 0); assert.equal(sum(P.tasksOn(s.planner, '2027-01-12')), 45, 'the plan makes room for a moved session');
  assert.equal(s.planner.tasks.find(t => t.id === T[1].id).did.sec, 80);
});
test('planner: a new plan uses the latest results', () => { const s = fresh({ subjects: ['maths'] }); P.refresh(s, NOW); for (let i = 0; i < 6; i++) did(s, 'pure:2.4', 0, 0); P.refresh(s, addDays(NOW, 1) + 6e7); assert.equal(P.tasksOn(s.planner, '2027-01-07')[0].topic, 'pure:2.4'); assert.match(P.tasksOn(s.planner, '2027-01-07')[0].why, /^0% of marks so far/); });
test('planner: missed sessions, the week and recommended topics', () => {
  const s = fresh(); P.refresh(s, NOW); const T = P.tasksOn(s.planner, TODAY); P.setStatus(s.planner, T[0].id, 'done', NOW); const later = '2027-01-08'; assert.deepEqual(P.missed(s.planner, later).map(t => t.date), [...P.tasksOn(s.planner, TODAY).slice(1), ...P.tasksOn(s.planner, '2027-01-07')].map(t => t.date));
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
  assert.deepEqual(odd, { prefs: { subjects: ['cs'], days: [600, 0, 0, 0, 0, 0, 0], length: 25, paper: 0, targets: {}, exams: [], at: 0 }, tasks: [], off: {}, made: '' }); assert.deepEqual(P.cleanPlanner(null), P.freshPlanner());
});

// Every topic before its exam, and the weekly paper ----------
const EXAMS = Object.entries(P.SUMMER).map(([paper, date], i) => ({ id: `e${i}`, paper, subject: PAPERS.find(p => p.id === paper).subject, name: '', date }));
test('planner: the summer dates are for every paper', () => assert.deepEqual(Object.keys(P.SUMMER).sort(), PAPERS.map(p => p.id).sort()));
test('planner: every topic that is switched on has a first session before its exam, and the others never come up', () => {
  const s = fresh({ exams: EXAMS }), seen = {}; s.notTaught = Object.keys(TOPICS).filter(k => TOPICS[k].off); const on = Object.keys(TOPICS).filter(k => !TOPICS[k].off);
  for (let d = TODAY; d < '2027-06-16'; d = P.plus(d, 1)) { P.refresh(s, P.timeOf(d) + 6e7, true); for (const t of P.tasksOn(s.planner, d).filter(t => t.topic)) { assert.ok(!s.notTaught.includes(t.topic), t.topic); if (!seen[t.topic]) { seen[t.topic] = d; assert.ok(t.first, t.topic); } const c = one(t.topic) || CATALOGUE.find(c => c.topic === t.topic); s.attempts.push({ at: P.timeOf(d) + 6e7, topic: t.topic, typeId: c.typeId, variantId: c.variantId, contextId: c.contextId, level: 2, marks: 5, score: 3, hints: 0, sec: 60, mode: 'practice' }); P.setStatus(s.planner, t.id, 'done', P.timeOf(d) + 6e7); } }
  for (const k of on) { const e = P.nextExam(s.planner.prefs, k, TODAY); assert.ok(seen[k] && seen[k] < e.date, `${k}: ${seen[k]}, exam ${e.date}`); } assert.ok(s.planner.tasks.filter(t => t.topic && !t.first).length > 30, 'weak topics still come back');
});
test('planner: a topic that went well a month ago does not come before one that was never tried and is worth as much', () => { const s = fresh(); for (let i = 0; i < 3; i++) did(s, 'pure:8.5', .8, 31); const l = P.needs(s, s.planner.prefs, NOW), at = k => l.findIndex(x => x.topic === k); assert.ok(at('pure:7.4b') < at('pure:8.5')); });
test('planner: a new topic with a page is a learn session, and the page finds it', () => {
  const s = fresh({ subjects: ['further'] }); s.notTaught = Object.keys(TOPICS).filter(k => k !== 'further:9.1'); P.refresh(s, NOW); const t = P.tasksOn(s.planner, TODAY)[0]; assert.deepEqual([t.kind, t.topic, t.first], ['learn', 'further:9.1', true]); assert.equal(P.plannedLearn(s.planner, 'further:9.1', NOW), t); assert.equal(P.plannedLearn(s.planner, 'further:9.2', NOW), null);
  assert.equal(P.outlook(s, NOW).off, Object.values(TOPICS).filter(t => t.subject === 'further').length - 1); s.notTaught = []; P.refresh(s, NOW, true); assert.ok(new Set(live(s).map(t => t.topic)).size > 5, 'topics that are turned on join the plan'); assert.equal(P.outlook(s, NOW).off, 0);
});
test('planner: too little time is said, and more time helps', () => { const few = fresh({ exams: EXAMS, days: [15, 0, 0, 0, 0, 0, 0] }), many = fresh({ exams: EXAMS, days: [120, 120, 120, 120, 120, 120, 120] }); assert.ok(P.outlook(few, NOW).late > 200); assert.equal(P.outlook(many, NOW).late, 0); assert.equal(P.outlook(many, NOW).fresh, Object.keys(TOPICS).length); });
test('planner: one real paper a week, on its day, mostly on topics that are switched on', () => {
  const s = fresh({ paper: 5, exams: EXAMS }), past = () => live(s).filter(t => t.kind === 'past'); s.notTaught = Object.keys(TOPICS).filter(k => TOPICS[k].off); P.refresh(s, NOW); assert.deepEqual(past().map(t => t.date), ['2027-01-09', '2027-01-16']); assert.equal(new Set(past().map(t => t.from)).size, 2); assert.equal(new Set(past().map(t => t.subject)).size, 2, 'not the same subject twice in a row');
  for (const t of past()) { const x = PAST.find(x => x.id === t.from), full = x.qs.reduce((n, q) => n + q.marks, 0); assert.ok(P.marksOn(s, x) >= .7 * full); assert.equal(t.minutes, PAPERS.find(p => p.id === t.paper).minutes); assert.ok(!/2024|2025/.test(x.name), 'the newest ones are kept for later'); assert.equal(P.tasksOn(s.planner, t.date).filter(t => t.topic).length, 0); }
  const [a] = past(), paper = { ...newPaper({ paper: a.paper, from: a.from, date: TODAY }, NOW), qs: pastRows(pastPaper(a.from)) }; s.papers = [paper]; P.pastBegun(s.planner, a.from, NOW); P.refresh(s, NOW, true); assert.ok(P.findTask(s.planner, a.id), 'a paper that was started stays'); assert.equal(P.pastDone(s.planner, paper, 100, NOW), null); paper.qs.forEach(q => (q.got = 0)); P.pastDone(s.planner, paper, paper.qs.reduce((n, q) => n + q.marks, 0), NOW); assert.equal(P.findTask(s.planner, a.id).status, 'done'); P.refresh(s, NOW, true); assert.equal(past().length, 2); assert.equal(past().filter(t => t.from === a.from).length, 1, 'never the same paper again');
  const b = past().find(t => t.status === 'todo'); P.setStatus(s.planner, b.id, 'deleted', NOW); P.refresh(s, NOW, true); assert.equal(past().length, 1, 'a deleted paper does not come back in the same week'); assert.deepEqual(P.cleanPlanner(JSON.parse(JSON.stringify(s.planner))).tasks.map(t => [t.id, t.from, t.first]), s.planner.tasks.map(t => [t.id, t.from, t.first])); assert.equal(P.cleanPlanner({ tasks: [{ ...b, from: 'x' }] }).tasks.length, 0);
  const none = fresh({ paper: -1 }); P.refresh(none, NOW); assert.ok(live(none).every(t => t.kind !== 'past')); const old = fresh(); delete old.planner.prefs.paper; P.refresh(old, NOW); assert.equal(old.planner.prefs.paper, 6, 'an older plan gets the day with the most time');
  const june = P.nextPast({ notTaught: [], papers: [], planner: P.freshPlanner() }, { ...P.defaultPrefs(), exams: EXAMS }, '2027-05-22'); assert.match(june.x.name, /2024|2025/); const off = fresh({ paper: 5 }); off.notTaught = Object.keys(TOPICS); assert.equal(P.nextPast(off, off.planner.prefs, TODAY), null);
});

// What a topic is worth, and lost marks ----------
test('scores: answers on other topics do not make the older answers on a topic count less', () => {
  const a = (topic, score, at) => ({ at, topic, marks: 5, score, hints: 0, level: 2, mode: 'practice' }), good = Array.from({ length: 10 }, (_, i) => a('pure:8.5', 5, i)), other = Array.from({ length: 60 }, (_, i) => a('pure:6.3', 4, 20 + i)), bad = a('pure:8.5', 0, 200);
  const alone = topicStats({ attempts: [...good, bad] })['pure:8.5'].strength; assert.equal(topicStats({ attempts: [...good, ...other, bad] })['pure:8.5'].strength, alone); assert.ok(alone > .7 && alone < .95); assert.ok(topicStats({ attempts: [bad, ...good] })['pure:8.5'].strength > alone, 'newer answers count more'); assert.equal(topicStats({ attempts: [] })['pure:8.5'].strength, null);
  const many = topicStats({ attempts: [good[0], ...Array.from({ length: 12000 }, (_, i) => a('pure:6.3', 4, 20 + i))] }); assert.equal(many['pure:8.5'].strength, 1, 'still a number after very many answers');
});
test('planner: topics that are worth more marks in real papers come first', () => {
  for (const s of ['maths', 'further', 'cs']) { const k = Object.keys(TOPICS).filter(k => TOPICS[k].subject === s); assert.ok(Math.abs(k.reduce((n, t) => n + worth(t).share, 0) - 100) < 1e-6, s); assert.ok(k.every(t => worth(t).size >= 0 && worth(t).size <= 1)); }
  const s = fresh(), l = P.needs(s, s.planner.prefs, NOW).filter(x => x.subject === 'maths'), top = l.slice(0, 22).reduce((n, x) => n + worth(x.topic).share, 0); assert.ok(top > 45, String(top)); assert.match(l[0].why.join(' '), /% of the marks in past papers/);
  for (let i = 0; i < 6; i++) did(s, l[0].topic, 1, 1); assert.ok(P.needs(s, s.planner.prefs, NOW).findIndex(x => x.topic === l[0].topic) > 100, 'a topic that goes well still moves down');
});
test('papers: practice from lost marks uses the topics with the most lost marks, fits the time and leaves out switched-off topics', () => {
  const s = fresh(), lost = [{ topic: 'pure:8.5', lost: 6 }, { topic: 'pure:6.3', lost: 0 }, { topic: 'pure:7.5', lost: 3 }, { topic: 'stats:4.2', lost: 9 }]; s.notTaught = ['stats:4.2']; const l = P.lostItems(s, lost, 30);
  assert.equal(l[0].topic, 'pure:8.5'); assert.deepEqual([...new Set(l.map(c => c.topic))].sort(), ['pure:7.5', 'pure:8.5']); assert.ok(l.length >= 2 && l.reduce((n, c) => n + minutes(c), 0) <= 30); assert.equal(new Set(l.map(c => c.typeId)).size, l.length); assert.deepEqual(P.lostItems(s, [lost[3]]), []); assert.deepEqual(P.lostItems(s, []), []);
});
