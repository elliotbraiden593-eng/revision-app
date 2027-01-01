// A private exam file: practice for a skeleton program that must not be public. The user loads the file on the device. It is never part of the app, the backup or the account.
// The file is data only. Every text is plain text with a little markup (see rich), so a file cannot bring in any code or page elements.
import { TOPICS } from './registry.js';
import { cleanRecord } from './code.js';
const str = (x, max = 4000) => (typeof x === 'string' ? x.replace(/\r/g, '').slice(0, max) : ''), arr = (x, max) => (Array.isArray(x) ? x.slice(0, max) : []), int = (x, a, b) => (Number.isInteger(x) ? Math.max(a, Math.min(b, x)) : a), ID = /^[a-z0-9]{2,30}$/;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Plain text to safe HTML: an empty line starts a new paragraph, lines with "- " are a list, `code`, **bold**, and a block between lines of ``` is a program. */
export function rich(text) {
  const line = s => esc(s).split(/(`[^`]+`)/).map((x, i) => (i % 2 ? `<code>${x.slice(1, -1)}</code>` : x.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'))).join('');
  return str(text, 20000).split(/^```\n([\s\S]*?)^```\n?/m).map((part, i) => (i % 2 ? `<pre tabindex="0">${esc(part.trimEnd())}</pre>` : part.split(/\n\s*\n/).filter(p => p.trim()).map(p => { const L = p.trim().split('\n'); let out = '', list = []; const end = () => { if (list.length) out += `<ul>${list.map(x => `<li>${line(x)}</li>`).join('')}</ul>`; list = []; }; let words = []; const say = () => { if (words.length) out += `<p>${line(words.join(' '))}</p>`; words = []; }; for (const l of L) if (/^- /.test(l)) { say(); list.push(l.slice(2)); } else { end(); words.push(l); } say(); end(); return out; }).join(''))).join('');
}
const files = x => Object.fromEntries(Object.entries(x && typeof x === 'object' && !Array.isArray(x) ? x : {}).slice(0, 6).filter(([k, v]) => /^[\w.-]{1,40}$/.test(k) && typeof v === 'string').map(([k, v]) => [k, str(v, 20000)]));
const topicOf = t => (TOPICS[`cs:${t}`] ? `cs:${t}` : ''), base = x => (x && typeof x === 'object' && ID.test(x.id) && topicOf(x.topic) && str(x.title) ? { id: x.id, topic: topicOf(x.topic), level: int(x.level, 1, 4), title: str(x.title, 120), exam: true } : null);
const KINDS = ['write', 'fix', 'predict', 'trace'];
function cleanTest(t) {
  if (!t || typeof t !== 'object') return null; const o = {}, list = k => arr(t[k], 40).filter(x => typeof x === 'string').map(x => str(x, 300)); for (const k of ['in', 'has', 'not']) if (Array.isArray(t[k])) o[k] = k === 'in' ? arr(t.in, 200).map(x => str(x, 200)) : list(k);
  for (const k of ['out', 'run', 'name', 'want', 'tip']) if (typeof t[k] === 'string') o[k] = str(t[k], 8000); if (t.files) o.files = files(t.files); if (t.left) o.left = files(t.left); if (t.hide) o.hide = true; return o.run || o.has || o.not || o.left || o.out !== undefined ? o : null;
}
function cleanTask(x, program) {
  const b = base(x); if (!b || !KINDS.includes(x.kind)) return null; const o = { ...b, kind: x.kind, marks: int(x.marks, 1, 30), minutes: int(x.minutes, 1, 90), task: rich(x.task), note: rich(x.note), hints: arr(x.hints, 3).map(rich) }; if (o.hints.length !== 3) return null;
  if (x.kind === 'predict') return x.code && x.out ? { ...o, code: str(x.code, 20000), out: str(x.out) } : null;
  if (x.kind === 'trace') { const cols = arr(x.cols, 10).map(c => str(c, 40)), rows = arr(x.rows, 30).map(r => arr(r, 10).map(c => str(c, 60))); return x.code && cols.length && rows.length && rows.every(r => r.length === cols.length) ? { ...o, code: str(x.code, 20000), cols, rows, given: int(x.given, 0, rows.length), label: int(x.label, 0, cols.length) } : null; }
  const tests = arr(x.tests, 12).map(cleanTest).filter(Boolean), show = arr(x.show, 20).filter(s => Array.isArray(s) && typeof s[1] === 'string').map(s => [rich(s[0]), str(s[1], 20000)]); return tests.length && show.length ? { ...o, start: str(x.start, 40000) || program, tests, show, ...(x.files ? { files: files(x.files) } : {}) } : null;
}
function cleanAsk(x) { const b = base(x), marks = arr(x?.marks, 20).filter(m => typeof m === 'string').map(rich), need = int(x?.need, 1, 20); return b && marks.length && str(x.ask) ? { ...b, ask: rich(x.ask), code: str(x.code, 20000), scheme: marks, marks: Math.min(marks.length, x.need ? need : marks.length), model: rich(x.model), group: str(x.group, 60) } : null; }
/** Reads the text of a file. Gives the checked content, or throws an error that people can read. */
export function readExam(text) {
  let j; try { j = JSON.parse(text); } catch { throw new Error('That is not an exam practice file.'); }
  if (j?.app !== 'revision-exam' || j.version !== 1) throw new Error(j?.app === 'revision-app' ? 'That is a backup. Import it in Settings.' : 'That is not an exam practice file for this version of the app.');
  const once = l => [...new Map(l.filter(Boolean).map(x => [x.id, x])).values()], program = str(j.program, 60000), out = { id: ID.test(j.id) ? j.id : 'exam', title: str(j.title, 80), about: rich(j.about), program, files: files(j.files), guide: arr(j.guide, 40).map(g => ({ title: str(g?.title, 100), text: rich(g?.text) })).filter(g => g.title && g.text), asks: once(arr(j.asks, 200).map(cleanAsk)), tasks: once(arr(j.tasks, 100).map(x => cleanTask(x, program))) };
  if (!out.title || !program || !(out.asks.length + out.tasks.length)) throw new Error('This exam practice file is empty or damaged.'); return out;
}
/** What is kept about one written question: the text, the ticked marks, and the last result. */
export function cleanAnswer(x) { if (!x || typeof x !== 'object') return null; const T = 8.64e15, o = { text: str(x.text, 8000), ticks: arr(x.ticks, 20).map(t => t === true) }; for (const [k, max] of [['at', T], ['done', T], ['got', 30], ['open', T], ['times', 999]]) if (Number.isFinite(x[k])) o[k] = Math.max(0, Math.min(max, x[k])); return o; }
/** The stored file and answers, checked again when the app opens. */
export function cleanLog(x) { const o = { asks: {}, tasks: {} }; for (const [id, a] of Object.entries(x?.asks || {})) { const r = ID.test(id) && cleanAnswer(a); if (r) o.asks[id] = r; } for (const [id, a] of Object.entries(x?.tasks || {})) { const r = ID.test(id) && cleanRecord(a); if (r) o.tasks[id] = r; } return o; }
export const askScore = (q, ticks) => Math.min(q.marks, ticks.filter(Boolean).length);
/** What to do next: the first question that was not answered, then the first task that was not solved. */
export const nextOf = (list, isDone, after) => { const i = list.findIndex(x => x.id === after); return [...list.slice(i + 1), ...list.slice(0, i + 1)].find(x => x.id !== after && !isDone(x)) || null; };
