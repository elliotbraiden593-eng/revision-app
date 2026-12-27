// The Mistake book: a copy of each question where marks were lost, the reason for it, and small pen drawings.
import { cleanWorking } from './working.js';
import { rebuild, SUBJECTS, TOPICS } from './registry.js';
import { textOf } from './more.js';

export const REASONS = [['method', 'Didn’t know the method'], ['slip', 'Silly slip'], ['misread', 'Misread it'], ['time', 'Ran out of time'], ['other', 'Other']];
export const reasonName = k => REASONS.find(r => r[0] === k)?.[1] || 'No reason yet';
export const NOTE = 300; // longest note, in characters
const FIELDS = ['typeId', 'variantId', 'contextId', 'seed', 'subject', 'topic', 'title', 'level', 'marks', 'calc', 'theory', 'ref', 'also', 'minutes', 'stem', 'diagram', 'parts', 'hints', 'solution', 'work', 'solutionDiagram', 'markScheme', 'mistake', 'code', 'rawText'];
/** A plain copy of a question. It stays the same even if the generator is changed later. */
export const freeze = q => JSON.parse(JSON.stringify(Object.fromEntries(FIELDS.filter(k => q[k] !== undefined).map(k => [k, q[k]]))));
const same = (a, b) => textOf(a) === textOf(b) && JSON.stringify(a.parts.map(p => p.answer.value ?? p.answer.values)) === JSON.stringify(b.parts.map(p => p.answer.value ?? p.answer.values));
/** The question of a mistake with exactly the same words and numbers: built again if nothing has changed, or else the copy. */
export function questionOf(m, body) {
  let live = null; try { live = rebuild(m); } catch { /* the copy is used */ }
  const copy = body?.q; if (!copy) return live;
  return live && same(freeze(live), copy) ? live : { ...copy, frozen: true };
}
/** The short record that is kept with the progress. The question, the answers and the pen working are stored separately. */
export const entry = (q, a, score, mode, now, rand = Math.random) => ({ id: `${now.toString(36)}${Math.floor(rand() * 1e9).toString(36)}`, at: now, typeId: q.typeId, variantId: q.variantId, contextId: q.contextId, seed: q.seed, subject: q.subject, topic: q.topic, title: q.title, level: q.level, marks: q.marks, score, mode, reason: REASONS.some(r => r[0] === a.reason) ? a.reason : '', note: String(a.note || '').slice(0, NOTE), fixed: 0, size: 0, pen: false });
export const sameQuestion = (a, b) => ['typeId', 'variantId', 'contextId', 'seed'].every(k => a[k] === b[k]);
/** Newest first. f: { subject, topic, reason ('none' for no reason), fixed } */
export const pickMistakes = (list, f = {}) => list.filter(m => !!m.fixed === !!f.fixed && (!f.subject || m.subject === f.subject) && (!f.topic || m.topic === f.topic) && (!f.reason || (f.reason === 'none' ? !m.reason : m.reason === f.reason))).sort((a, b) => b.at - a.at);

export const ENOUGH = 10;
const TIPS = {
  method: 'Read the worked solutions of two of these mistakes, then use “Practise more like this” until the method feels familiar.',
  slip: 'Write one step on each line, and put your answer back into the question to check it.',
  misread: 'Before you start, underline what the question asks for, the units and the accuracy.',
  time: 'Move on when a question takes much longer than its marks are worth, and come back to it at the end.',
  other: 'Add a short note to these mistakes, so that you can see what they have in common.'
};
/** Marks lost for each reason, for one subject or for all of them. Advice needs at least ENOUGH mistakes with a reason. */
export function lostByReason(list, subject = '') {
  const L = list.filter(m => !subject || m.subject === subject), rows = [...REASONS, ['', 'No reason yet']].map(([k, name]) => { const x = L.filter(m => (m.reason || '') === k); return { key: k, name, count: x.length, marks: x.reduce((t, m) => t + m.marks - m.score, 0) }; });
  const tagged = L.filter(m => m.reason).length, sum = rows.filter(r => r.key).reduce((t, r) => t + r.marks, 0), top = rows.filter(r => r.key).sort((a, b) => b.marks - a.marks || b.count - a.count)[0];
  return { rows, tagged, missing: Math.max(0, ENOUGH - tagged), total: rows.reduce((t, r) => t + r.marks, 0), advice: tagged >= ENOUGH && sum ? { key: top.key, name: top.name, share: Math.round(top.marks / sum * 100), tip: TIPS[top.key] } : null };
}

// Pen drawings: whole numbers, stored as the step from one point to the next. Nothing is lost, and it needs about a tenth of the space.
export function packInk({ strokes, H, W }) {
  const out = [], put = v => { v = v < 0 ? -2 * v - 1 : 2 * v; while (v > 127) { out.push(v % 128 + 128); v = Math.floor(v / 128); } out.push(v); };
  for (const s of strokes) { put(s.length); let o = [0, 0, 0]; for (const p of s) { const n = [Math.round(p[0] * 10), Math.round(p[1] * 10), Math.round((p[2] ?? .5) * 100)]; n.forEach((v, i) => put(v - o[i])); o = n; } }
  return { H, W: W || Math.ceil(Math.max(0, ...strokes.map(s => s.reduce((m, p) => Math.max(m, p[0]), 0)))) + 12, b: Uint8Array.from(out) };
}
export function unpackInk({ H, W, b }) {
  let i = 0; const get = () => { let v = 0, k = 1, x; do { if (i >= b.length) throw new Error('cut off'); x = b[i++]; v += (x & 127) * k; k *= 128; } while (x > 127); return v % 2 ? -(v + 1) / 2 : v / 2; }, strokes = [];
  while (i < b.length) { const n = get(); if (!(n >= 0 && n <= b.length)) throw new Error('not a drawing'); const s = [], o = [0, 0, 0]; for (let k = 0; k < n; k++) { for (let j = 0; j < 3; j++) o[j] += get(); s.push([o[0] / 10, o[1] / 10, o[2] / 100]); } strokes.push(s); }
  return { strokes, H, W };
}
export const toText = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
export const fromText = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));

// Checks for an imported file. Anything odd in a copied question means that the question is built again from its seed instead.
const n = Number.isFinite, str = x => typeof x === 'string', list = x => Array.isArray(x);
export const ODD = /<\s*\/?\s*(script|iframe|object|embed|link|meta|style|form|base|img|a|foreignObject|animate|set|use)[\s>/]|<[^>]*[\s/"']on\w+\s*=|javascript:/i;
const texts = (x, out = []) => { if (str(x)) out.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(v => texts(v, out)); return out; };
export const cleanEntry = m => (m && str(m.id) && /^[\w-]{1,40}$/.test(m.id) && n(m.at) && n(m.marks) && n(m.score) && n(m.seed) && str(m.typeId) && str(m.variantId) && str(m.topic) && SUBJECTS[m.subject] ? { id: m.id, at: m.at, typeId: m.typeId, variantId: m.variantId, contextId: String(m.contextId), seed: m.seed, subject: m.subject, topic: m.topic, title: String(m.title || ''), level: n(m.level) ? m.level : 1, marks: m.marks, score: m.score, mode: String(m.mode || ''), reason: REASONS.some(r => r[0] === m.reason) ? m.reason : '', note: String(m.note || '').slice(0, NOTE), fixed: n(m.fixed) ? m.fixed : 0, size: n(m.size) ? m.size : 0, pen: false } : null);
export function cleanBody(b) {
  const raw = b?.q, q = raw && typeof raw === 'object' && raw.work !== undefined && !(list(raw.parts) && list(raw.markScheme) && cleanWorking(raw.work, raw.parts.length, raw.markScheme.length)) ? { ...raw, work: undefined } : raw, a = b?.a, okQ = q && str(q.stem) && str(q.topic) && TOPICS[q.topic] && SUBJECTS[q.subject] && n(q.marks) && n(q.level) && n(q.minutes) && str(q.mistake) && str(q.title) && list(q.hints) && list(q.solution) && list(q.markScheme) && list(q.parts) && q.parts.every(p => p && str(p.prompt) && n(p.marks) && str(p.answer?.kind)) && [...q.hints, ...q.solution].every(str) && q.markScheme.every(m => m && str(m.code) && str(m.text) && n(m.part)) && (!q.also || (list(q.also) && q.also.every(k => TOPICS[k]))) && !texts(q).some(t => ODD.test(t));
  const okA = a && ['in', 'res', 'missed'].every(k => list(a[k])) && a.award && typeof a.award === 'object';
  return { q: okQ ? q : null, a: okA ? { in: a.in.map(x => String(x ?? '')), res: a.res.map(r => (r && typeof r === 'object' ? { ok: !!r.ok, ...(r.blank ? { blank: true } : {}), ...(str(r.note) ? { note: r.note } : {}), ...(str(r.error) ? { error: r.error } : {}) } : null)), missed: a.missed.map(Boolean), hints: n(a.hints) ? a.hints : 0, open: true, award: Object.fromEntries(Object.entries(a.award).filter(([k, v]) => /^\d+$/.test(k) && v === true)), sec: n(a.sec) ? a.sec : 0 } : null };
}
export function cleanPen(p) { try { const b = fromText(p.b), d = { H: Math.min(4000, Math.max(100, +p.H || 400)), W: Math.min(4000, Math.max(50, +p.W || 700)), b }; unpackInk(d); return d; } catch { return null; } }
