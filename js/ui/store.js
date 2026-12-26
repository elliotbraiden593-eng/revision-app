// Everything is kept on this device in IndexedDB. Nothing is sent anywhere.
// In 'kv': 'state' (progress), 'session', and for each mistake 'm:id' (question and answers) and 'p:id' (pen working). The database version stays 1, so that an update never has to wait for another open tab.
import { cleanLog } from '../core/methods.js';
import { cleanCards } from '../core/cards.js';
import { SIZES } from '../core/eraser.js';
import { countOf, MINUTES } from '../core/sets.js';
import { packInk, unpackInk, toText, cleanEntry, cleanBody, cleanPen } from '../core/mistakes.js';
const fresh = () => ({ v: 1, attempts: [], reviews: {}, notTaught: [], known: [], reports: [], approved: {}, mistakes: [], methods: { log: [], round: null }, cards: { seen: {}, own: [], round: null }, settings: { theme: 'auto' }, lastBackup: 0 });
export let state = fresh();
export let session = null;
export let saved = true;
let db = null;
const open = () => new Promise((res, rej) => { const r = indexedDB.open('revision', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('ink'); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked')); });
const tx = (store, mode, f) => new Promise((res, rej) => { if (!db) return res(undefined); const t = db.transaction(store, mode), r = f(...[store].flat().map(x => t.objectStore(x))); t.oncomplete = () => res(r && r.result); t.onerror = t.onabort = () => rej(t.error); });
export async function load() {
  try { db = await open(); const s = await tx('kv', 'readonly', o => o.get('state')); if (s) state = { ...fresh(), ...s }; session = (await tx('kv', 'readonly', o => o.get('session'))) || null; }
  catch { db = null; saved = false; }
}
const failed = () => { saved = false; document.dispatchEvent(new Event('storage-failed')); };
export const save = () => tx('kv', 'readwrite', o => o.put(state, 'state')).catch(failed);
export const saveSession = () => tx('kv', 'readwrite', o => o.put(session, 'session')).catch(failed);
/** Changes the session. A "Practise more like this" set keeps the session it came from in `back`, so the pen working of both is kept. All other pen working is cleared, in the same step as the save, so closing the app cannot leave one without the other. */
export const setSession = s => {
  session = s; const keep = new Set(); for (let x = s; x; x = x.back) keep.add(x.id);
  return tx(['kv', 'ink'], 'readwrite', (kv, ink) => { kv.put(s, 'session'); const all = ink.getAllKeys(); all.onsuccess = () => all.result.forEach(k => { if (!keep.has(String(k).split(':')[0])) ink.delete(k); }); }).catch(failed);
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
  return tx(['kv', 'ink'], 'readwrite', (kv, ink) => { const g = ink.get(inkKey); g.onsuccess = () => { const pen = g.result?.strokes?.length ? packInk(g.result) : null; m.pen = !!pen; m.size = JSON.stringify(body).length + (pen ? pen.b.length : 0); if (pen) kv.put(pen, `p:${m.id}`); kv.put(body, `m:${m.id}`); kv.put(state, 'state'); kv.put(session, 'session'); }; })
    .catch(async () => { m.pen = false; m.size = 0; await save(); await saveSession(); if (saved) document.dispatchEvent(new Event('mistake-cut')); });
}
export const getMistake = id => tx('kv', 'readonly', kv => kv.get(`m:${id}`)).catch(() => undefined);
export const getPen = async id => { try { const p = await tx('kv', 'readonly', kv => kv.get(`p:${id}`)); return p ? unpackInk(p) : null; } catch { return null; } };
export function deleteMistakes(ids) { const gone = new Set(ids); state.mistakes = state.mistakes.filter(m => !gone.has(m.id)); return tx('kv', 'readwrite', kv => { for (const id of gone) { kv.delete(`m:${id}`); kv.delete(`p:${id}`); } kv.put(state, 'state'); }).catch(failed); }
/** Deletes only the pen working of these mistakes, to free some space. */
export async function deletePens(list) { for (const m of list) { const p = await tx('kv', 'readonly', kv => kv.get(`p:${m.id}`)).catch(() => null); m.size = Math.max(0, m.size - (p?.b.length || 0)); m.pen = false; } return tx('kv', 'readwrite', kv => { for (const m of list) kv.delete(`p:${m.id}`); kv.put(state, 'state'); }).catch(failed); }
/** How much space this website uses on the device. `low` is true when it is time to warn. */
export async function space() { try { const { usage, quota } = await navigator.storage.estimate(); return Number.isFinite(usage) && quota ? { usage, quota, low: usage / quota > .8 || quota - usage < 30e6 } : null; } catch { return null; } }

const BOOK = () => IDBKeyRange.bound('m:', 'q:', false, true); // every key that starts with m: or p:
/** The backup as a list of text pieces. Version 2 adds the Mistake book with its pen working. */
export async function backup() {
  const out = [JSON.stringify({ app: 'revision-app', version: 2, saved: new Date().toISOString(), state }).slice(0, -1), ',"book":{'], ids = state.mistakes.map(m => m.id);
  for (let i = 0; i < ids.length; i++) { const b = await getMistake(ids[i]), p = await tx('kv', 'readonly', kv => kv.get(`p:${ids[i]}`)).catch(() => null); out.push(`${i ? ',' : ''}${JSON.stringify(ids[i])}:${JSON.stringify({ ...(b || {}), ...(p ? { pen: { H: p.H, W: p.W, b: toText(p.b) } } : {}) })}`); }
  out.push('}}'); return out;
}
/** Settings from a backup. `keys` (keypad or keyboard) belongs to the device, so it is left out. */
const cleanSettings = s => { const o = { theme: ['auto', 'light', 'dark'].includes(s?.theme) ? s.theme : 'auto' }, p = s?.practice; if (Object.hasOwn(SIZES, s?.eraser ?? '')) o.eraser = s.eraser; if (p && typeof p === 'object') o.practice = { by: p.by === 'time' ? 'time' : 'count', count: countOf(p.count), minutes: MINUTES.includes(p.minutes) ? p.minutes : 20 }; return o; };
/** Checks a backup before anything is replaced. Returns the cleaned state and the Mistake book, or throws a readable error. `book` is null for an old backup, which knows nothing about mistakes. */
export function readBackup(text) {
  let j; try { j = JSON.parse(text); } catch { throw new Error('That file is not a backup from this app.'); }
  if (j?.app !== 'revision-app' || !j.state) throw new Error('That file is not a backup from this app.');
  if (j.version > 2) throw new Error('That backup is from a newer version of the app. Update the app, then try again.');
  const s = j.state, arr = x => (Array.isArray(x) ? x : []), obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), n = Number.isFinite;
  const old = !(j.version >= 2), mistakes = old ? [] : [...new Map(arr(s.mistakes).map(cleanEntry).filter(Boolean).map(m => [m.id, m])).values()], book = old ? null : new Map(mistakes.map(m => { const b = Object.hasOwn(obj(j.book), m.id) ? j.book[m.id] : null, pen = b?.pen ? cleanPen(b.pen) : null; m.pen = !!pen; return [m.id, { body: cleanBody(b), pen }]; }));
  return { book, state: { ...fresh(), mistakes,
    attempts: arr(s.attempts).filter(a => a && typeof a.topic === 'string' && n(a.marks) && n(a.score) && n(a.at)),
    reviews: Object.fromEntries(Object.entries(obj(s.reviews)).filter(([, r]) => r && n(r.due) && n(r.stage) && typeof r.typeId === 'string')),
    notTaught: arr(s.notTaught).filter(x => typeof x === 'string'), known: arr(s.known).filter(x => typeof x === 'string'), reports: arr(s.reports).filter(r => r && typeof r.typeId === 'string'),
    approved: obj(s.approved), methods: s.methods ? { log: cleanLog(s.methods.log), round: null } : null, cards: s.cards ? cleanCards(s.cards) : null, settings: cleanSettings(s.settings), lastBackup: n(s.lastBackup) ? s.lastBackup : 0 } };
}
/** Puts an imported backup in place, all in one step. A backup from before the Mistake book, "Pick the method" or the flashcards leaves those parts on this device as they are. Returns false, with nothing changed, if there is not enough space. */
export async function replaceAll({ state: s, book }) {
  const before = state; state = { ...s, settings: { ...before.settings, ...s.settings }, methods: s.methods || before.methods, cards: s.cards || before.cards, ...(book ? {} : { mistakes: before.mistakes }) };
  try { await tx('kv', 'readwrite', kv => { if (book) { kv.delete(BOOK()); for (const [id, x] of book) { kv.put(x.body, `m:${id}`); if (x.pen) kv.put(x.pen, `p:${id}`); } } kv.put(state, 'state'); }); return true; } catch { state = before; return false; }
}
/** Topics met for the first time take their starting position: off if not taught yet. */
export function meetTopics(topics) { const known = new Set(state.known || []), fresh = Object.keys(topics).filter(k => !known.has(k)); if (!fresh.length) return; state.known = [...known, ...fresh]; for (const k of fresh) if (topics[k].off && !state.notTaught.includes(k)) state.notTaught.push(k); return save(); }
