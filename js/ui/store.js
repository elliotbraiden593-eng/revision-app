// Everything is kept on this device in IndexedDB. This file sends nothing. With an account, js/ui/cloud.js also copies it to the account.
// In 'kv': 'state' (progress), 'session', and for each mistake 'm:id' (question and answers) and 'p:id' (pen working).
// Saved questions are the same with 's:id' and 't:id'. A past mock is 'x:id' (all questions and answers) and 'y:id:k' (pen working of question k).
// With an account: 'sync' is what this device remembers about it (see js/core/sync.js), 'd:key' the time when a stored question or drawing was replaced, and 'before' the progress from before the first sync.
// 'exam' is a private exam file and 'exam-log' the answers to it (see js/core/exam.js). They are not in the backup and never go to the account.
// The database version stays 1, so that an update never has to wait for another open tab.
import { cleanLog } from '../core/methods.js';
import { cleanCards } from '../core/cards.js';
import { cleanPlanner, freshPlanner } from '../core/planner.js';
import { cleanSettings } from '../core/settings.js';
import { cleanCode } from '../core/code.js';
import { parentOf, retopic } from '../core/split.js';
import { cleanPapers } from '../core/papers.js';
import { packInk, unpackInk, toText, cleanEntry, cleanBody, cleanPen } from '../core/mistakes.js';
import { cleanLog as cleanExamLog } from '../core/exam.js';
import { cleanSaved, cleanWork, cleanMock, cleanMockBody, MOCKS } from '../core/saved.js';
const fresh = () => ({ v: 1, attempts: [], reviews: {}, notTaught: [], known: [], reports: [], approved: {}, mistakes: [], saved: [], mocks: [], scores: [], papers: [], methods: { log: [], round: null }, cards: { seen: {}, own: [], round: null }, planner: freshPlanner(), code: {}, settings: { theme: 'auto' }, lastBackup: 0 });
export let state = fresh();
export let session = null;
export let exam = null, examLog = { asks: {}, tasks: {} };
export let saved = true;
let db = null;
/** A second account on the same device gets its own database, so that the progress of two people is never mixed. */
export const MAIN = 'revision';
export function dbName() { try { return localStorage.getItem('revision-db') || MAIN; } catch { return MAIN; } }
const open = () => new Promise((res, rej) => { const r = indexedDB.open(dbName(), 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('ink'); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked')); });
const tx = (store, mode, f) => new Promise((res, rej) => { if (!db) return res(undefined); const t = db.transaction(store, mode), r = f(...[store].flat().map(x => t.objectStore(x))); t.oncomplete = () => res(r && r.result); t.onerror = t.onabort = () => rej(t.error); });
export async function load() { listen();
  try { db = await open(); const s = await tx('kv', 'readonly', o => o.get('state')); if (s) state = { ...fresh(), ...s }; keepScores(); retopic(state); session = (await tx('kv', 'readonly', o => o.get('session'))) || null; await readExamParts(); }
  catch { db = null; saved = false; }
}
/** The scores of all finished mocks, for the history on the Progress page. The mocks themselves are only kept for the last few papers. */
function keepScores() { const has = new Map(state.scores.map(m => [m.id, m])); for (const { size, ...m } of state.mocks) has.set(m.id, m); state.scores = [...has.values()].sort((a, b) => a.at - b.at); }
const failed = () => { saved = false; document.dispatchEvent(new Event('storage-failed')); };
let edits = 0;
const told = () => { edits++; document.dispatchEvent(new Event('progress-saved')); tabs?.postMessage('saved'); };
export const save = () => { told(); return tx('kv', 'readwrite', o => o.put(state, 'state')).catch(failed); };
// Another tab of the app saved something: this one reads it, so that it never saves old progress over new.
let tabs = null, soon = 0;
function listen() { if (tabs || typeof BroadcastChannel !== 'function') return; tabs = new BroadcastChannel(`revision:${dbName()}`); tabs.onmessage = e => { if (e.data === 'wiped') return location.reload(); clearTimeout(soon); soon = setTimeout(reread, 150); }; }
async function reread() { const was = edits, s = await tx('kv', 'readonly', o => o.get('state')).catch(() => null); if (!s) return; if (was !== edits) return void (soon = setTimeout(reread, 150)); state = { ...fresh(), ...s }; keepScores(); retopic(state); await readExamParts().catch(() => {}); if (meta) meta = (await tx('kv', 'readonly', o => o.get('sync')).catch(() => null)) || meta; document.dispatchEvent(new Event('progress-changed')); }
async function readExamParts() { exam = (await tx('kv', 'readonly', o => o.get('exam'))) || null; examLog = cleanExamLog(await tx('kv', 'readonly', o => o.get('exam-log'))); }
export const saveExam = () => { told(); return tx('kv', 'readwrite', o => o.put(examLog, 'exam-log')).catch(failed); };
/** Keeps a private exam file, or takes it away with its answers. Returns false, with nothing changed, if there is no space. */
export async function putExam(x) { try { await tx('kv', 'readwrite', o => { if (x) o.put(x, 'exam'); else { o.delete('exam'); o.delete('exam-log'); } }); } catch { return false; } exam = x; if (!x) examLog = { asks: {}, tasks: {} }; told(); return true; }
export const saveSession = () => tx('kv', 'readwrite', o => o.put(session, 'session')).catch(failed);
/** Changes the session. A "Practise more like this" set keeps the session it came from in `back`, so the pen working of both is kept. All other pen working is cleared, in the same step as the save, so closing the app cannot leave one without the other. */
export const setSession = (s, inks = {}) => { // inks: pen working to begin with, by question number
  session = s; const keep = new Set(); for (let x = s; x; x = x.back) keep.add(x.id);
  return tx(['kv', 'ink'], 'readwrite', (kv, ink) => { kv.put(s, 'session'); const all = ink.getAllKeys(); all.onsuccess = () => all.result.forEach(k => { if (!keep.has(String(k).split(':')[0])) ink.delete(k); }); for (const [k, v] of Object.entries(inks)) if (v) ink.put(v, `${s.id}:${k}`); }).catch(failed);
};
export const getInk = k => tx('ink', 'readonly', o => o.get(k)).catch(() => undefined);
export const putInk = (k, v) => tx('ink', 'readwrite', o => o.put(v, k)).catch(failed);
/** Clears the pen working of flashcards. It is only for the card on the screen. */
export const dropCardInk = () => tx('ink', 'readwrite', o => o.delete(IDBKeyRange.bound('cards:', 'cards;', false, true))).catch(failed);
export const askToKeep = () => navigator.storage?.persist?.().catch(() => false);
export const isKept = async () => { try { return await navigator.storage.persisted(); } catch { return false; } };

// The Mistake book ----------
/** Saves progress, session and a new mistake in one step, with a copy of its pen working. If there is no space for it, the marks are still saved. */
export function saveMistake(m, body, inkKey) {
  told();
  return tx(['kv', 'ink'], 'readwrite', (kv, ink) => { const g = ink.get(inkKey); g.onsuccess = () => { const pen = g.result?.strokes?.length ? packInk(g.result) : null; m.pen = !!pen; m.size = JSON.stringify(body).length + (pen ? pen.b.length : 0); if (pen) kv.put(pen, `p:${m.id}`); kv.put(body, `m:${m.id}`); kv.put(state, 'state'); kv.put(session, 'session'); }; })
    .catch(async () => { m.pen = false; m.size = 0; await save(); await saveSession(); if (saved) document.dispatchEvent(new Event('mistake-cut')); });
}
export const getMistake = id => tx('kv', 'readonly', kv => kv.get(`m:${id}`)).catch(() => undefined);
export const getPen = async id => { try { const p = await tx('kv', 'readonly', kv => kv.get(`p:${id}`)); return p ? unpackInk(p) : null; } catch { return null; } };
export function deleteMistakes(ids) { told(); const gone = new Set(ids); state.mistakes = state.mistakes.filter(m => !gone.has(m.id)); return tx('kv', 'readwrite', kv => { for (const id of gone) { kv.delete(`m:${id}`); kv.delete(`p:${id}`); } kv.put(state, 'state'); }).catch(failed); }
/** Deletes only the pen working of these mistakes, to free some space. */
export async function deletePens(list) { told(); for (const m of list) { const p = await tx('kv', 'readonly', kv => kv.get(`p:${m.id}`)).catch(() => null); m.size = Math.max(0, m.size - (p?.b.length || 0)); m.pen = false; } return tx('kv', 'readwrite', kv => { for (const m of list) kv.delete(`p:${m.id}`); kv.put(state, 'state'); }).catch(failed); }
// Saved questions and past mocks ----------
/** Keeps a copy of a question with its answers, and with the pen working under inkKey, or the drawing `pen`. x is its record in state.saved. Returns false, with nothing changed, if there is no space. */
export function keepSaved(x, body, inkKey, pen = null) {
  told();
  return tx(['kv', 'ink'], 'readwrite', (kv, ink) => { const put = d => { const p = d?.strokes?.length ? packInk(d) : null; x.pen = !!p; x.size = JSON.stringify(body).length + (p ? p.b.length : 0); if (p) kv.put(p, `t:${x.id}`); else kv.delete(`t:${x.id}`); kv.put(body, `s:${x.id}`); kv.put(Date.now(), `d:s:${x.id}`); if (p) kv.put(Date.now(), `d:t:${x.id}`); kv.put(state, 'state'); }; if (!inkKey) return put(pen); const g = ink.get(inkKey); g.onsuccess = () => put(g.result); }).then(() => true, () => false);
}
const pack = k => tx('kv', 'readonly', kv => kv.get(k)).catch(() => null), drawing = async k => { try { const p = await pack(k); return p ? unpackInk(p) : null; } catch { return null; } };
export const getSaved = async id => ({ body: await pack(`s:${id}`), pen: await drawing(`t:${id}`) });
export function dropSaved(ids) { told(); const gone = new Set(ids); state.saved = state.saved.filter(x => !gone.has(x.id)); return tx('kv', 'readwrite', kv => { for (const id of gone) { kv.delete(`s:${id}`); kv.delete(`t:${id}`); } kv.put(state, 'state'); }).catch(failed); }
const mockKeys = (kv, id) => { kv.delete(`x:${id}`); kv.delete(IDBKeyRange.bound(`y:${id}:`, `y:${id};`, false, true)); };
/** Keeps a finished mock with all its answers and pen working, and only the newest ones. items: [{ typeId, ..., done, q, a }]. If there is no space, the older mocks stay, and only the score of this one is kept. */
export function keepMock(m, items) {
  told(); const before = state.mocks, all = [m, ...before.filter(x => x.id !== m.id)].sort((a, b) => b.at - a.at); state.mocks = all.slice(0, MOCKS); keepScores(); const body = JSON.parse(JSON.stringify({ items })); m.size = JSON.stringify(body).length;
  return tx(['kv', 'ink'], 'readwrite', (kv, ink) => { for (const x of all.slice(MOCKS)) mockKeys(kv, x.id); mockKeys(kv, m.id); kv.put(body, `x:${m.id}`); kv.put(Date.now(), `d:x:${m.id}`); let left = items.length; items.forEach((_, k) => { const g = ink.get(`${m.id}:${k}`); g.onsuccess = () => { if (g.result?.strokes?.length) { const p = packInk(g.result); m.size += p.b.length; kv.put(p, `y:${m.id}:${k}`); kv.put(Date.now(), `d:y:${m.id}:${k}`); } if (!--left) kv.put(state, 'state'); }; }); }).then(() => true, () => { state.mocks = before; save(); return false; });
}
export const getMock = id => pack(`x:${id}`), getMockPen = (id, k) => drawing(`y:${id}:${k}`);
export function deleteMock(id) { told(); state.mocks = state.mocks.filter(m => m.id !== id); state.scores = state.scores.filter(m => m.id !== id); return tx('kv', 'readwrite', kv => { mockKeys(kv, id); kv.put(state, 'state'); }).catch(failed); }

/** How much space this website uses on the device. `low` is true when it is time to warn. */
export async function space() { try { const { usage, quota } = await navigator.storage.estimate(); return Number.isFinite(usage) && quota ? { usage, quota, low: usage / quota > .8 || quota - usage < 30e6 } : null; } catch { return null; } }

const BOOK = () => IDBKeyRange.bound('m:', 'q:', false, true); // every key that starts with m: or p:
/** The backup as a list of text pieces. Version 2 has the Mistake book with its pen working in `book`. Saved questions and past mocks are in `keep`. */
export async function backup(of = state) {
  const state = of, out = [JSON.stringify({ app: 'revision-app', version: 2, saved: new Date().toISOString(), state }).slice(0, -1), ',"book":{'], ids = state.mistakes.map(m => m.id);
  for (let i = 0; i < ids.length; i++) { const b = await getMistake(ids[i]), p = await tx('kv', 'readonly', kv => kv.get(`p:${ids[i]}`)).catch(() => null); out.push(`${i ? ',' : ''}${JSON.stringify(ids[i])}:${JSON.stringify({ ...(b || {}), ...(p ? { pen: { H: p.H, W: p.W, b: toText(p.b) } } : {}) })}`); }
  out.push('},"keep":{'); let first = true; const add = (k, v) => { out.push(`${first ? '' : ','}${JSON.stringify(k)}:${JSON.stringify(v)}`); first = false; }, text = p => (p ? { pen: { H: p.H, W: p.W, b: toText(p.b) } } : {});
  for (const x of state.saved) add(`s:${x.id}`, { ...((await pack(`s:${x.id}`)) || {}), ...text(await pack(`t:${x.id}`)) });
  for (const m of state.mocks) { const b = await getMock(m.id); if (!b) continue; const items = []; for (const [k, it] of b.items.entries()) items.push({ ...it, ...text(await pack(`y:${m.id}:${k}`)) }); add(`x:${m.id}`, { items }); }
  out.push('}}'); return out;
}
/** Checks a backup before anything is replaced. Returns the cleaned state and the Mistake book, or throws a readable error. `book` is null for an old backup, which knows nothing about mistakes. */
export function readBackup(text) {
  let j; try { j = JSON.parse(text); } catch { throw new Error('That file is not a backup from this app.'); }
  if (j?.app !== 'revision-app' || !j.state) throw new Error('That file is not a backup from this app.');
  if (j.version > 2) throw new Error('That backup is from a newer version of the app. Update the app, then try again.');
  const s = j.state, arr = x => (Array.isArray(x) ? x : []), obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), n = Number.isFinite;
  const old = !(j.version >= 2), mistakes = old ? [] : [...new Map(arr(s.mistakes).map(cleanEntry).filter(Boolean).map(m => [m.id, m])).values()], book = old ? null : new Map(mistakes.map(m => { const b = Object.hasOwn(obj(j.book), m.id) ? j.book[m.id] : null, pen = b?.pen ? cleanPen(b.pen) : null; m.pen = !!pen; return [m.id, { body: cleanBody(b), pen }]; }));
  const keep = obj(j.keep), at = k => (Object.hasOwn(keep, k) ? keep[k] : null), once = l => [...new Map(l.map(x => [x.id, x])).values()], works = new Map();
  const kept = Array.isArray(s.saved) ? once(s.saved.map(cleanSaved).filter(Boolean)) : null, mocks = Array.isArray(s.mocks) ? once(s.mocks.map(cleanMock).filter(Boolean)).filter(m => { const items = cleanMockBody(at(`x:${m.id}`), m.n); if (!items) return false; works.set(`x:${m.id}`, { items: items.map(({ body, pen, ...it }) => ({ ...it, ...body })) }); items.forEach((x, k) => { if (x.pen) works.set(`y:${m.id}:${k}`, x.pen); }); return true; }).sort((a, b) => b.at - a.at).slice(0, MOCKS) : null;
  for (const x of kept || []) { const w = cleanWork(at(`s:${x.id}`), false); x.pen = !!w.pen; works.set(`s:${x.id}`, w.body); if (w.pen) works.set(`t:${x.id}`, w.pen); }
  const scores = Array.isArray(s.scores) ? once(s.scores.map(cleanMock).filter(Boolean)).map(({ size, ...m }) => m) : null;
  return { book, works, state: { ...fresh(), mistakes, saved: kept, mocks, scores, papers: Array.isArray(s.papers) ? cleanPapers(s.papers) : null,
    attempts: arr(s.attempts).filter(a => a && typeof a.topic === 'string' && n(a.marks) && n(a.score) && n(a.at)),
    reviews: Object.fromEntries(Object.entries(obj(s.reviews)).filter(([, r]) => r && n(r.due) && n(r.stage) && typeof r.typeId === 'string')),
    notTaught: arr(s.notTaught).filter(x => typeof x === 'string'), known: arr(s.known).filter(x => typeof x === 'string'), reports: arr(s.reports).filter(r => r && typeof r.typeId === 'string'),
    approved: obj(s.approved), methods: s.methods ? { log: cleanLog(s.methods.log), round: null } : null, cards: s.cards ? cleanCards(s.cards) : null, planner: s.planner ? cleanPlanner(s.planner) : null, code: s.code ? cleanCode(s.code) : null, settings: cleanSettings(s.settings), lastBackup: n(s.lastBackup) ? s.lastBackup : 0 } };
}
/** Puts an imported backup in place, all in one step. A backup from before the Mistake book, "Pick the method", the flashcards, saved questions, past mocks, the planner, the C# exercises or the real past papers leaves those parts on this device as they are. Returns false, with nothing changed, if there is not enough space. */
export async function replaceAll({ state: s, book, works = new Map() }) {
  const before = state; state = { ...s, settings: { ...before.settings, ...s.settings }, methods: s.methods || before.methods, cards: s.cards || before.cards, planner: s.planner || before.planner, code: s.code || before.code, papers: s.papers || before.papers, ...(before.paperClock ? { paperClock: before.paperClock } : {}), saved: s.saved || before.saved, mocks: s.mocks || before.mocks, scores: s.scores || (s.mocks ? [] : before.scores), ...(book ? {} : { mistakes: before.mistakes }) }; keepScores(); retopic(state); told();
  try { await tx('kv', 'readwrite', kv => { if (book) { kv.delete(BOOK()); for (const [id, x] of book) { kv.put(x.body, `m:${id}`); if (x.pen) kv.put(x.pen, `p:${id}`); } } for (const k of [...(s.saved ? ['s', 't'] : []), ...(s.mocks ? ['x', 'y'] : [])]) kv.delete(IDBKeyRange.bound(`${k}:`, `${k};`, false, true)); for (const [k, v] of works) kv.put(v, k); kv.put(state, 'state'); }); return true; } catch { state = before; return false; }
}
/** Topics met for the first time take their starting position: off if not taught yet. A topic that was split off from another one starts like that one. */
export function meetTopics(topics) { const known = new Set(state.known || []), fresh = Object.keys(topics).filter(k => !known.has(k)); if (!fresh.length) return; state.known = [...known, ...fresh]; for (const k of fresh) if ((known.has(parentOf(k)) ? state.notTaught.includes(parentOf(k)) : topics[k].off) && !state.notTaught.includes(k)) state.notTaught.push(k); return save(); }

// With an account ----------
const PARTS = [['m:', 'n'], ['p:', 'q'], ['s:', 'u'], ['x:', 'z']], ranges = PARTS.map(([a, b]) => () => IDBKeyRange.bound(a, b, false, true)); // m: p: s: t: x: y:
const plainPen = p => (p?.b instanceof Uint8Array ? { H: p.H, W: p.W, b: toText(p.b) } : p), mark = () => Math.random().toString(36).slice(2);
/** What this device remembers about its account, or null. */
export let meta = null;
export const setMeta = m => { meta = m; return tx('kv', 'readwrite', kv => (m ? kv.put(m, 'sync') : kv.delete('sync'))).catch(failed); };
/** Reads the notes about the account again, because another tab may have synced. If the progress in memory is not the one that belongs to them, everything is compared again from the start, and nothing counts as deleted. */
export async function readMeta() {
  const m = (await tx('kv', 'readonly', kv => kv.get('sync'))) || null; if (!m) return (meta = null); meta = m; if (state.gen === m.gen) return m;
  const s = await tx('kv', 'readonly', kv => kv.get('state')); if (s?.gen === m.gen) { state = { ...fresh(), ...s }; retopic(state); return m; }
  Object.assign(m, { cursor: 0, base: {}, at: {} }); return m;
}
/** The copy of the progress from just before the first sync. The questions and drawings are not copied, because a sync never deletes them at first. */
export const keepBefore = () => tx('kv', 'readwrite', kv => kv.put({ at: Date.now(), state: JSON.parse(JSON.stringify(state)) }, 'before'));
export const getBefore = () => tx('kv', 'readonly', kv => kv.get('before')).catch(() => null);
/** The storage for js/core/engine.js. */
export const syncStore = {
  state: () => state, get meta() { return meta; }, now: () => Date.now(),
  keys: async () => { const out = []; for (const r of ranges) out.push(...((await tx('kv', 'readonly', kv => kv.getAllKeys(r()))) || [])); return out; },
  async dirty() { const r = () => IDBKeyRange.bound('d:', 'e', false, true), [keys, times] = await Promise.all([tx('kv', 'readonly', kv => kv.getAllKeys(r())), tx('kv', 'readonly', kv => kv.getAll(r()))]); return new Map((keys || []).map((k, i) => [k.slice(2), times[i]])); },
  read: async key => plainPen((await tx('kv', 'readonly', kv => kv.get(key))) || null),
  async commit({ put, drop, sent, changed }) {
    state.gen = meta.gen = mark();
    try { await tx('kv', 'readwrite', kv => { for (const [k, v] of put) kv.put(v, k); for (const k of drop) { kv.delete(k); kv.delete(`d:${k}`); } for (const [k, t] of sent) { const g = kv.get(`d:${k}`); g.onsuccess = () => { if (g.result === t) kv.delete(`d:${k}`); }; } kv.put(state, 'state'); kv.put(meta, 'sync'); }); }
    catch { meta.gen = ''; throw new Error('space'); }
    tabs?.postMessage('synced'); if (changed) document.dispatchEvent(new Event('progress-changed'));
  }
};
/** Is there anything on this device that its owner would miss? */
export const hasProgress = () => !!(state.attempts.length || state.mistakes.length || state.saved.length || state.scores.length || state.papers.length || state.cards.own.length || Object.keys(state.cards.seen).length || state.methods.log.length || state.planner.prefs || Object.keys(state.code).length);
/** Opens another database from the next start on. */
export function useDb(name) { try { if (name === MAIN) localStorage.removeItem('revision-db'); else localStorage.setItem('revision-db', name); } catch { /* the main one is used */ } location.reload(); }
/** Deletes the progress in this database, and only this. */
export const wipe = () => tx(['kv', 'ink'], 'readwrite', (kv, ink) => { kv.clear(); ink.clear(); }).then(() => tabs?.postMessage('wiped'));
