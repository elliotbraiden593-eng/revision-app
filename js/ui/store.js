// Everything is kept on this device in IndexedDB. Nothing is sent anywhere.
const fresh = () => ({ v: 1, attempts: [], reviews: {}, notTaught: [], known: [], reports: [], approved: {}, settings: { theme: 'auto' }, lastBackup: 0 });
export let state = fresh();
export let session = null;
export let saved = true;
let db = null;
const open = () => new Promise((res, rej) => { const r = indexedDB.open('revision', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('ink'); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked')); });
const tx = (store, mode, f) => new Promise((res, rej) => { if (!db) return res(undefined); const t = db.transaction(store, mode), r = f(t.objectStore(store)); t.oncomplete = () => res(r && r.result); t.onerror = t.onabort = () => rej(t.error); });
export async function load() {
  try { db = await open(); const s = await tx('kv', 'readonly', o => o.get('state')); if (s) state = { ...fresh(), ...s }; session = (await tx('kv', 'readonly', o => o.get('session'))) || null; }
  catch { db = null; saved = false; }
}
const failed = () => { saved = false; document.dispatchEvent(new Event('storage-failed')); };
export const save = () => tx('kv', 'readwrite', o => o.put(state, 'state')).catch(failed);
export const saveSession = () => tx('kv', 'readwrite', o => o.put(session, 'session')).catch(failed);
export const setSession = async s => { if (!s || !session || s.id !== session.id) await tx('ink', 'readwrite', o => o.clear()).catch(failed); session = s; return saveSession(); };
export const getInk = k => tx('ink', 'readonly', o => o.get(k)).catch(() => undefined);
export const putInk = (k, v) => tx('ink', 'readwrite', o => o.put(v, k)).catch(failed);
export const askToKeep = () => navigator.storage?.persist?.().catch(() => false);
export const isKept = async () => { try { return await navigator.storage.persisted(); } catch { return false; } };

export const backup = () => JSON.stringify({ app: 'revision-app', version: 1, saved: new Date().toISOString(), state }, null, 1);
/** Checks a backup before anything is replaced. Returns the cleaned state or throws a readable error. */
export function readBackup(text) {
  let j; try { j = JSON.parse(text); } catch { throw new Error('That file is not a backup from this app.'); }
  if (j?.app !== 'revision-app' || !j.state) throw new Error('That file is not a backup from this app.');
  if (j.version > 1) throw new Error('That backup is from a newer version of the app. Update the app, then try again.');
  const s = j.state, arr = x => (Array.isArray(x) ? x : []), obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), n = Number.isFinite;
  return { ...fresh(),
    attempts: arr(s.attempts).filter(a => a && typeof a.topic === 'string' && n(a.marks) && n(a.score) && n(a.at)),
    reviews: Object.fromEntries(Object.entries(obj(s.reviews)).filter(([, r]) => r && n(r.due) && n(r.stage) && typeof r.typeId === 'string')),
    notTaught: arr(s.notTaught).filter(x => typeof x === 'string'), known: arr(s.known).filter(x => typeof x === 'string'), reports: arr(s.reports).filter(r => r && typeof r.typeId === 'string'),
    approved: obj(s.approved), settings: { theme: ['auto', 'light', 'dark'].includes(s.settings?.theme) ? s.settings.theme : 'auto' }, lastBackup: n(s.lastBackup) ? s.lastBackup : 0 };
}
export const replaceState = s => { state = s; return save(); };
/** Topics met for the first time take their starting position: off if not taught yet. */
export function meetTopics(topics) { const known = new Set(state.known || []), fresh = Object.keys(topics).filter(k => !known.has(k)); if (!fresh.length) return; state.known = [...known, ...fresh]; for (const k of fresh) if (topics[k].off && !state.notTaught.includes(k)) state.notTaught.push(k); return save(); }
