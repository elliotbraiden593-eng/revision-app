// The clock for a real past paper that is done on paper or in Goodnotes. state.paperClock is one running paper, or null:
//   { id (of the paper in state.papers), from, minutes, start, pausedAt, paused }. It is only on this device: not in the backup and not in the account.
// The end is worked out from the start each time, so closing the app or looking at the PDF in another app does not stop it.
import { PAPERS } from './plan.js';
import { pastPaper } from './pastpapers.js';
const MIN = 60000;
export const lengthOf = paper => PAPERS.find(p => p.id === paper).minutes;
export const newClock = (p, now = Date.now()) => ({ id: p.id, from: p.from, minutes: lengthOf(p.paper), start: now, pausedAt: 0, paused: 0 });
/** Milliseconds of the exam that are over, without the breaks. */
export const spent = (c, now = Date.now()) => Math.max(0, (c.pausedAt || now) - c.start - c.paused);
export const left = (c, now = Date.now()) => c.minutes * MIN - spent(c, now);
export const pause = (c, now = Date.now()) => { if (!c.pausedAt) c.pausedAt = now; };
export const resume = (c, now = Date.now()) => { if (c.pausedAt) { c.paused += now - c.pausedAt; c.pausedAt = 0; } };
/** Where someone who spends the same time on every mark would be now: { n: the question, marks: marks behind them, full }. */
export function pace(c, now = Date.now()) {
  const qs = pastPaper(c.from)?.qs; if (!qs) return null; const full = qs.reduce((n, q) => n + q.marks, 0), marks = Math.min(full, Math.floor(full * spent(c, now) / (c.minutes * MIN)));
  let sum = 0; for (const q of qs) { sum += q.marks; if (sum > marks) return { n: q.n, marks, full }; } return { n: qs.at(-1).n, marks: full, full };
}
/** The clock of a paper that still exists, or null. */
export const clockOf = state => (state.paperClock && state.papers.some(p => p.id === state.paperClock.id) && pastPaper(state.paperClock.from) ? state.paperClock : null);
