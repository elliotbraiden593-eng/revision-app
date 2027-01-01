// Saved questions and past mocks: the short records that are kept with the progress, and the checks on imported files.
// The questions, answers and pen working are stored separately, see js/ui/store.js.
import { SUBJECTS } from './registry.js';
import { NOTE, sameQuestion, cleanBody, cleanPen } from './mistakes.js';
export const MOCKS = 10; // how many past mocks are kept
const newId = (now, rand) => `${now.toString(36)}${Math.floor(rand() * 1e9).toString(36)}`;
/** `link` is the place in a session that this copy follows, such as "1700000000000:2". */
export const savedEntry = (q, now, link = '', rand = Math.random) => ({ id: newId(now, rand), at: now, typeId: q.typeId, variantId: q.variantId, contextId: q.contextId, seed: q.seed, subject: q.subject, topic: q.topic, title: q.title, level: q.level, marks: q.marks, note: '', link, pen: false, typed: false, size: 0, tried: 0, score: 0 });
export const findSaved = (list, q) => list.find(x => sameQuestion(x, q));
/** Newest first. f: { subject, topic } */
export const pickSaved = (list, f = {}) => list.filter(x => (!f.subject || x.subject === f.subject) && (!f.topic || x.topic === f.topic)).sort((a, b) => b.at - a.at);
/** Was anything typed? The code that a coding question starts with does not count. */
export const typedIn = (q, a) => a.in.some(x => String(x ?? '').trim() && x !== q?.code);
/** The answers of a saved question. If the solution was already open, only the answers stay, and it can be done again. */
export function workOf(a) {
  const was = a.open; return { in: a.in.map(x => String(x ?? '')), res: a.in.map((_, i) => (was ? null : a.res?.[i] || null)), missed: a.in.map((_, i) => !was && !!a.missed?.[i]), hints: was ? 0 : a.hints || 0, open: false, award: {}, sec: was ? 0 : a.sec || 0 };
}
/** The record of a mock. rows: [{ marks, got, done, seen }] for each question. */
export const mockEntry = (s, rows, now) => ({ id: s.id, at: s.examEnded || now, title: s.title, practice: !!s.practice, ...(s.top ? { top: true } : {}), minutes: s.minutes || 0, used: Math.max(1, Math.round(((s.examEnded || now) - s.startedAt - (s.paused || 0)) / 60000)), n: rows.length, marked: rows.filter(r => r.done).length, got: rows.reduce((t, r) => t + (r.done ? r.got : 0), 0), max: rows.reduce((t, r) => t + r.marks, 0), seen: rows.flatMap((r, k) => (r.seen ? [k] : [])), size: 0 });

const n = Number.isFinite, str = x => typeof x === 'string', okId = x => str(x) && /^[\w-]{1,40}$/.test(x), num = (x, d = 0) => (n(x) ? x : d), list = x => (Array.isArray(x) ? x : []);
export const cleanSaved = x => (x && okId(x.id) && n(x.at) && n(x.marks) && n(x.seed) && str(x.typeId) && str(x.variantId) && str(x.topic) && Object.hasOwn(SUBJECTS, x.subject ?? '') ? { id: x.id, at: x.at, typeId: x.typeId, variantId: x.variantId, contextId: String(x.contextId), seed: x.seed, subject: x.subject, topic: x.topic, title: String(x.title || ''), level: num(x.level, 1), marks: x.marks, note: String(x.note || '').slice(0, NOTE), link: '', pen: false, typed: !!x.typed, size: num(x.size), tried: num(x.tried), score: num(x.score) } : null);
/** Checks the copy of one question with its answers and pen working. */
export function cleanWork(b, open) { const c = cleanBody(b); if (c.a) { c.a.open = open; if (b.a.seen) c.a.seen = true; } return { body: c, pen: b?.pen ? cleanPen(b.pen) : null }; }
export const cleanMock = m => (m && okId(m.id) && n(m.at) && n(m.n) && m.n > 0 && m.n < 200 && n(m.max) && n(m.got) ? { id: m.id, at: m.at, title: String(m.title || 'Mock'), practice: !!m.practice, ...(m.top ? { top: true } : {}), minutes: num(m.minutes), used: num(m.used), n: Math.floor(m.n), marked: num(m.marked), got: m.got, max: m.max, seen: list(m.seen).filter(k => Number.isInteger(k) && k >= 0 && k < m.n), size: num(m.size) } : null);
/** The questions of a mock from a file. Returns null if they cannot be read. */
export function cleanMockBody(b, count) {
  const items = list(b?.items); if (items.length !== count) return null;
  const out = items.map(x => (x && str(x.typeId) && str(x.variantId) && n(x.seed) ? { typeId: x.typeId, variantId: x.variantId, contextId: String(x.contextId), seed: x.seed, done: !!x.done, ...cleanWork(x, true) } : null)); return out.every(Boolean) ? out : null;
}
