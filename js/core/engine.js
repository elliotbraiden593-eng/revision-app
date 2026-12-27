// One round of sync: first read what is new in the account, then send what is new here. Storage and network come in as `io`, so this can be tested without either.
//   io.state()          the progress in memory         io.meta        what this device remembers, see sync.js
//   io.pull(after)      { items, more }                 io.push(list)  { from, rev, ok, conflict, full }
//   io.keys()           the names of all stored questions and pen drawings (m: p: s: t: x: y:)
//   io.dirty()          Map of name -> time for those that were replaced since they were sent
//   io.read(key)        one of them as plain data, or null
//   io.commit({ put, drop, sent, changed })   stores progress, meta and these in one step
//   io.now()            the time
import { apply, canon, code, codes, merge, KNOWS, nameOf, ORDER, pending, pieces, SEP, seenBefore, stamp } from './sync.js';
import { cleanBody, cleanPen } from './mistakes.js';
import { cleanMockBody, cleanWork } from './saved.js';

const BATCH = 400, SIZE = 1.2e6, WORK = `work${SEP}`;
/** Checks a question or a drawing from the account, as for a backup file. `mocks`: questions in each mock is not known here, so the list itself says it. */
export function cleanStored(key, d) {
  if (!d || typeof d !== 'object') return null;
  switch (key[0]) {
    case 'm': { const b = cleanBody(d); return b.q || b.a ? b : null; }
    case 's': { const b = cleanWork(d, false).body; return b.q || b.a ? b : null; }
    case 'x': { const items = cleanMockBody(d, Array.isArray(d.items) ? d.items.length : -1); return items ? { items: items.map(({ body, pen, ...it }) => ({ ...it, ...body })) } : null; }
    default: return cleanPen(d);
  }
}
/** The things in a page of changes that are questions or drawings. */
async function takeWork(io, items) {
  const { meta } = io, keys = new Set(await io.keys()), dirty = await io.dirty(), put = new Map(), drop = new Set(), base = {}, sent = new Map();
  for (const { i: key, d, c, r } of items) {
    const name = WORK + key, was = meta.base[name], here = keys.has(key), t = dirty.get(key) || 0;
    if (seenBefore(was, r, d)) continue;
    if (!/^[mpstxy]:[\w:-]{1,60}$/.test(key)) { base[name] = [r, '']; continue; }
    if (d === null) { if (here && (t || !was?.[1])) base[name] = [r, '']; else { if (here) drop.add(key); base[name] = [r, '']; } continue; }
    if (!here && was?.[1]) { base[name] = [r, 'x']; continue; } // deleted here: that is sent next
    if (here && t > c) { base[name] = [r, 'x']; continue; } // replaced here later: that is sent next
    const v = cleanStored(key, d); if (!v) { base[name] = [r, here ? 'x' : '']; continue; }
    if (here && !was?.[1] && code(canon(await io.read(key))) === code(canon(d))) { base[name] = [r, 'x']; continue; }
    put.set(key, v); base[name] = [r, 'x']; if (t) sent.set(key, t);
  }
  return { put, drop, base, sent };
}
async function take(io, items) {
  const work = await takeWork(io, items.filter(x => x.k === 'work')), state = io.state(), had = state.mocks.map(m => m.id);
  const got = merge(state, io.meta, items.filter(x => x.k !== 'work')); apply(state, got.apply); // no waiting in here, so nothing can change in between
  Object.assign(io.meta.base, got.base, work.base); io.meta.cursor = Math.max(io.meta.cursor, items.at(-1).r);
  const gone = had.filter(id => !state.mocks.some(m => m.id === id)); if (gone.length) for (const k of await io.keys()) if (gone.some(id => k === `x:${id}` || k.startsWith(`y:${id}:`))) work.drop.add(k);
  await io.commit({ put: work.put, drop: work.drop, sent: work.sent, changed: got.apply.size > 0 });
}
/** Sends everything that is new here. Returns true if the account has something that must be read first. */
async function send(io, skip) {
  const { meta } = io, now = io.now(), keys = await io.keys(), have = new Set(keys), dirty = await io.dirty(), list = pending(io.state(), meta, now);
  for (const key of keys) { const b = meta.base[WORK + key]; if (!b?.[1] || dirty.has(key)) list.push({ k: 'work', i: key, c: dirty.get(key) || 0, b: b?.[0] || 0, code: 'x', t: dirty.get(key) }); }
  for (const name of Object.keys(meta.base)) if (name.startsWith(WORK) && meta.base[name][1] && !have.has(name.slice(WORK.length))) list.push({ k: 'work', i: name.slice(WORK.length), d: null, c: now, b: meta.base[name][0], code: '' });
  const at = x => (x.k === 'work' ? 1 : ORDER[x.k] || 0), todo = list.filter(x => !skip.has(nameOf(x.k, x.i))).sort((a, b) => at(a) - at(b)); let again = false; io.left?.(todo.length);
  for (let i = 0; i < todo.length;) {
    const batch = [], text = []; let size = 0;
    while (i < todo.length && batch.length < BATCH) { const x = todo[i]; if (x.k === 'work' && x.d === undefined) x.d = await io.read(x.i); const s = canon({ k: x.k, i: x.i, d: x.d, c: x.c, b: x.b }); if (batch.length && size + s.length > SIZE) break; batch.push(x); text.push(s); size += s.length; i++; }
    const res = await io.push(`[${text.join(',')}]`), by = new Map(batch.map(x => [nameOf(x.k, x.i), x])), sent = new Map();
    for (const [k, id, rev] of res.ok) { const name = nameOf(k, id), x = by.get(name); meta.base[name] = [rev, x.code]; if (x.t) sent.set(id, x.t); }
    for (const [k, id] of res.full) skip.add(nameOf(k, id)); if (res.conflict.length) again = true;
    if (res.from === meta.cursor) meta.cursor = res.rev; else if (res.from > meta.cursor) again = true;
    await io.commit({ put: new Map(), drop: new Set(), sent, changed: false }); io.left?.(todo.length - i);
  }
  return again;
}
/** Reads and sends until both sides are the same. Returns how many pieces did not fit into the account. */
export async function run(io) {
  const skip = new Set(); let after = (io.meta.knows || 1) < KNOWS ? 0 : null; stamp(io.meta, codes(pieces(io.state())), io.now());
  for (let round = 0; round < 12; round++) {
    for (;;) { const page = await io.pull(after ?? io.meta.cursor); if (page.items.length) { await take(io, page.items); if (after !== null) after = page.items.at(-1).r; } if (!page.more || !page.items.length) break; }
    if (after !== null) { after = null; io.meta.knows = KNOWS; await io.commit({ put: new Map(), drop: new Set(), sent: new Map(), changed: false }); }
    if (!(await send(io, skip))) return { full: skip.size };
  }
  throw new Error('busy');
}
