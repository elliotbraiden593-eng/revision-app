// The revision planner: which topics need work, a plan for the coming days, and what happens to each session.
// Everything here is worked out from the results that the app already has (attempts, mistakes, repeats, flashcards and mocks).
// It is kept in state.planner: { prefs, tasks, off, made }.
//   prefs  { subjects, days (minutes for Monday to Sunday), length, targets, exams, at }
//   tasks  { id, date, kind, subject, topic, paper, title, minutes, status, auto, why, at, ... }. `at` is when it last changed.
//   off    minutes on a date that stay free, because its owner moved a session away from it
//   made   the date when the plan was last brought up to date
import { SUBJECTS, TOPICS } from './registry.js';
import { PAPERS, available, evidence, dueItems, minutes, targetLevel, topicStats } from './plan.js';
import { addDays, dayStart, dueReviews } from './schedule.js';
import { dueCards, cardPool, LEARNED } from './cards.js';
import { hash } from './rng.js';
import { EXERCISES } from './code.js';

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const TIMES = [0, 15, 20, 30, 40, 45, 60, 75, 90, 105, 120, 150, 180, 210, 240, 300];
export const LENGTHS = [15, 20, 25, 30, 40, 45, 60];
export const GRADES = ['A*', 'A', 'B', 'C', 'D', 'E'];
export const KINDS = { topic: 'Topic practice', mistakes: 'Mistakes due', cards: 'Flashcards', code: 'C# practice', mock: 'Mock paper', own: 'Something else' };
export const STATUS = { todo: 'To do', done: 'Done', skipped: 'Skipped', deleted: 'Deleted' };
const CARD_MINUTES = 10, SHORTEST = 10, KEEP_DELETED = 60, TITLE = 120;
/** The level that questions for a target grade reach. */
const REACH = { 'A*': 4, A: 3, B: 3, C: 2, D: 2, E: 2 };

// Dates are local dates written as 2027-03-11, so a session stays on its day in every time zone.
export const dateOf = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const timeOf = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };
export const isDate = s => typeof s === 'string' && /^20\d\d-\d\d-\d\d$/.test(s) && dateOf(timeOf(s)) === s;
export const plus = (s, n) => dateOf(addDays(timeOf(s), n));
export const daysTo = (a, b) => Math.round((dayStart(timeOf(b)) - dayStart(timeOf(a))) / 864e5);
export const weekday = s => (new Date(timeOf(s)).getDay() + 6) % 7;
export const monday = s => plus(s, -weekday(s));

export const freshPlanner = () => ({ prefs: null, tasks: [], off: {}, made: '' });
export const defaultPrefs = () => ({ subjects: Object.keys(SUBJECTS), days: [45, 45, 45, 45, 45, 60, 60], length: 25, targets: {}, exams: [] });
const newId = (now = Date.now()) => `${now.toString(36)}${Math.floor(Math.random() * 1e9).toString(36)}`;
const live = t => t.status !== 'deleted';
export const tasksOn = (planner, date) => planner.tasks.filter(t => t.date === date && live(t)).sort((a, b) => a.order - b.order);
export const findTask = (planner, id) => planner.tasks.find(t => t.id === id && live(t));

// Which topics need work ----------
const papersOf = topic => PAPERS.filter(p => p.sections.some(s => s.topics.includes(topic)));
/** The next exam that can have this topic, on or after a date. An exam without a paper can have every topic of its subject. */
export function nextExam(prefs, topic, date) {
  const papers = new Set(papersOf(topic).map(p => p.id)), subject = TOPICS[topic].subject;
  return prefs.exams.filter(e => e.date >= date && (e.paper ? papers.has(e.paper) : e.subject === subject)).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))[0] || null;
}
/** True if every paper that can have this topic is over. */
const over = (prefs, topic, date) => { const papers = papersOf(topic); return papers.length > 0 && papers.every(p => prefs.exams.some(e => e.paper === p.id && e.date < date)); };
export const examName = e => (e.paper ? PAPERS.find(p => p.id === e.paper).name : e.name || `${SUBJECTS[e.subject].name} test`);
const short = date => new Date(timeOf(date)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });

/** Every topic that can be revised, the one that needs most work first, with the true reasons for it.
 *  Each result counts: marks won (recent ones more), the time since the last question, mistakes that are not fixed,
 *  marks lost in mocks and in real past papers, the level reached compared with the target grade, and the next exam. */
export const needs = (state, prefs, now = Date.now(), date = dateOf(now)) => forDate(results(state, prefs, dateOf(now)), prefs, date);
/** The part of `needs` that comes from the results. */
function results(state, prefs, date) {
  const stats = topicStats(state), last = {}, open = {}, mock = {}, paper = {}, on = new Set(available(state).map(c => c.topic));
  for (const a of evidence(state)) { last[a.topic] = Math.max(last[a.topic] || 0, a.at); if (a.mode === 'mock' || a.mode === 'mockp' || a.mode === 'paper') { const m = ((a.mode === 'paper' ? paper : mock)[a.topic] ||= { lost: 0, marks: 0 }); m.lost += a.marks - a.score; m.marks += a.marks; } }
  for (const m of state.mistakes) if (!m.fixed) open[m.topic] = (open[m.topic] || 0) + 1;
  return [...on].filter(k => prefs.subjects.includes(TOPICS[k].subject)).map(topic => {
    const s = stats[topic], subject = TOPICS[topic].subject, reasons = [];
    const add = (size, text) => { if (size > 0 && text) reasons.push({ size, text }); return size; };
    // A few marks say little, so the score starts from the middle and moves with every mark tried.
    const known = s.tries ? (s.strength * s.max + 0.45 * 8) / (s.max + 8) : 0.45, pct = s.tries ? Math.round(s.strength * 100) : 0;
    let score = add(1 - known, s.tries ? `${pct}% of marks so far` : 'Not tried yet');
    const idle = s.tries ? Math.max(0, daysTo(dateOf(last[topic]), date)) : 0; score += add(Math.min(idle / 28, 1) * 0.3, idle >= 7 ? `Last practised ${idle} days ago` : '');
    const n = open[topic] || 0; score += add(Math.min(n, 5) * 0.06, n ? `${n} ${n === 1 ? 'mistake' : 'mistakes'} not fixed yet` : '');
    const m = mock[topic]; if (m?.lost) score += add(m.lost / m.marks * 0.25, `${m.lost} of ${m.marks} marks lost in mocks`);
    const r = paper[topic]; if (r?.lost) score += add(r.lost / r.marks * 0.35, `${r.lost} of ${r.marks} marks lost in real papers`);
    const level = targetLevel(state, topic), reach = REACH[prefs.targets[subject]] || 3; if (s.tries && level < reach) score += (reach - level) * 0.06;
    return { topic, subject, score, level, tries: s.tries, reasons };
  });
}
/** Adds the exams, as they are on that date: the next one counts more as it comes closer, and topics whose papers are all over are left out. */
const forDate = (list, prefs, date) => list.filter(x => !over(prefs, x.topic, date)).map(({ reasons, ...x }) => {
  const e = nextExam(prefs, x.topic, date), d = e ? daysTo(date, e.date) : 0, size = e ? Math.max(0, 1 - d / 90) * 0.4 : 0, all = size ? [...reasons, { size, text: `${examName(e)} on ${short(e.date)}` }] : reasons;
  return { ...x, score: x.score + size, why: [...all].sort((a, b) => b.size - a.size).slice(0, 2).map(r => r.text) };
}).sort((a, b) => b.score - a.score || a.topic.localeCompare(b.topic));

// Making the plan ----------
const task = (x, now) => ({ id: newId(now), kind: 'topic', subject: '', topic: '', paper: '', title: '', minutes: 25, status: 'todo', auto: false, why: '', order: 0, at: now, ...x });
/** Sessions that the app chose and nobody has touched. Only these are ever replaced. */
const loose = t => t.auto && t.status === 'todo' && !t.did;
const nextOrder = (planner, date) => planner.tasks.reduce((n, t) => (t.date === date ? Math.max(n, t.order + 1) : n), 0);
/** The last day of the plan: the Sunday of next week. */
export const horizon = today => plus(monday(today), 13);

/** Brings the plan up to date with the latest results: once a day, or at once with `force`. Sessions that were started, finished, skipped, moved, edited or added by hand stay as they are. Returns true if something changed. */
export function refresh(state, now = Date.now(), force = false) {
  const P = state.planner, prefs = P.prefs, today = dateOf(now); if (!prefs || (!force && P.made === today)) return false;
  P.tasks = P.tasks.filter(t => !(loose(t) && t.date >= today) && !(t.status === 'deleted' && t.date < plus(today, -KEEP_DELETED)));
  P.off = Object.fromEntries(Object.entries(P.off).filter(([d]) => d >= today)); P.made = today;
  const from = results(state, prefs, today), used = {}, given = {}, count = {}; // used: the last date of each topic
  const note = t => { if (!t.topic) return; used[t.topic] = used[t.topic] > t.date ? used[t.topic] : t.date; count[t.topic] = (count[t.topic] || 0) + 1; given[t.subject] = (given[t.subject] || 0) + t.minutes; };
  for (const t of P.tasks) if (t.date >= plus(today, -6)) note(t);
  // One C# session a week, if there is an exercise left on a topic that is switched on.
  const coding = prefs.subjects.includes('cs') && codeReady(state), hasCode = date => P.tasks.some(t => t.kind === 'code' && monday(t.date) === monday(date));
  const reviews = reviewLoad(state, prefs); let left = 0; // minutes of mistakes that did not fit on an earlier day
  for (let date = today; date <= horizon(today); date = plus(date, 1)) {
    const base = forDate(from, prefs, date), weight = Object.fromEntries(prefs.subjects.map(s => { const top = base.filter(x => x.subject === s).slice(0, 6); return [s, top.length ? 0.5 + top.reduce((n, x) => n + x.score, 0) / top.length : 0]; }));
    const there = P.tasks.filter(t => t.date === date), has = kind => there.some(t => t.kind === kind); let free = prefs.days[weekday(date)] - (P.off[date] || 0) - there.reduce((n, t) => n + t.minutes, 0), order = nextOrder(P, date);
    const put = x => { const t = task({ date, auto: true, order: order++, ...x }, now); P.tasks.push(t); note(t); free -= t.minutes; };
    left += reviews(date, date === today);
    if (left && has('mistakes')) left = 0;
    else if (left && free >= SHORTEST) { const m = Math.min(Math.max(5, Math.ceil(left / 5) * 5), prefs.length, Math.max(10, Math.round(prefs.days[weekday(date)] / 10) * 5), free); put({ kind: 'mistakes', title: 'Mistakes due', minutes: m, why: 'Questions where you lost marks, coming back on time' }); left = Math.max(0, left - m); }
    if (free >= CARD_MINUTES + prefs.length && !has('cards') && cardsDue(state, prefs, date)) put({ kind: 'cards', title: 'Flashcards', minutes: CARD_MINUTES, why: 'Cards that are due for a repeat' });
    if (coding && weekday(date) >= hash(`code|${monday(date)}`) % 4 && free >= prefs.length + SHORTEST && !hasCode(date)) { const m = Math.max(15, prefs.length); if (free >= m) { put({ kind: 'code', subject: 'cs', title: 'C# practice', minutes: m, why: 'Write and test programs for Paper 1' }); given.cs = (given.cs || 0) + m; } }
    while (free >= SHORTEST) {
      const m = free - prefs.length >= SHORTEST ? prefs.length : Math.min(free, prefs.length + SHORTEST - 1), before = P.tasks.filter(t => t.date === date && t.topic).sort((a, b) => a.order - b.order).pop()?.subject;
      const at = x => x.score - (count[x.topic] || 0) * 0.35 + (hash(`${x.topic}|${monday(date)}`) % 1000) / 1e4; // a tiny shuffle, so that equal topics do not always come in the same order
      const fits = gap => base.filter(x => !used[x.topic] || Math.abs(daysTo(used[x.topic], date)) >= gap), list = fits(3).length ? fits(3) : fits(1); if (!list.length) break;
      const share = s => (given[s] || 0) / weight[s] + (s === before ? prefs.length * 0.4 : 0), subject = [...new Set(list.map(x => x.subject))].sort((a, b) => share(a) - share(b))[0];
      const x = list.filter(y => y.subject === subject).sort((a, b) => at(b) - at(a))[0]; put({ kind: 'topic', subject, topic: x.topic, title: TOPICS[x.topic].name, minutes: m, why: x.why.join('. ') });
    }
  }
  return true;
}
/** How many minutes of mistakes become due on each date. The first day also takes everything that is overdue. */
function reviewLoad(state, prefs) {
  const by = new Map(); for (const c of available(state)) by.set(`${c.typeId}|${c.variantId}`, c);
  const list = Object.values(state.reviews).map(r => ({ d: dateOf(r.due), c: by.get(`${r.typeId}|${r.variantId}`) })).filter(x => x.c && prefs.subjects.includes(x.c.subject));
  return (date, first) => list.filter(x => (first ? x.d <= date : x.d === date)).reduce((n, x) => n + minutes(x.c), 0);
}
const cardsDue = (state, prefs, date) => { const end = timeOf(plus(date, 1)) - 1; return cardPool(state).some(c => { const r = state.cards.seen[c.id]; return r && r.stage < LEARNED && r.due <= end && prefs.subjects.includes(c.subject); }); };

/** What a session of due mistakes or flashcards has right now. */
export const dueCount = (state, prefs, kind, now = Date.now()) => (kind === 'cards' ? dueCards(state, {}, now).length : mistakeItems(state, prefs, Infinity, now).length);

// The questions of a session ----------
/** Mistakes that are due in the chosen subjects, as many as fit. There is always at least one. */
export function mistakeItems(state, prefs, mins, now = Date.now()) {
  const pool = available(state).filter(c => !prefs || prefs.subjects.includes(c.subject)), got = dueItems(state, now, mins, pool);
  return got.length || !dueReviews(state.reviews, now).length ? got : dueItems(state, now, Infinity, pool).slice(0, 1);
}
/** Questions on one topic at the right level for its results so far, the least practised first, to fill the time. */
export function topicItems(state, topic, mins, rand = Math.random) {
  const seen = {}, key = c => `${c.typeId}|${c.variantId}|${c.contextId}`, level = targetLevel(state, topic); for (const a of state.attempts) seen[key(a)] = (seen[key(a)] || 0) + 1;
  const list = available(state).filter(c => c.topic === topic).map(c => ({ c, r: Math.abs(c.level - level) + Math.min(seen[key(c)] || 0, 4) * 0.6 + rand() * 0.6 + (c.theory ? 0.2 : 0) })).sort((a, b) => a.r - b.r).map(x => x.c), out = [], types = {}; let t = 0;
  for (let cap = 1; cap <= 3; cap++) for (const c of list) { if (out.includes(c) || (types[c.typeId] || 0) >= cap || t + minutes(c) > mins + 1) continue; out.push(c); types[c.typeId] = (types[c.typeId] || 0) + 1; t += minutes(c); }
  if (!out.length && list.length) out.push([...list].sort((a, b) => minutes(a) - minutes(b))[0]);
  return out.sort((a, b) => a.level - b.level);
}

// What happens to a session ----------
const change = (t, x, now) => Object.assign(t, x, { at: now });
/** Adds a session by hand. */
export function addTask(P, x, now = Date.now()) { const t = task({ ...x, auto: false, order: nextOrder(P, x.date) }, now); P.tasks.push(t); return t; }
/** Changes a session. It then belongs to its owner, and a new plan leaves it alone. */
export function editTask(P, id, x, now = Date.now()) { const t = findTask(P, id); if (!t) return null; if (x.date && x.date !== t.date) moveTask(P, id, x.date, now); return change(t, { ...x, auto: false, ...(t.topic !== x.topic || t.kind !== x.kind ? { why: '' } : {}) }, now); }
/** Moves a session to another day. The time that it leaves behind stays free. */
export function moveTask(P, id, date, now = Date.now()) {
  const t = findTask(P, id); if (!t || t.date === date) return t || null;
  if (t.date >= dateOf(now)) P.off[t.date] = (P.off[t.date] || 0) + t.minutes; if (P.off[date]) P.off[date] = Math.max(0, P.off[date] - t.minutes);
  return change(t, { order: nextOrder(P, date), date, auto: false, status: t.status === 'skipped' ? 'todo' : t.status }, now);
}
export const setStatus = (P, id, status, now = Date.now(), more = {}) => { const t = P.tasks.find(x => x.id === id); return t ? change(t, { status, doneAt: status === 'done' ? now : 0, ...more }, now) : null; };
/** Keeps the results of a session that was done in the app. It is finished when `end` is true and something was answered. */
export function report(P, id, { n, marks, score, sec }, end, now = Date.now()) {
  const t = findTask(P, id); if (!t || !n) return null; return change(t, { did: { n, marks, score, sec: Math.round(sec) }, ...(end ? { status: 'done', doneAt: now } : {}) }, now);
}
/** A finished round of flashcards also finishes the flashcards that are planned for today. */
export function cardsDone(P, now = Date.now()) { const t = P.tasks.find(t => t.kind === 'cards' && t.status === 'todo' && t.date === dateOf(now)); return t ? change(t, { status: 'done', doneAt: now }, now) : null; }
/** True if a C# exercise is left whose topic is switched on. */
export const codeReady = state => { const off = new Set(state.notTaught), r = state.code || {}; return EXERCISES.some(x => !r[x.id]?.done && !r[x.id]?.shown && !off.has(x.topic)); };
/** A finished C# exercise counts for the C# session that is planned for today, and ends it when there was enough to do for its time. */
export function codeDone(P, { marks, score, sec }, now = Date.now()) {
  const t = P.tasks.find(t => t.kind === 'code' && t.status === 'todo' && t.date === dateOf(now)); if (!t) return null; const d = t.did || { n: 0, marks: 0, score: 0, sec: 0 }, did = { n: d.n + 1, marks: d.marks + marks, score: d.score + score, sec: Math.round(d.sec + sec) }, end = did.marks * 2.1 >= t.minutes;
  return change(t, { did, ...(end ? { status: 'done', doneAt: now } : {}) }, now);
}
export const plannedMock = (P, paper, now = Date.now()) => P.tasks.find(t => t.kind === 'mock' && t.paper === paper && t.status === 'todo' && t.date === dateOf(now)) || null;
/** Sessions from the last two weeks that were not done. */
export const missed = (P, today) => P.tasks.filter(t => t.status === 'todo' && t.date < today && t.date >= plus(today, -14)).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.order - b.order));

/** Sessions and minutes of one week. Skipped sessions count as planned, but not as done. */
export function weekStats(P, start) {
  const end = plus(start, 6), list = P.tasks.filter(t => live(t) && t.date >= start && t.date <= end), of = s => list.filter(t => t.status === s), sum = l => l.reduce((n, t) => n + t.minutes, 0);
  return { all: list.length, done: of('done').length, skipped: of('skipped').length, left: of('todo').length, minutes: sum(list), doneMinutes: sum(of('done')) };
}
/** The topics that need most work and are not planned for the coming days or just done, at most two from each subject. */
export function recommended(state, now = Date.now(), n = 5) {
  const P = state.planner, today = dateOf(now), set = new Set(P.tasks.filter(t => (t.status === 'todo' && t.date >= today) || (t.status === 'done' && t.date > plus(today, -3))).map(t => t.topic)), per = {};
  return needs(state, P.prefs, now).filter(x => !set.has(x.topic) && (per[x.subject] = (per[x.subject] || 0) + 1) <= 2).slice(0, n);
}

// Reading a backup ----------
const obj = o => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}), arr = x => (Array.isArray(x) ? x : []), int = (n, a, b, or) => (Number.isFinite(n) ? Math.min(b, Math.max(a, Math.round(n))) : or), text = (s, n) => (typeof s === 'string' ? s.slice(0, n) : ''), own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
export function cleanPrefs(p) {
  if (!p || typeof p !== 'object') return null; const d = defaultPrefs(), subjects = [...new Set(arr(p.subjects))].filter(s => own(SUBJECTS, s));
  return { subjects: subjects.length ? subjects : d.subjects, days: DAYS.map((_, i) => int(arr(p.days)[i], 0, 600, 0)), length: LENGTHS.includes(p.length) ? p.length : d.length, targets: Object.fromEntries(Object.entries(obj(p.targets)).filter(([k, v]) => own(SUBJECTS, k) && GRADES.includes(v))),
    exams: arr(p.exams).filter(e => e && isDate(e.date) && (e.paper ? PAPERS.some(x => x.id === e.paper) : own(SUBJECTS, e.subject))).slice(0, 60).map(e => { const x = PAPERS.find(x => x.id === e.paper); return { id: text(e.id, 40) || newId(), paper: x ? x.id : '', subject: x ? x.subject : e.subject, name: x ? '' : text(e.name, 80), date: e.date }; }), at: int(p.at, 0, 1e14, 0) };
}
function cleanTask(t) {
  if (!t || typeof t.id !== 'string' || !/^\w{4,40}$/.test(t.id) || !isDate(t.date) || !own(KINDS, t.kind) || !own(STATUS, t.status)) return null;
  const topic = own(TOPICS, t.topic) ? t.topic : '', paper = PAPERS.find(p => p.id === t.paper), d = obj(t.did), did = d.n > 0 ? { n: int(d.n, 1, 1000, 1), marks: int(d.marks, 0, 1e4, 0), score: int(d.score, 0, 1e4, 0), sec: int(d.sec, 0, 1e6, 0) } : null;
  if ((t.kind === 'topic' && !topic) || (t.kind === 'mock' && !paper)) return null;
  return { id: t.id, date: t.date, kind: t.kind, subject: topic ? TOPICS[topic].subject : paper ? paper.subject : own(SUBJECTS, t.subject) ? t.subject : '', topic, paper: paper?.id || '', title: text(t.title, TITLE) || KINDS[t.kind], minutes: int(t.minutes, 5, 600, 25), status: t.status, auto: t.auto === true, why: text(t.why, 200), order: int(t.order, 0, 1e4, 0), at: int(t.at, 0, 1e14, 0), ...(t.doneAt ? { doneAt: int(t.doneAt, 0, 1e14, 0) } : {}), ...(did ? { did } : {}) };
}
export function cleanPlanner(p) {
  const x = obj(p), tasks = [...new Map(arr(x.tasks).slice(0, 2e4).map(cleanTask).filter(Boolean).map(t => [t.id, t])).values()];
  return { prefs: cleanPrefs(x.prefs), tasks, off: Object.fromEntries(Object.entries(obj(x.off)).filter(([d, n]) => isDate(d) && n > 0 && Number.isFinite(n))), made: isDate(x.made) ? x.made : '' };
}
