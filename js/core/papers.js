// Real past papers that were done on paper or in Goodnotes: the marks for each question, typed in by hand.
// state.papers is a list of { id, at, paper, name, date, timed, note, qs }. `at` is when it last changed, `date` is the day when the paper was done.
// A paper that was chosen from the list of real papers (pastpapers.js) also has `from`, the id in that list, and starts with all its questions.
// qs is a list of { n, topic, marks, got, why }: the number of the question, its topic, the marks it is worth, the marks won (null if not typed in yet) and the reason for lost marks.
// Nothing is counted twice: evidence() in plan.js turns finished rows into results, and the weak topics, mastery, the planner and readiness use them like answers in the app.
import { TOPICS } from './registry.js';
import { PAPERS } from './plan.js';
import { REASONS } from './mistakes.js';
import { dateOf, isDate, timeOf } from './planner.js';
import { rowDone } from './paperrows.js';
export { rowDone };
export const MOST = { rows: 80, marks: 40, name: 40, n: 8, note: 300 };
const fromList = x => (typeof x === 'string' && /^[a-z\d-]{4,24}$/.test(x) ? { from: x } : {});
export const paperOf = p => PAPERS.find(x => x.id === p.paper);
/** All marks of the real paper. */
export const fullMarks = p => paperOf(p).sections.reduce((n, s) => n + s.marks, 0);
/** The topics that this paper can have. */
export const topicsOf = p => new Set(paperOf(p).sections.flatMap(s => s.topics).filter(k => TOPICS[k]));
export const newPaper = (x, now = Date.now(), rand = Math.random) => ({ id: `${now.toString(36)}${Math.floor(rand() * 1e9).toString(36)}`, at: now, paper: x.paper, name: String(x.name || '').trim().slice(0, MOST.name), date: isDate(x.date) ? x.date : dateOf(now), timed: x.timed !== false, note: '', ...fromList(x.from), qs: x.qs || [] });
/** The number after "3" or "3b": the next part if the last one had a letter, or else the next question. */
export function nextNumber(qs) { const m = /^(\d+)([a-y])?$/i.exec(qs.at(-1)?.n.trim() ?? '0'); return !m ? '' : m[2] ? m[1] + String.fromCharCode(m[2].charCodeAt(0) + 1) : String(+m[1] + 1); }
/** What is wrong with a row, in words, or ''. A row that is only half filled in is not wrong. */
export const rowProblem = q => (Number.isInteger(q.marks) && Number.isInteger(q.got) && q.got > q.marks ? 'You cannot have more marks than the question is worth.' : '');
/** Marks typed in so far. `whole` is true when every mark of the paper is there. */
export function totals(p) {
  const l = p.qs.filter(rowDone), max = l.reduce((n, q) => n + q.marks, 0), got = l.reduce((n, q) => n + q.got, 0), full = fullMarks(p);
  return { n: l.length, open: p.qs.length - l.length, max, got, full, left: full - max, whole: max === full, share: max ? got / max : null };
}
/** Marks lost in each topic, the most first. Topics with full marks are at the end. */
export function byTopic(list) {
  const o = {}; for (const p of list) for (const q of p.qs) if (rowDone(q)) { const x = (o[q.topic] ||= { topic: q.topic, got: 0, max: 0, n: 0 }); x.got += q.got; x.max += q.marks; x.n++; }
  return Object.values(o).map(x => ({ ...x, lost: x.max - x.got })).sort((a, b) => b.lost - a.lost || a.got / a.max - b.got / b.max || a.topic.localeCompare(b.topic));
}
/** The rows with lost marks in the form that lostByReason() in mistakes.js reads. */
export const losses = list => list.flatMap(p => p.qs.filter(q => rowDone(q) && q.got < q.marks).map(q => ({ subject: paperOf(p).subject, topic: q.topic, reason: q.why, marks: q.marks, score: q.got })));
/** Papers that say something about the whole paper: at least 80% of its marks are typed in. Oldest first. */
export const scored = (list, f = {}) => list.filter(p => { const t = totals(p); return t.max >= 0.8 * t.full && (!f.subject || paperOf(p).subject === f.subject) && (f.timed === undefined || p.timed === f.timed) && (!f.from || timeOf(p.date) >= f.from); }).map(p => { const t = totals(p); return { id: p.id, title: paperOf(p).name, name: p.name, at: timeOf(p.date), got: t.got, max: t.max, timed: p.timed }; }).sort((a, b) => a.at - b.at);
/** Newest first. */
export const listed = list => [...list].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.at - a.at));

// Checks for a backup file and for the account.
const int = (x, a, b) => (Number.isInteger(x) && x >= a && x <= b ? x : null), text = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
export function cleanPaper(p) {
  if (!p || typeof p !== 'object' || typeof p.id !== 'string' || !/^\w{4,40}$/.test(p.id) || !Number.isFinite(p.at) || !PAPERS.some(x => x.id === p.paper) || !isDate(p.date)) return null;
  return { id: p.id, at: p.at, paper: p.paper, name: text(p.name, MOST.name), date: p.date, timed: p.timed === true, note: text(p.note, MOST.note), ...fromList(p.from), qs: (Array.isArray(p.qs) ? p.qs : []).filter(q => q && typeof q === 'object').slice(0, MOST.rows).map(q => ({ n: text(q.n, MOST.n), topic: typeof q.topic === 'string' && Object.hasOwn(TOPICS, q.topic) ? q.topic : '', marks: int(q.marks, 1, MOST.marks), got: int(q.got, 0, MOST.marks), why: REASONS.some(r => r[0] === q.why) ? q.why : '' })) };
}
export const cleanPapers = l => [...new Map((Array.isArray(l) ? l : []).map(cleanPaper).filter(Boolean).map(p => [p.id, p])).values()];
