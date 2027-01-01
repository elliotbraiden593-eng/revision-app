// The numbers on the Progress page. All of them are worked out from the saved results each time. Nothing is estimated or made up.
import { CATALOGUE, LEVELS, SUBJECTS, TOPICS } from './registry.js';
import { PAPERS, evidence } from './plan.js';
import { scored } from './papers.js';
import { addDays, dayStart } from './schedule.js';

export const DAY = 864e5;
export const RANGES = [[7, '7 days'], [30, '30 days'], [90, '90 days'], [0, 'All time']];
export const subjectOf = a => TOPICS[a.topic]?.subject || '';
/** Attempts of the last `days` days, today included. 0 means all of them. */
export function within(attempts, days, now = Date.now()) { const from = days ? addDays(now, 1 - days) : -Infinity; return attempts.filter(a => a.at >= from); }
const of = (attempts, subject) => (subject ? attempts.filter(a => subjectOf(a) === subject) : attempts);

/** Totals of a list of attempts. `right` has full marks, `wrong` lost at least one mark. */
export function totals(list) {
  const t = { n: list.length, right: 0, wrong: 0, score: 0, marks: 0, sec: 0 };
  for (const a of list) { if (a.score >= a.marks) t.right++; else t.wrong++; t.score += a.score; t.marks += a.marks; t.sec += a.sec > 0 ? a.sec : 0; }
  t.share = t.marks ? t.score / t.marks : null; return t;
}
/** Days in a row with at least one answered question. Today only counts once something was answered, but it does not break the streak before. */
export function streak(attempts, now = Date.now()) {
  const days = new Set(attempts.map(a => dayStart(a.at))); let d = dayStart(now), n = 0; if (!days.has(d)) d = addDays(d, -1); while (days.has(d)) { n++; d = addDays(d, -1); }
  let best = 0, run = 0, last = null; for (const x of [...days].sort((a, b) => a - b)) { run = last !== null && addDays(last, 1) === x ? run + 1 : 1; best = Math.max(best, run); last = x; } return { now: n, best, today: days.has(dayStart(now)) };
}
const mondayOf = t => { const d = new Date(dayStart(t)); return addDays(d.getTime(), -((d.getDay() + 6) % 7)); }, monthOf = t => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), 1).getTime(); };
/** Results in equal steps of time: days for one week, weeks up to half a year, then months. Steps without results are there too, with nothing in them. */
export function overTime(attempts, days, now = Date.now()) {
  const list = within(attempts, days, now).filter(a => a.at <= now + DAY && subjectOf(a)).sort((a, b) => a.at - b.at); if (!list.length) return { unit: 'day', steps: [] };
  const from = days ? addDays(now, 1 - days) : dayStart(list[0].at), unit = days === 7 ? 'day' : (now - from) / DAY > 183 ? 'month' : 'week';
  const start = unit === 'day' ? dayStart : unit === 'week' ? mondayOf : monthOf, next = t => (unit === 'day' ? addDays(t, 1) : unit === 'week' ? addDays(t, 7) : monthOf(addDays(t, 32))), steps = [], at = new Map();
  for (let t = start(from); t <= now; t = next(t)) { const s = { start: Math.max(t, from), end: next(t), list: [], by: {} }; steps.push(s); at.set(t, s); }
  for (const a of list) (at.get(start(a.at)) || steps.at(-1)).list.push(a);
  for (const s of steps) { s.all = totals(s.list); for (const k of Object.keys(SUBJECTS)) s.by[k] = totals(of(s.list, k)); delete s.list; }
  return { unit, steps };
}

// Mastery ----------
export const GROUPS = [['none', 'Not started', 0], ['learning', 'Learning', 0], ['developing', 'Developing', 40], ['strong', 'Strong', 65], ['mastered', 'Mastered', 85]];
/** What "Mastered" needs, apart from a score of 85% or more. */
export const NEEDS = { questions: 8, hard: 3, days: 2 };
const TOP = {}; for (const c of CATALOGUE) TOP[c.topic] = Math.max(TOP[c.topic] || 0, c.level);
/** The highest level that counts as hard in a topic: Exam-style, or the highest one that the topic has. */
const hardOf = topic => Math.min(3, TOP[topic] || 3);
const WEIGHT = [0, 0.6, 0.8, 1, 1.2];
/** Mastery of one topic from its attempts, from 0 to 100:
 *  the share of marks (harder questions and recent answers count more), times how much there is to go on, how even the last
 *  results are, and how long ago the last question was. Easy questions alone can reach 55%, and Standard ones 75%. */
export function masteryOf(topic, list, now = Date.now()) {
  const tries = list.length; if (!tries) return { topic, tries, value: 0, group: 'none', missing: [] };
  let got = 0, max = 0, last = 0, level = 1; const days = new Set(), hard = hardOf(topic), done = {};
  for (const a of list) {
    const w = (WEIGHT[a.level] || 1) * Math.pow(0.5, Math.max(0, now - a.at) / DAY / 90); got += w * a.score * (a.hints >= 3 ? 0.8 : 1); max += w * a.marks;
    last = Math.max(last, a.at); days.add(dayStart(a.at)); (done[Math.min(a.level, hard)] ||= []).push(a);
  }
  // A level counts once two questions of it, or of a harder one, were tried with at least half of the marks.
  for (let l = hard; l > 1; l--) { const x = Object.entries(done).filter(([k]) => +k >= l).flatMap(e => e[1]), t = totals(x); if (t.n >= 2 && t.share >= 0.5) { level = l; break; } }
  const enough = 1 - Math.exp(-max / 20), recent = [...list].sort((a, b) => a.at - b.at).slice(-6), even = 0.85 + 0.15 * recent.filter(a => a.score >= 0.7 * a.marks).length / recent.length, idle = (now - last) / DAY, fade = 1 - 0.3 * Math.min(1, Math.max(0, idle - 14) / 106);
  let value = Math.round(100 * Math.min(got / max * enough * even * fade, level >= hard ? 1 : level === 2 ? 0.75 : 0.55));
  const n = (done[hard] || []).length, missing = [tries < NEEDS.questions && `${NEEDS.questions - tries} more question${NEEDS.questions - tries === 1 ? '' : 's'}`, n < NEEDS.hard && `${NEEDS.hard - n} more at the level “${LEVELS[hard]}”${hard < 4 ? ' or harder' : ''}`, days.size < NEEDS.days && 'practice on another day'].filter(Boolean);
  if (missing.length) value = Math.min(value, 84);
  return { topic, tries, value, group: GROUPS.filter(g => g[0] !== 'none' && value >= g[2]).at(-1)[0], missing, last };
}
/** Mastery of every topic in the specification that has questions. */
export function mastery(state, now = Date.now()) { const by = {}; for (const a of evidence(state)) (by[a.topic] ||= []).push(a); return Object.fromEntries(Object.keys(TOPICS).map(k => [k, masteryOf(k, by[k] || [], now)])); }
export const groupName = k => GROUPS.find(g => g[0] === k)[1];
/** How many topics of a subject are in each group. */
export const groupCounts = (M, subject) => { const l = Object.values(M).filter(m => !subject || TOPICS[m.topic].subject === subject); return GROUPS.map(([key, name]) => ({ key, name, n: l.filter(m => m.group === key).length })); };
/** The topics with the best and the lowest mastery, out of the ones with at least three questions. */
export function bestAndWeakest(M, subject, n = 5) { const l = Object.values(M).filter(m => m.tries >= 3 && (!subject || TOPICS[m.topic].subject === subject)).sort((a, b) => b.value - a.value || b.tries - a.tries), best = l.slice(0, Math.min(n, Math.ceil(l.length / 2))); return { best, weakest: l.slice(best.length).slice(-n).reverse() }; }

// Mocks and readiness ----------
export const paperOf = m => PAPERS.find(p => p.name === m.title) || null;
/** Scores of all finished mocks, oldest first. f: { subject, days, practice, top }. top: the mocks with only A* questions. */
export const mockScores = (state, f = {}, now = Date.now()) => state.scores.filter(m => m.marked && m.max > 0 && (!f.subject || paperOf(m)?.subject === f.subject) && (f.practice === undefined || m.practice === f.practice) && (f.top === undefined || !!m.top === f.top) && (!f.days || m.at >= addDays(now, 1 - f.days))).sort((a, b) => a.at - b.at);
export const ENOUGH = 20; // questions in a subject before it gets a readiness score
/** An indication of how ready a subject is, from 0 to 100, and never a grade: 60% is the average mastery of all its specification points
 *  (0 for the ones not started), 15% is how many of them were practised, and 25% is the average of the last three mocks in Exam mode and real papers in exam time.
 *  Mocks with only A* questions are harder than a real paper, so they do not count here. */
export function readiness(state, subject, M = mastery(state), now = Date.now()) {
  const l = Object.values(M).filter(m => TOPICS[m.topic].subject === subject), n = of(state.attempts, subject).length, started = l.filter(m => m.tries).length, mocks = [...mockScores(state, { subject, practice: false, top: false }, now), ...scored(state.papers || [], { subject, timed: true })].sort((a, b) => a.at - b.at).slice(-3);
  const know = l.reduce((t, m) => t + m.value, 0) / l.length / 100, cover = started / l.length, mock = mocks.length ? mocks.reduce((t, m) => t + m.got / m.max, 0) / mocks.length : null;
  return { subject, n, missing: Math.max(0, ENOUGH - n), started, all: l.length, know, cover, mock, mocks: mocks.length, value: n >= ENOUGH ? Math.round(100 * (0.6 * know + 0.15 * cover + 0.25 * (mock ?? 0))) : null };
}
