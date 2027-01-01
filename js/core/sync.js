// Sync, the part without network or storage: cuts progress into small pieces, finds what changed, and puts the pieces of two devices together.
//
// A piece has a kind and an id, for example "review\nb-unsigned|b2d". Its value is plain data. The same piece has the same name on every device.
// For each account the device remembers (`meta`):
//   base   piece -> [change number in the account, short code of the value here at that time]. The code is '' if the piece was not here.
//   at     piece -> [code, time] for changes that were not sent yet
//   cursor the last change number that was read
//   gen    a mark that is also kept in the progress. If the two differ, the progress was replaced (a backup, or an old tab), and nothing that is missing counts as deleted.
import { TOPICS } from './registry.js';
import { GAPS, addDays } from './schedule.js';
import { cleanLog } from './methods.js';
import { cleanCards } from './cards.js';
import { cleanPlanner, cleanPrefs, isDate } from './planner.js';
import { cleanEntry } from './mistakes.js';
import { cleanSaved, cleanMock, MOCKS } from './saved.js';
import { cleanSettings } from './settings.js';
import { cleanCode, mergeRecord } from './code.js';
import { retopic } from './split.js';
import { cleanPaper } from './papers.js';

export const SEP = '\n';
export const nameOf = (kind, id) => `${kind}${SEP}${id}`;
export const cut = name => { const i = name.indexOf(SEP); return [name.slice(0, i), name.slice(i + 1)]; };
const isObj = x => x && typeof x === 'object' && !Array.isArray(x), n = Number.isFinite;

/** The value as text, always in the same order, without characters that the database cannot store. Equal values give equal text. */
export function canon(v) {
  if (v === undefined || v === null || typeof v === 'function') return 'null';
  if (typeof v === 'number') return n(v) ? JSON.stringify(v) : 'null';
  if (typeof v === 'string') return JSON.stringify(tidy(v));
  if (typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map(canon).join(',')}]`;
  return `{${Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => `${JSON.stringify(tidy(k))}:${canon(v[k])}`).join(',')}}`;
}
const tidy = s => s.replace(/\u0000/g, '').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '\ufffd');
/** A short code of a text (53 bits). */
export function code(s) {
  let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
const codeOf = v => (v === null || v === undefined ? '' : code(canon(v)));

// Progress as pieces ----------
/** Names for things that never change once they are there. Two with the same name on one device get a number, always in the same order. */
function once(list, name, put) { const seen = {}; for (const x of list) { const id = name(x), k = (seen[id] = (seen[id] || 0) + 1); put(k > 1 ? `${id}|${k}` : id, x); } }
const attemptId = a => `${a.at}|${a.typeId}|${a.variantId}|${a.contextId}|${a.mode || ''}`, methodId = x => `${x.at}|${x.key}`, reportId = r => `${r.at || 0}|${r.typeId}|${r.variantId}`;
const plain = t => { const { doneAt, ...x } = t; return doneAt ? t : x; };
const dayTasks = P => { const by = {}; for (const t of P.tasks) (by[t.date] ||= { tasks: [], off: 0 }).tasks.push(plain(t)); for (const [d, m] of Object.entries(P.off)) if (m) (by[d] ||= { tasks: [], off: 0 }).off = m; for (const x of Object.values(by)) x.tasks.sort((a, b) => (a.id < b.id ? -1 : 1)); return by; };
/** All pieces of the progress: Map of name -> value. The open session, unfinished rounds and settings of the device itself are not part of it. */
export function pieces(state) {
  const out = new Map(), put = (kind, id, v) => out.set(nameOf(kind, id), v);
  once(state.attempts, attemptId, (id, a) => put('attempt', id, a));
  for (const [k, r] of Object.entries(state.reviews)) put('review', k, r);
  const off = new Set(state.notTaught); for (const k of new Set([...state.known, ...off])) put('topic', k, { on: !off.has(k) });
  once(state.reports, reportId, (id, r) => put('report', id, r));
  for (const [k, v] of Object.entries(state.approved)) put('approved', k, v);
  for (const m of state.mistakes) put('mistake', m.id, m);
  for (const { link, ...x } of state.saved) put('saved', x.id, x);
  for (const m of state.mocks) put('mock', m.id, m);
  for (const m of state.scores) put('score', m.id, m);
  for (const p of state.papers || []) put('paper', p.id, p);
  once(state.methods.log, methodId, (id, x) => put('method', id, x));
  for (const [k, r] of Object.entries(state.cards.seen)) put('card', k, r);
  for (const c of state.cards.own) put('owncard', c.id, c);
  const P = state.planner; if (P.prefs) put('plan', 'prefs', P.prefs); if (P.made) put('plan', 'made', { date: P.made });
  for (const [d, x] of Object.entries(dayTasks(P))) put('plan', `day:${d}`, x);
  for (const [k, r] of Object.entries(cleanCode(state.code))) put('code', k, r); // the same record looks the same on every device
  const s = state.settings; if (s.theme && s.theme !== 'auto') put('setting', 'theme', { is: s.theme }); if (s.eraser) put('setting', 'eraser', { is: s.eraser }); if (s.practice) put('setting', 'practice', { is: s.practice });
  return out;
}
/** Codes of all pieces. */
export const codes = map => { const out = new Map(); for (const [k, v] of map) out.set(k, codeOf(v)); return out; };

/** Checks a value that came from the account, in the same way as a value from a backup file. Returns null if this version of the app cannot use it. */
export function clean(kind, id, v) {
  if (kind === 'approved') return n(v) || v === true ? v : null; if (!isObj(v)) return null; const str = x => typeof x === 'string';
  switch (kind) {
    case 'attempt': return str(v.topic) && str(v.typeId) && n(v.marks) && n(v.score) && n(v.at) ? v : null;
    case 'review': return n(v.due) && n(v.stage) && str(v.typeId) ? v : null;
    case 'topic': return typeof v.on === 'boolean' ? { on: v.on } : null;
    case 'report': return str(v.typeId) ? v : null;
    case 'mistake': { const m = cleanEntry(v); return m && m.id === id ? { ...m, pen: v.pen === true } : null; }
    case 'saved': { const x = cleanSaved(v); if (!x || x.id !== id) return null; delete x.link; return { ...x, pen: v.pen === true, ...(v.blank === true ? { blank: true } : {}) }; }
    case 'mock': { const m = cleanMock(v); return m && m.id === id ? m : null; }
    case 'score': { const m = cleanMock(v); if (!m || m.id !== id) return null; delete m.size; return m; }
    case 'paper': { const p = cleanPaper(v); return p && p.id === id ? p : null; }
    case 'method': return cleanLog([v])[0] || null;
    case 'card': return cleanCards({ seen: { [id]: v } }).seen[id] || null;
    case 'owncard': return cleanCards({ own: [v] }).own.find(c => c.id === id) || null;
    case 'plan': {
      if (id === 'prefs') return cleanPrefs(v); if (id === 'made') return isDate(v.date) ? { date: v.date } : null; const d = id.slice(4); if (!id.startsWith('day:') || !isDate(d)) return null;
      const p = cleanPlanner({ tasks: v.tasks, off: { [d]: v.off } }), tasks = p.tasks.filter(t => t.date === d).sort((a, b) => (a.id < b.id ? -1 : 1)); return tasks.length || p.off[d] ? { tasks, off: p.off[d] || 0 } : null;
    }
    case 'code': return cleanCode({ [id]: v })[id] || null;
    case 'setting': { const s = cleanSettings({ [id]: v.is }); return ['theme', 'eraser', 'practice'].includes(id) && s[id] !== undefined ? { is: s[id] } : null; }
  }
  return null;
}

/** Puts changed pieces into the progress. changes: Map of name -> value, or null for deleted. Objects that are already there are kept and filled again, because the open page may be using them. */
export function apply(state, changes) {
  const by = {}; for (const [name, v] of changes) { const [kind, id] = cut(name); (by[kind] ||= new Map()).set(id, v); }
  const list = (kind, get, set, idOf, sort) => { const c = by[kind]; if (!c) return; const now = get(), out = []; once(now, idOf, (id, x) => { if (!c.has(id)) return void out.push(x); const v = c.get(id); c.delete(id); if (v === null) return; if (kind !== 'attempt' && kind !== 'method') { for (const k of Object.keys(x)) if (!(k in v) && k !== 'link') delete x[k]; out.push(Object.assign(x, v)); } else out.push(v); }); for (const v of c.values()) if (v !== null) out.push(v); set(sort ? out.sort(sort) : out); };
  const map = (kind, o) => { for (const [k, v] of by[kind] || []) if (v === null) delete o[k]; else if (isObj(o[k]) && isObj(v)) { for (const x of Object.keys(o[k])) if (!(x in v)) delete o[k][x]; Object.assign(o[k], v); } else o[k] = v; }, old = (a, b) => a.at - b.at, id = x => x.id;
  list('attempt', () => state.attempts, x => (state.attempts = x), attemptId, old); map('review', state.reviews); map('approved', state.approved); map('card', state.cards.seen); if (by.code) map('code', (state.code ||= {}));
  if (by.topic) { const off = new Set(state.notTaught), known = new Set(state.known); for (const [k, v] of by.topic) if (v === null) { off.delete(k); known.delete(k); } else { known.add(k); if (v.on) off.delete(k); else off.add(k); } state.notTaught = [...off]; state.known = [...known]; }
  list('report', () => state.reports, x => (state.reports = x), reportId); list('mistake', () => state.mistakes, x => (state.mistakes = x), id, old); list('score', () => state.scores, x => (state.scores = x), id, old); list('method', () => state.methods.log, x => (state.methods.log = x), methodId, old); list('owncard', () => state.cards.own, x => (state.cards.own = x), id); list('paper', () => state.papers || [], x => (state.papers = x), id, old);
  list('saved', () => state.saved, x => (state.saved = x.map(y => ({ link: '', ...y }))), id, old); list('mock', () => state.mocks, x => (state.mocks = x), id, (a, b) => b.at - a.at); state.mocks = state.mocks.slice(0, MOCKS);
  if (by.plan) { const P = state.planner; for (const [k, v] of by.plan) if (k === 'prefs') P.prefs = v; else if (k === 'made') P.made = v?.date || ''; else { const d = k.slice(4), had = new Map(P.tasks.map(t => [t.id, t])); P.tasks = P.tasks.filter(t => t.date !== d); if (v?.off) P.off[d] = v.off; else delete P.off[d]; for (const t of v?.tasks || []) { const o = had.get(t.id); if (o && o.date === d) { for (const x of Object.keys(o)) if (!(x in t)) delete o[x]; P.tasks.push(Object.assign(o, t)); } else P.tasks.push({ ...t }); } } P.tasks = oneOfEach(P.tasks); }
  for (const [k, v] of by.setting || []) if (v === null) { if (k === 'theme') state.settings.theme = 'auto'; else delete state.settings[k]; } else state.settings[k] = v.is;
  retopic(state); // from a device that still has an older version of the app
}
/** A session that was moved on one device can still be on its old day on the other one. The last change counts. */
function oneOfEach(tasks) { const best = new Map(); for (const t of tasks) { const o = best.get(t.id); if (!o || t.at > o.at || (t.at === o.at && t.date > o.date)) best.set(t.id, t); } return tasks.filter(t => best.get(t.id) === t); }

// Two devices changed the same piece ----------
/** The time of a change, as far as the value itself tells it. 0 if it does not. */
export function ownTime(kind, id, v) {
  if (!isObj(v)) return kind === 'approved' && n(v) ? v : 0;
  if (kind === 'review') return addDays(v.due, -(GAPS[v.stage] || 0)); if (kind === 'mistake') return Math.max(v.at, v.fixed || 0); if (kind === 'plan') return id === 'prefs' ? v.at || 0 : id === 'made' ? 0 : Math.max(0, ...v.tasks.map(t => t.at)); return n(v.at) ? v.at : 0;
}
const loose = t => t.auto && t.status === 'todo' && !t.did, sameWork = (a, b) => a.kind === b.kind && a.topic === b.topic && a.paper === b.paper && a.from === b.from;
/** Decides between two versions. here and there: { v: value or null for deleted, t: time of the change or 0 }. The newer one counts. Something is only deleted if the deletion is clearly newer. `copy`: it is not known when this came to the device, for example from a backup. Then it stays, because its owner may have wanted it back. */
export function decide(kind, id, here, there) {
  if (here.v === null || there.v === null) { if (here.v === there.v) return there.v; const [gone, kept] = here.v === null ? [here, there] : [there, here]; return gone.t && kept.t && gone.t >= kept.t && !(kept.copy && kind !== 'review') ? null : kept.v; }
  if (kind === 'plan' && id === 'made') return here.v.date > there.v.date ? here.v : there.v;
  if (kind === 'plan' && id.startsWith('day:')) return joinDay(here, there);
  if (kind === 'code') return mergeRecord(there.v, here.v);
  if (kind === 'report' && (here.v.resolved || there.v.resolved)) return here.v.resolved ? here.v : there.v;
  return here.t > there.t ? here.v : there.v;
}
/** One day of the plan: everything that someone did, moved, changed or added on either device stays, and only one of the two plans fills the rest. */
function joinDay(here, there) {
  const a = new Map(here.v.tasks.map(t => [t.id, t])), b = new Map(there.v.tasks.map(t => [t.id, t])), kept = [], rest = here.t > there.t ? here.v.tasks : there.v.tasks;
  for (const id of new Set([...a.keys(), ...b.keys()])) { const x = a.get(id), y = b.get(id), t = x && y ? (x.at > y.at ? x : y) : x || y; if (!loose(t)) kept.push(t); }
  const ids = new Set(kept.map(t => t.id)), tasks = [...kept, ...rest.filter(t => loose(t) && !ids.has(t.id) && !kept.some(k => sameWork(k, t)))].sort((x, y) => (x.id < y.id ? -1 : 1)); return tasks.length || here.v.off || there.v.off ? { tasks, off: Math.max(here.v.off, there.v.off) } : null;
}

// What one device remembers about its account ----------
/** Goes up when the app learns a new kind of piece. An older version of the app has read past these pieces, so everything is read once more, see engine.js. */
export const KNOWS = 3;
/** True for something that was already read, when everything is read once more. Pieces that an older version could not use have an empty code. */
export const seenBefore = (was, r, d) => !!was && was[0] >= r && !(was[1] === '' && d !== null);
export const freshMeta = uid => ({ uid, knows: KNOWS, cursor: 0, base: {}, at: {}, gen: '', ok: 0, first: 0 });
/** Notes the time of every change that was not sent yet. Before the first round nobody knows when things were changed, so they get no time. */
export function stamp(meta, map, now) {
  const at = {}; for (const [k, c] of map) if (c !== (meta.base[k]?.[1] ?? '') && (meta.cursor || meta.base[k])) at[k] = meta.at[k]?.[0] === c ? meta.at[k] : [c, now];
  for (const k of Object.keys(meta.base)) if (meta.base[k][1] && !map.has(k) && !k.startsWith('work')) at[k] = meta.at[k]?.[0] === '' ? meta.at[k] : ['', now];
  for (const k of Object.keys(meta.at)) if (k.startsWith('work')) at[k] = meta.at[k]; meta.at = at; return meta;
}
/** Works out what to do with a page of changes from the account. Returns { apply: Map name -> value or null, base: { name: [rev, code] } }. Values are only from progress, not `work`. */
export function merge(state, meta, items) {
  const now = pieces(state), out = new Map(), base = {};
  for (const { k: kind, i: id, d, c, r } of items) {
    const name = nameOf(kind, id), mine = now.has(name) ? now.get(name) : null, theirs = d === null ? null : clean(kind, id, d), was = meta.base[name], here = codeOf(mine), there = codeOf(theirs);
    if (seenBefore(was, r, d)) continue;
    if (d !== null && theirs === null) { base[name] = [r, here && here === was?.[1] ? here : '']; continue; } // from a newer version of the app: left alone
    if (here === there) { base[name] = [r, here]; continue; }
    if (here === (was?.[1] ?? '')) { out.set(name, theirs); base[name] = [r, there]; continue; } // only changed there
    const known = meta.at[name]?.[0] === here ? meta.at[name][1] : 0, t = known || (mine === null ? 0 : ownTime(kind, id, mine)), v = decide(kind, id, { v: mine, t, copy: !known && !was }, { v: theirs, t: c }); base[name] = [r, there]; if (codeOf(v) !== here) out.set(name, v);
  }
  return { apply: out, base };
}
const ORDER = { mistake: 2, saved: 2, mock: 2 }; // these come after the questions and pen working that belong to them
/** Pieces that the account does not have yet: [{ k, i, d, c, b }]. */
export function pending(state, meta, now) {
  const map = pieces(state), out = [], add = (name, d, c0) => { const [k, i] = cut(name), t = meta.at[name]; out.push({ k, i, d, c: t?.[0] === c0 && t[1] ? t[1] : d === null ? now : ownTime(k, i, d), b: meta.base[name]?.[0] || 0, code: c0 }); };
  for (const [name, v] of map) { const c = codeOf(v); if (c !== (meta.base[name]?.[1] ?? '')) add(name, v, c); }
  for (const name of Object.keys(meta.base)) if (meta.base[name][1] && !map.has(name) && !name.startsWith('work')) add(name, null, '');
  return out.sort((a, b) => (ORDER[a.k] || 0) - (ORDER[b.k] || 0));
}
export { ORDER };
