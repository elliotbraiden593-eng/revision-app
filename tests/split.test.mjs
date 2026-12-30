// Topics that were split off from a specification point: the right questions, and no lost progress.
import test from 'node:test'; import assert from 'node:assert/strict';
import { PART, parentOf, retopic } from '../js/core/split.js';
import { ALL_TOPICS, TOPICS, UNITS, BY_ID, CATALOGUE, build } from '../js/core/registry.js';
import { PAPERS, matching, topicStats } from '../js/core/plan.js';
import * as Y from '../js/core/sync.js';

const parts = [...new Set(Object.values(PART))], one = id => CATALOGUE.find(c => c.typeId === id);
const tried = (id, topic, at = 1) => { const c = one(id); return { at, topic, typeId: id, variantId: c.variantId, contextId: c.contextId, level: c.level, marks: 4, score: 1, hints: 0, sec: 9, mode: 'practice' }; };

test('split: every part is a topic with the same exam reference, subject and starting position as its specification point', () => {
  for (const [id, k] of Object.entries(PART)) { assert.ok(BY_ID[id], id); assert.equal(BY_ID[id].topic, k); assert.ok(BY_ID[id].variants.every(v => !v.topic), `${id} has no topic of its own`); }
  for (const k of parts) { const p = parentOf(k); assert.ok(TOPICS[k] && TOPICS[p], k); assert.deepEqual([TOPICS[k].ref, TOPICS[k].subject, TOPICS[k].unit, TOPICS[k].off], [TOPICS[p].ref, TOPICS[p].subject, TOPICS[p].unit, TOPICS[p].off], k); }
  assert.equal(parentOf('pure:8.5'), ''); assert.equal(parentOf('stats:2.2b'), '', 'this one was always a topic of its own'); assert.equal(new Set(Object.values(ALL_TOPICS).map(t => `${t.ref} ${t.name}`)).size, Object.keys(ALL_TOPICS).length, 'no two topics look the same');
  assert.equal(build('pu8_5-parts', 'q', 'plain', 1).topic, 'pure:8.5b'); assert.equal(build('pu8_5-subst', 'q', 'plain', 1).topic, 'pure:8.5');
});
test('split: every part can come in the same papers as its specification point, and chapters add up to the whole course', () => {
  for (const k of parts) for (const p of PAPERS) for (const s of p.sections) assert.equal(s.topics.includes(k), s.topics.includes(parentOf(k)), `${k} in ${p.id}`);
  for (const [part, prefix] of [['Pure', 'pure:'], ['Core Pure', 'further:']]) { const all = matching({}, { unit: part }), units = UNITS.filter(u => u.part === part); assert.ok(units.length > 8); assert.deepEqual(new Set(all.map(c => c.topic)), new Set(Object.keys(TOPICS).filter(k => k.startsWith(prefix)))); assert.equal(units.reduce((n, u) => n + matching({}, { unit: u.unit }).length, 0), all.length); }
});
test('split: earlier results, mistakes and saved questions move to the right topic, once, and nothing else changes', () => {
  const s = { attempts: [tried('pu8_5-parts', 'pure:8.5'), tried('pu8_5-subst', 'pure:8.5'), tried('ra2_9-series', 'further:2.9'), { ...tried('pu8_5-parts', 'cs:4.1.1.1'), typeId: 'gone' }], mistakes: [{ id: 'm', typeId: 'cq-tangent', topic: 'further:7.3' }], saved: [{ id: 's', typeId: 'd1-floyd', topic: 'd1:2.2' }], methods: { log: [{ key: 'pu8_5-parts|q', topic: 'pure:8.5' }, { key: 'toString|q', topic: 'pure:8.5' }] } }, was = structuredClone(s);
  assert.equal(retopic(s), true); assert.deepEqual(s.attempts.map(a => a.topic), ['pure:8.5b', 'pure:8.5', 'further:2.8b', 'cs:4.1.1.1']); assert.deepEqual([s.mistakes[0].topic, s.saved[0].topic, ...s.methods.log.map(x => x.topic)], ['further:7.3b', 'd1:2.2b', 'pure:8.5b', 'pure:8.5']);
  assert.equal(retopic(s), false); const bare = x => JSON.stringify(x, (k, v) => (k === 'topic' ? undefined : v)); assert.equal(bare(s), bare(was)); const t = topicStats(s); assert.deepEqual([t['pure:8.5b'].tries, t['pure:8.5'].tries], [1, 1]); assert.equal(retopic({}), false);
});
test('split: results from a device with an older version of the app move too', () => {
  const s = { attempts: [], reviews: {}, notTaught: [], known: [], reports: [], approved: {}, mistakes: [], saved: [], mocks: [], scores: [], methods: { log: [] }, cards: { seen: {}, own: [] }, planner: { tasks: [], off: {}, prefs: null, made: '' }, code: {}, settings: {} };
  const a = tried('pu8_5-parts', 'pure:8.5', 7); Y.apply(s, new Map([[Y.nameOf('attempt', `7|${a.typeId}|${a.variantId}|${a.contextId}|practice`), a]])); assert.equal(s.attempts.length, 1); assert.equal(s.attempts[0].topic, 'pure:8.5b');
});
test('split: a part starts on or off like the topic that it came from', async () => {
  globalThis.document ??= { dispatchEvent() {} }; const S = await import('../js/ui/store.js'), old = Object.keys(TOPICS).filter(k => !parentOf(k));
  S.state.known = old; S.state.notTaught = ['pure:8.5', 'further:9.5']; await S.meetTopics(TOPICS); const off = new Set(S.state.notTaught);
  assert.deepEqual([...off].sort(), ['further:9.5', 'pure:8.5', 'pure:8.5b']); assert.equal(S.state.known.length, Object.keys(TOPICS).length);
  S.state.known = []; S.state.notTaught = []; await S.meetTopics(TOPICS); assert.deepEqual(new Set(S.state.notTaught), new Set(Object.keys(TOPICS).filter(k => TOPICS[k].off)), 'on a new device');
});
