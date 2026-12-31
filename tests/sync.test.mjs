// Sync between devices, with a copy of the database rules in memory. The rules themselves are tested on a real database in supabase/tests and tests/cloud.cjs.
import test from 'node:test'; import assert from 'node:assert/strict';
import * as Y from '../js/core/sync.js'; import { run } from '../js/core/engine.js';
import { CATALOGUE, TOPICS, build } from '../js/core/registry.js';
import { updateReviews } from '../js/core/schedule.js'; import { answer, makeOwn, CARDS } from '../js/core/cards.js'; import { entry, freeze, packInk, toText } from '../js/core/mistakes.js'; import { savedEntry, MOCKS } from '../js/core/saved.js';
import * as P from '../js/core/planner.js'; import { newPaper } from '../js/core/papers.js'; import { PAPERS } from '../js/core/plan.js';

const T0 = new Date(2027, 0, 6, 9).getTime(), fresh = () => ({ v: 1, attempts: [], reviews: {}, notTaught: [], known: [], reports: [], approved: {}, mistakes: [], saved: [], mocks: [], scores: [], papers: [], methods: { log: [], round: null }, cards: { seen: {}, own: [], round: null }, planner: P.freshPlanner(), code: {}, settings: { theme: 'auto' }, lastBackup: 0 });
const copy = x => JSON.parse(JSON.stringify(x));
/** The account: the same rules as private.sync_push and sync_pull. */
function account(limit = Infinity) {
  const rows = new Map(); let rev = 0, bytes = 0; return { rows,
    pull(after, page = 60) { const all = [...rows.values()].filter(x => x.r > after).sort((a, b) => a.r - b.r); return copy({ items: all.slice(0, page), more: all.length > page }); },
    push(text, now) { const from = rev, out = { from, ok: [], conflict: [], full: [] }; for (const x of JSON.parse(text)) { const name = Y.nameOf(x.k, x.i), cur = rows.get(name), size = x.d === null ? 0 : JSON.stringify(x.d).length; if (cur && Y.canon(cur.d) === Y.canon(x.d)) { out.ok.push([x.k, x.i, cur.r]); continue; } if ((cur?.r || 0) !== x.b) { out.conflict.push([x.k, x.i]); continue; } if (x.d !== null && bytes + size - (cur?.size || 0) > limit) { out.full.push([x.k, x.i]); continue; } bytes += size - (cur?.size || 0); rows.set(name, { k: x.k, i: x.i, d: x.d, c: Math.min(x.c, now), r: ++rev, size }); out.ok.push([x.k, x.i, rev]); } return { ...out, rev }; } };
}
/** A device with its own progress and storage. `flaky` loses connections, also after the account has stored something. */
function device(acc, clock, rnd = () => 1) {
  const d = { state: fresh(), store: new Map(), dirtyMap: new Map(), meta: Y.freshMeta('u'), flaky: 0 };
  const lose = () => { if (rnd() < d.flaky) throw new Error('no connection'); };
  d.io = { state: () => d.state, get meta() { return d.meta; }, now: () => clock.t, keys: async () => [...d.store.keys()], dirty: async () => new Map(d.dirtyMap), read: async k => { const v = d.store.get(k); return v ? copy(v) : null; },
    pull: async a => { lose(); const r = acc.pull(a); lose(); return r; }, push: async x => { lose(); await d.between?.(); const r = acc.push(x, clock.t); lose(); return r; },
    commit: async ({ put, drop, sent }) => { for (const [k, v] of put) d.store.set(k, v.b instanceof Uint8Array ? { H: v.H, W: v.W, b: toText(v.b) } : copy(v)); for (const k of drop) { d.store.delete(k); d.dirtyMap.delete(k); } for (const [k, t] of sent) if (d.dirtyMap.get(k) === t) d.dirtyMap.delete(k); } };
  d.sync = () => run(d.io); d.changed = () => Y.stamp(d.meta, Y.codes(Y.pieces(d.state)), clock.t); return d;
}
const clockAt = t => ({ t }), pick = (l, r) => l[Math.floor(r() * l.length)], rng = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
const q = (k = 3) => build('b-unsigned', 'b2d', 'plain', k), work = () => ({ in: ['12'], res: [null], missed: [false], hints: 0, open: true, award: {}, sec: 5 }), pen = x => { const p = packInk({ strokes: [[[x, 40, .5], [200, 60, .5]]], H: 300 }); return { H: p.H, W: p.W, b: toText(p.b) }; };
const attempt = (d, clock, c, score) => { d.state.attempts.push({ at: clock.t, topic: c.topic, typeId: c.typeId, variantId: c.variantId, contextId: c.contextId, level: c.level, marks: c.marks, score, hints: 0, sec: 61, mode: 'practice' }); updateReviews(d.state.reviews, { ...c, seed: 5 }, score < c.marks, clock.t); };
const equal = (a, b, what) => { const x = Y.pieces(a.state), y = Y.pieces(b.state); assert.deepEqual([...x.keys()].sort(), [...y.keys()].sort(), what); for (const [k, v] of x) assert.equal(Y.canon(v), Y.canon(y.get(k)), `${what}: ${k}`); assert.deepEqual([...a.store.keys()].sort(), [...b.store.keys()].sort(), what); for (const [k, v] of a.store) assert.equal(Y.canon(v), Y.canon(b.store.get(k)), `${what}: ${k}`); };

test('sync: text and codes', () => { assert.equal(Y.canon({ b: 1, a: [undefined, 'x\u0000\ud800'], c: undefined }), '{"a":[null,"x\ufffd"],"b":1}'); assert.equal(Y.canon('😀'), '"😀"'); assert.equal(new Set(Array.from({ length: 50000 }, (_, i) => Y.code(`k${i}`))).size, 50000); assert.equal(JSON.parse(Y.canon({ a: [1.5, null, true, { z: 'é"' }] })).a[3].z, 'é"'); });

/** Progress of every kind. */
function full(d, clock, rnd) {
  const s = d.state; for (const k of Object.keys(TOPICS)) { s.known.push(k); if (TOPICS[k].off) s.notTaught.push(k); } for (let i = 0; i < 40; i++) { clock.t += 5e4; const c = pick(CATALOGUE, rnd); attempt(d, clock, c, Math.floor(rnd() * (c.marks + 1))); }
  for (let i = 0; i < 3; i++) { clock.t += 1000; const m = entry(q(i + 1), { ...work(), reason: 'slip', note: 'a note' }, 0, 'practice', clock.t, rnd); m.pen = i > 0; m.size = 99; s.mistakes.push(m); d.store.set(`m:${m.id}`, { q: freeze(q(i + 1)), a: work() }); if (m.pen) d.store.set(`p:${m.id}`, pen(i)); const x = savedEntry(q(i + 9), clock.t, 'session:1', rnd); s.saved.push(x); d.store.set(`s:${x.id}`, { q: freeze(q(i + 9)), a: { ...work(), open: false } }); }
  mock(d, clock); s.methods.log.push({ at: clock.t, key: 'a|b', topic: 'pure:1.1', right: 'x', picked: 'y', ok: false }); s.cards.seen[CARDS[3].id] = answer(null, true, clock.t); s.cards.own.push(makeOwn({ subject: 'maths', topic: '', front: 'f $x$', back: 'b' }, null, clock.t)); s.reports.push({ typeId: 't', variantId: 'v', contextId: 'plain', seed: 1, note: 'n', at: clock.t }); s.approved['card:x'] = clock.t; s.settings.theme = 'dark'; s.settings.practice = { by: 'time', count: 10, minutes: 30 }; s.settings.keys = 'pad';
  s.code.greet = { at: clock.t, text: 'class A { }', tries: 2, best: 1, of: 4, hints: 1 }; s.code.shift = { at: clock.t, cells: [['3', '4']], done: clock.t, log: clock.t };
  s.papers.push({ ...newPaper({ paper: PAPERS[0].id, name: 'June 2024', date: P.dateOf(clock.t), timed: true }, clock.t), qs: [{ n: '1', topic: 'pure:7.1', marks: 5, got: 3, why: 'slip' }] });
  s.planner.prefs = { ...P.defaultPrefs(), at: clock.t }; P.refresh(s, clock.t, true); P.setStatus(s.planner, s.planner.tasks[0].id, 'done', clock.t); P.moveTask(s.planner, s.planner.tasks[1].id, P.plus(P.dateOf(clock.t), 1), clock.t);
}
function mock(d, clock) { const id = String(clock.t), m = { id, at: clock.t, title: PAPERS[0].name, practice: false, minutes: 90, used: 80, n: 2, marked: 2, got: 4, max: 9, seen: [1], size: 10 }; d.state.mocks = [m, ...d.state.mocks]; const drop = d.state.mocks.slice(MOCKS); d.state.mocks = d.state.mocks.slice(0, MOCKS); const { size, ...score } = m; d.state.scores.push(score); d.store.set(`x:${id}`, { items: [1, 2].map(k => ({ typeId: 'b-unsigned', variantId: 'b2d', contextId: 'plain', seed: k, done: true, q: freeze(q(k)), a: work() })) }); d.store.set(`y:${id}:0`, pen(7)); for (const o of drop) for (const k of [...d.store.keys()]) if (k === `x:${o.id}` || k.startsWith(`y:${o.id}:`)) d.store.delete(k); }

test('sync: everything arrives on a new device, unchanged, and a second round sends nothing', async () => {
  const acc = account(), clock = clockAt(T0), a = device(acc, clock), b = device(acc, clock), rnd = rng(11); full(a, clock, rnd); const before = copy(a.state); a.changed(); await a.sync(); assert.deepEqual(copy(a.state), before, 'the first device keeps everything as it was');
  for (const k of Object.keys(TOPICS)) { b.state.known.push(k); if (TOPICS[k].off) b.state.notTaught.push(k); } await b.sync(); equal(a, b, 'new device'); assert.equal(b.state.settings.theme, 'dark'); assert.equal(b.state.settings.keys, undefined, 'the keypad choice belongs to the device'); assert.equal(b.state.saved[0].link, ''); assert.equal(a.state.saved[0].link, 'session:1');
  const rev = Math.max(...[...acc.rows.values()].map(x => x.r)); await a.sync(); await b.sync(); assert.equal(Math.max(...[...acc.rows.values()].map(x => x.r)), rev, 'nothing is sent twice');
});
test('sync: two devices with their own progress are put together, nothing is lost or doubled', async () => {
  const acc = account(), clock = clockAt(T0), a = device(acc, clock), b = device(acc, clock); full(a, clock, rng(3)); full(b, clock, rng(4)); const all = new Set([...a.state.attempts, ...b.state.attempts].map(x => Y.canon(x))), ids = [...a.state.mistakes, ...b.state.mistakes].map(m => m.id).sort(); await a.sync(); await b.sync(); await a.sync(); equal(a, b, 'both'); assert.equal(a.state.attempts.length, 80); assert.deepEqual(new Set(a.state.attempts.map(x => Y.canon(x))), all); assert.deepEqual(a.state.mistakes.map(m => m.id).sort(), ids);
  // The same backup on a third device: nothing is doubled.
  const c = device(acc, clock); c.state = copy(a.state); c.store = new Map(copy([...a.store])); await c.sync(); equal(a, c, 'copy'); assert.equal(c.state.attempts.length, 80);
});
test('sync: the newer change counts, whichever device sends first', async () => {
  for (const first of ['a', 'b']) { const acc = account(), clock = clockAt(T0), a = device(acc, clock), b = device(acc, clock); full(a, clock, rng(5)); a.changed(); await a.sync(); await b.sync(); const id = a.state.mistakes[0].id, find = d => d.state.mistakes.find(m => m.id === id);
    clock.t += 1e6; find(a).note = 'older'; a.changed(); clock.t += 1e6; find(b).note = 'newer'; b.changed(); clock.t += 1e6; for (const d of first === 'a' ? [a, b, a] : [b, a, b]) await d.sync(); assert.equal(find(a).note, 'newer', first); equal(a, b, first);
    const held = find(b); clock.t += 1e6; find(a).note = 'again'; a.changed(); await a.sync(); await b.sync(); assert.equal(held.note, 'again', 'objects that the page is using are kept'); }
});
test('sync: another device sends something in the middle of a round', async () => {
  const acc = account(), clock = clockAt(T0), a = device(acc, clock), b = device(acc, clock); full(a, clock, rng(21)); a.changed(); await a.sync(); await b.sync(); clock.t += 1e5; attempt(b, clock, CATALOGUE[7], 0); a.between = async () => { a.between = null; await b.sync(); }; clock.t += 1e5; attempt(a, clock, CATALOGUE[9], 0); await a.sync(); assert.equal(a.state.attempts.length, 42, 'read in the same round'); await b.sync(); equal(a, b, 'both');
});
test('sync: answers of a saved question that were replaced on both devices', async () => {
  const acc = account(), clock = clockAt(T0), a = device(acc, clock), b = device(acc, clock); full(a, clock, rng(22)); a.changed(); await a.sync(); await b.sync(); const id = a.state.saved[0].id, write = (d, x) => { clock.t += 1e5; d.store.set(`s:${id}`, { q: freeze(q(9)), a: { ...work(), open: false, in: [x] } }); d.dirtyMap.set(`s:${id}`, clock.t); }; write(a, 'first'); write(b, 'second'); await b.sync(); await a.sync(); await b.sync(); assert.equal(a.store.get(`s:${id}`).a.in[0], 'second'); write(a, 'third'); write(b, 'fourth'); await a.sync(); await b.sync(); await a.sync(); assert.equal(a.store.get(`s:${id}`).a.in[0], 'fourth'); equal(a, b, 'both'); assert.equal(a.dirtyMap.size + b.dirtyMap.size, 0);
});
test('sync: a C# exercise from two devices: the newer program, the best result', async () => {
  const acc = account(), clock = clockAt(T0), a = device(acc, clock), b = device(acc, clock); a.state.code.greet = { at: T0, text: 'one', tries: 1, best: 2, of: 4 }; await a.sync(); await b.sync(); assert.equal(b.state.code.greet.text, 'one');
  clock.t += 1e4; Object.assign(a.state.code.greet, { at: clock.t, text: 'solved', tries: 2, best: 4, done: clock.t, log: clock.t }); a.changed(); clock.t += 1e4; Object.assign(b.state.code.greet, { at: clock.t, text: 'other', tries: 5, hints: 2 }); b.changed(); await b.sync(); await a.sync(); await b.sync(); await a.sync(); equal(a, b, 'both');
  assert.deepEqual(a.state.code.greet, { at: T0 + 2e4, text: 'other', tries: 5, best: 4, of: 4, hints: 2, done: T0 + 1e4, log: T0 + 1e4 });
});
test('sync: an older version of the app has read past the C# exercises: the new one gets them, and nothing else changes', async () => {
  const acc = account(), clock = clockAt(T0), a = device(acc, clock), b = device(acc, clock); full(a, clock, rng(9)); await a.sync(); await b.sync();
  // The older version: it knew nothing about C#, and kept only that it had read these pieces.
  b.state.code = {}; for (const [k, v] of Object.entries(b.meta.base)) if (k.startsWith('code')) b.meta.base[k] = [v[0], '']; delete b.meta.knows; const c = CATALOGUE[5]; clock.t += 5000; attempt(b, clock, c, 0); b.state.planner.prefs.length = 40; b.state.planner.prefs.at = clock.t; b.changed(); const at = copy(b.meta.at);
  clock.t += 5000; b.between = null; await b.sync(); assert.equal(b.meta.knows, Y.KNOWS); assert.deepEqual(b.state.code, a.state.code); assert.equal(b.state.planner.prefs.length, 40); assert.ok(Object.keys(at).length); await a.sync(); equal(a, b, 'afterwards'); const n = acc.rows.size; await b.sync(); assert.equal(acc.rows.size, n);
  // No connection in the middle: the next try starts again.
  const d = device(acc, clock); await d.sync(); d.state.code = {}; for (const [k, v] of Object.entries(d.meta.base)) if (k.startsWith('code')) d.meta.base[k] = [v[0], '']; delete d.meta.knows; const pull = d.io.pull; let calls = 0; d.io.pull = async x => { if (++calls === 2) throw new Error('no connection'); return pull(x); }; await assert.rejects(d.sync()); assert.equal(d.meta.knows, undefined); d.io.pull = pull; await d.sync(); equal(a, d, 'after a lost connection');
});
test('sync: past papers: the newer marks count, new papers of both devices stay, and a deletion reaches the other device', async () => {
  const acc = account(), clock = clockAt(T0), a = device(acc, clock), b = device(acc, clock); full(a, clock, rng(9)); await a.sync(); await b.sync(); assert.deepEqual(b.state.papers, a.state.papers); const add = d => { clock.t += 1000; d.state.papers.push(newPaper({ paper: PAPERS[1].id, name: '', date: P.dateOf(clock.t), timed: false }, clock.t)); d.changed(); };
  clock.t += 5000; const [x, y] = [a.state.papers[0], b.state.papers[0]]; x.qs[0].got = 1; x.at = clock.t; a.changed(); clock.t += 5000; y.qs[0].got = 4; y.at = clock.t; b.changed(); add(a); add(b); await a.sync(); await b.sync(); await a.sync(); equal(a, b, 'both'); assert.equal(a.state.papers.length, 3); assert.equal(a.state.papers.find(p => p.id === x.id).qs[0].got, 4);
  clock.t += 5000; b.state.papers = b.state.papers.filter(p => p.id !== x.id); b.changed(); await b.sync(); await a.sync(); assert.equal(a.state.papers.length, 2); equal(a, b, 'deleted');
});
test('sync: a version of the app without past papers has read past them: the new one gets them', async () => {
  const acc = account(), clock = clockAt(T0), a = device(acc, clock), b = device(acc, clock); full(a, clock, rng(9)); await a.sync(); await b.sync(); b.state.papers = []; for (const [k, v] of Object.entries(b.meta.base)) if (k.startsWith('paper')) b.meta.base[k] = [v[0], '']; b.meta.knows = 2; clock.t += 5000; await b.sync(); equal(a, b, 'read once more'); assert.equal(b.state.papers.length, 1);
});
test('sync: deleting', async () => {
  const acc = account(), clock = clockAt(T0), a = device(acc, clock), b = device(acc, clock); full(a, clock, rng(6)); a.changed(); await a.sync(); await b.sync(); const [x, y] = a.state.mistakes.map(m => m.id), drop = (d, id) => { d.state.mistakes = d.state.mistakes.filter(m => m.id !== id); d.store.delete(`m:${id}`); d.store.delete(`p:${id}`); };
  clock.t += 1e6; drop(a, x); a.changed(); await a.sync(); await b.sync(); assert.ok(!b.state.mistakes.some(m => m.id === x)); assert.ok(!b.store.has(`m:${x}`)); equal(a, b, 'deleted on both');
  clock.t += 1e6; drop(a, y); a.changed(); clock.t += 1e6; b.state.mistakes.find(m => m.id === y).note = 'still needed'; b.changed(); await a.sync(); await b.sync(); await a.sync(); assert.equal(a.state.mistakes.find(m => m.id === y)?.note, 'still needed', 'a later change wins over a deletion'); equal(a, b, 'kept');
  // A device that joins later still has something that was deleted in the account long ago. It is kept, because nobody deleted it there.
  const c = device(acc, clock); c.state.mistakes.push(copy(before(x))); await c.sync(); assert.ok(c.state.mistakes.some(m => m.id === x)); function before(id) { return { ...copy(a.state.mistakes[0]), id }; }
});
test('sync: progress that was replaced by a backup or an old tab never deletes anything in the account', async () => {
  const acc = account(), clock = clockAt(T0), a = device(acc, clock), b = device(acc, clock); full(a, clock, rng(7)); a.changed(); await a.sync(); const n = a.state.attempts.length; a.state = fresh(); a.store = new Map(); a.meta = Y.freshMeta('u'); await a.sync(); await b.sync(); assert.equal(a.state.attempts.length, n); assert.equal(b.state.attempts.length, n); assert.ok([...acc.rows.values()].every(x => x.d !== null)); equal(a, b, 'all back');
});
test('sync: the plan of one day from two devices', async () => {
  const acc = account(), clock = clockAt(T0), a = device(acc, clock), b = device(acc, clock); full(a, clock, rng(8)); a.changed(); await a.sync(); await b.sync(); clock.t += 864e5; for (const d of [a, b]) { clock.t += 1000; P.refresh(d.state, clock.t); } const today = P.dateOf(clock.t), ta = P.tasksOn(a.state.planner, today).find(t => t.auto && t.status === 'todo'), tb = P.tasksOn(b.state.planner, today).filter(t => t.auto && t.status === 'todo').at(-1);
  const [wa, wb] = [a, b].map(d => new Set(d.state.planner.tasks.map(t => t.id))); let used = 0;
  P.setStatus(a.state.planner, ta.id, 'done', clock.t); P.addTask(a.state.planner, { date: today, kind: 'own', title: 'Mine', minutes: 10 }, clock.t); P.setStatus(b.state.planner, tb.id, 'skipped', clock.t); a.changed(); b.changed(); await a.sync(); await b.sync(); await a.sync(); equal(a, b, 'plan'); const list = P.tasksOn(a.state.planner, today); assert.ok(list.some(t => t.id === ta.id && t.status === 'done')); assert.ok(list.some(t => t.id === tb.id && t.status === 'skipped')); assert.ok(list.some(t => t.title === 'Mine'));
  const rest = list.filter(t => t.auto && t.status === 'todo'); for (let k = 1; k < 9; k++) { const l = P.tasksOn(a.state.planner, P.plus(today, k)).filter(t => t.auto && t.status === 'todo').map(t => t.id); assert.ok([wa, wb].some(w => l.every(id => w.has(id))), 'the rest of a day comes from one plan only'); used += l.length; } assert.ok(used > 8);
  const auto = rest.map(t => `${t.kind}${t.topic}`); assert.equal(new Set(auto).size, auto.length, 'no session twice'); assert.equal(new Set(a.state.planner.tasks.map(t => t.id)).size, a.state.planner.tasks.length);
});
test('sync: an account that is full keeps everything on the device', async () => { const acc = account(30000), clock = clockAt(T0), a = device(acc, clock); full(a, clock, rng(9)); const before = copy(a.state); a.changed(); const r = await a.sync(); assert.ok(r.full > 0); assert.deepEqual(copy(a.state), before); });
test('sync: a value from a newer version of the app is left alone', async () => { const acc = account(), clock = clockAt(T0), a = device(acc, clock); acc.push(JSON.stringify([{ k: 'setting', i: 'sound', d: { is: 'on' }, c: 1, b: 0 }, { k: 'plan', i: 'goal', d: { x: 1 }, c: 1, b: 0 }, { k: 'mistake', i: 'zz', d: { odd: '<script>' }, c: 1, b: 0 }]), T0); await a.sync(); assert.equal(a.state.mistakes.length, 0); assert.ok([...acc.rows.values()].every(x => x.d !== null)); });

test('sync: 40 random stories with three devices, lost connections and closed apps end the same everywhere', { timeout: 120000 }, async () => {
  for (let story = 1; story <= 40; story++) {
    const rnd = rng(story * 7919), acc = account(), clock = clockAt(T0), D = [0, 1, 2].map(() => device(acc, clock, rnd)), made = new Set(), gone = new Set(), solved = new Set(); full(D[0], clock, rnd);
    const tryIt = async d => { try { await d.sync(); } catch (e) { if (e.message !== 'no connection') throw e; } };
    for (let step = 0; step < 120; step++) {
      const d = pick(D, rnd), s = d.state; clock.t += Math.floor(rnd() * 4e6) + 1; const r = rnd();
      if (r < .3) { const c = pick(CATALOGUE, rnd); attempt(d, clock, c, Math.floor(rnd() * (c.marks + 1))); made.add(Y.canon(s.attempts.at(-1))); }
      else if (r < .38) { const m = entry(q(step + 1), work(), 0, 'practice', clock.t, rnd); s.mistakes.push(m); d.store.set(`m:${m.id}`, { q: freeze(q(step + 1)), a: work() }); }
      else if (r < .44 && s.mistakes.length) pick(s.mistakes, rnd).note = `n${step}`;
      else if (r < .48 && s.mistakes.length) { const m = pick(s.mistakes, rnd); s.mistakes = s.mistakes.filter(x => x !== m); d.store.delete(`m:${m.id}`); d.store.delete(`p:${m.id}`); gone.add(m.id); }
      else if (r < .55) { const c = pick(CARDS, rnd); s.cards.seen[c.id] = answer(s.cards.seen[c.id], rnd() < .6, clock.t); }
      else if (r < .6) { const k = pick(Object.keys(TOPICS), rnd); s.known = [...new Set([...s.known, k])]; s.notTaught = s.notTaught.includes(k) ? s.notTaught.filter(x => x !== k) : [...s.notTaught, k]; }
      else if (r < .66 && s.planner.prefs) { P.refresh(s, clock.t, rnd() < .3); const l = s.planner.tasks.filter(t => t.status === 'todo'); if (l.length) { const t = pick(l, rnd); if (rnd() < .5) P.setStatus(s.planner, t.id, pick(['done', 'skipped', 'deleted'], rnd), clock.t); else P.moveTask(s.planner, t.id, P.plus(P.dateOf(clock.t), Math.floor(rnd() * 5)), clock.t); } }
      else if (r < .69) mock(d, clock);
      else if (r < .73 && s.saved.length) { const x = pick(s.saved, rnd); x.typed = true; x.size = step; d.store.set(`s:${x.id}`, { q: freeze(q(9)), a: { ...work(), open: false, in: [String(step)] } }); d.dirtyMap.set(`s:${x.id}`, clock.t); }
      else if (r < .75) s.settings.theme = pick(['auto', 'light', 'dark'], rnd);
      else if (r < .77) { d.meta = Y.freshMeta('u'); } // storage was cleared or an old copy came back
      else if (r < .82) { const id = pick(['greet', 'gcd', 'merge', 'rpn'], rnd), x = (s.code[id] ||= { at: 0 }); Object.assign(x, { at: clock.t, text: `v${step}`, tries: (x.tries || 0) + 1, best: Math.max(x.best || 0, Math.floor(rnd() * 5)), of: 5 }); if (rnd() < .3 && !x.done) { x.done = clock.t; solved.add(id); } }
      else if (r < .83) delete d.meta.knows; // everything is read once more
      else { d.flaky = rnd() < .5 ? .3 : 0; await tryIt(d); }
      if (rnd() < .8) d.changed();
    }
    for (const d of D) { d.flaky = 0; d.changed(); } for (let k = 0; k < 3; k++) for (const d of D) await d.sync();
    equal(D[0], D[1], `story ${story}`); equal(D[0], D[2], `story ${story}`); const have = new Set(D[0].state.attempts.map(x => Y.canon(x))); for (const x of made) assert.ok(have.has(x), `story ${story}: an answer is lost`); assert.equal(have.size, D[0].state.attempts.length, `story ${story}: an answer is doubled`); assert.equal(have.size, made.size + 40);
    for (const id of solved) assert.ok(D[0].state.code[id].done, `story ${story}: a solved exercise is lost`);
    assert.ok(D[0].state.mocks.length <= MOCKS); const tasks = D[0].state.planner.tasks; assert.equal(new Set(tasks.map(t => t.id)).size, tasks.length, `story ${story}: a session is doubled`);
  }
});
