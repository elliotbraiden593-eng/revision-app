// Practice sets, the 20-minute session and mock papers all run through here.
import { h, btn, plural, dialog, toast, T } from './dom.js';
import { state, session, save, saveSession, setSession, askToKeep, saveMistake, space, getInk } from './store.js';
import { build, rebuild, TOPICS } from '../core/registry.js';
import { updateReviews, reviewKey, reviewsAfterMore } from '../core/schedule.js';
import { RUN, runOf } from '../core/more.js';
import { entry, freeze, sameQuestion } from '../core/mistakes.js';
import { makeSet, usedBy } from '../core/sets.js';
import { questionView, newAnswer, score, lostMarks, checkAll, solutionBlock, paperPart, tags } from './question.js';
import { ink } from './ink.js';
import { saveButton, follow, answered, askSaved, isSaved, readSaved } from './saved.js';
import { keepPast, openedLine, modeTag } from './mocks.js';
import { workOf, findSaved } from '../core/saved.js';
import { report } from '../core/planner.js';
import { fixMistake } from './book.js';
import { moreButton, moreSummary } from './more.js';
const cache = new Map();
const pick = q => ({ typeId: q.typeId, variantId: q.variantId, contextId: q.contextId, seed: q.seed });
const fresh = (title, questions, extra = {}) => ({ id: `${Date.now()}`, title, mode: 'learn', items: questions.map((q, i) => ({ ...pick(q), review: !!extra.reviews?.[i], ...(q.frozen ? { q } : {}) })), answers: questions.map(newAnswer), i: 0, startedAt: Date.now(), finished: questions.map(() => false), ...extra.session });
export async function start(title, questions, extra = {}) {
  askToKeep(); const rest = await resting(session); if (rest && rest === session) addTime();
  keepOpen(session, rest);
  await setSession({ ...fresh(title, questions, extra), ...(rest ? { back: rest } : {}) });
  for (const q of questions) if (!q.frozen) cache.set(JSON.stringify(pick(q)), q);
  if (location.hash === '#/session') dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = '#/session';
}
/** The practice set that waits for its owner: the first one in the chain that was started and not finished. A new session keeps it in `back`. */
async function resting(s) {
  for (; s; s = s.back) if (s.set && !s.done && (s.i > 0 || s.finished.some(Boolean) || s.answers[0].open || s.answers[0].hints || s.answers[0].in.some((x, k) => String(x).trim() && x !== get(s.items[0])?.code) || (await getInk(`${s.id}:0`))?.strokes?.length)) return s;
  return null;
}
/** Starts a practice set that remembers its choices, so that "Keep going" can make another one. */
export const startSet = (title, made, f, how, used = []) => start(title, made.questions, { session: { set: { ...how, f: { ...f }, used: usedBy(made.questions, used) } } });
/** The unfinished practice set, for the pages that offer to carry on with it. */
export const openSet = () => { let s = session; while (s && !(s.set && !s.done)) s = s.back; return s || null; };
/** Something new is about to replace this session. Questions with an open solution are marked as they stand, so that their mistakes are not lost: the one a "Practise more like this" set came from, and the one on the screen if it was tried. */
function keepOpen(from, stop = null) {
  for (let s = from; s && s !== stop; s = s.back) if (s.exam && s.marking && !s.done) keepPast(s, get); // a mock whose marking was not finished is still kept
  for (let s = from; s && s !== stop; s = s.back) { const a = s.answers[s.i], code = get(s.items[s.i])?.code; if (!s.done && !s.marking && s.mode !== 'exam' && a.open && (s !== from || a.reason || a.missed.some(Boolean) || a.in.some(x => String(x).trim() && x !== code) || Object.values(a.award).some(Boolean))) record(s.i, s); }
}
/** Opens a mistake from the Mistake book again, or a "Practise more like this" set about it. A session that is not finished yet waits in `back`. */
export async function fromBook(id, q, set) {
  askToKeep(); addTime(); let back = session; if (back?.book || back?.method) { keepOpen({ ...back, back: null }); back = back.back; } if (back?.done && !back.back) back = null;
  const more = set && { goal: set.goal, same: set.same, short: !!set.short, k: 0, title: q.title, from: { ...pick(q), lost: true, ...(q.frozen ? { q } : {}) } };
  await setSession(fresh(!set ? `Try again: ${q.title}` : set.same ? `More like this: ${q.title}` : `More on this topic: ${TOPICS[q.topic].name}`, set ? set.questions : [q], { session: { id: `${Date.now()}b`, book: id, back, ...(more ? { more } : {}) } }));
  if (location.hash === '#/session') dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = '#/session';
}
/** Opens the full question from "Pick the method". A session that is not finished yet waits in `back`, and the round waits in the saved progress. */
export async function fromMethod(q) {
  askToKeep(); addTime(); let back = session; if (back?.book || back?.method) { keepOpen({ ...back, back: null }); back = back.back; } if (back?.done && !back.back) back = null;
  await setSession(fresh(q.title, [q], { session: { id: `${Date.now()}p`, method: true, back } })); location.hash = '#/session';
}
/** The unfinished mock that has this question. Its solution cannot be opened from another page until the mock is finished. */
export const heldBy = x => { for (let s = session; s; s = s.back) if (s.exam && s.mode === 'exam' && s.items.some(it => sameQuestion(it, x))) return s; return null; };
/** Opens saved questions: with the answers and pen working so far, or with blank pages. A session that is not finished yet waits in `back`. Returns how many could be opened. */
export async function fromSaved(xs, blank) {
  const list = await readSaved(xs.filter(x => !heldBy(x)), blank); if (!list.length) return 0; askToKeep(); addTime(); let back = session; if (back?.book || back?.method || back?.saved) { keepOpen({ ...back, back: null }); back = back.back; } if (back?.done && !back.back) back = null;
  const id = `${Date.now()}s`, s = fresh(list.length > 1 ? `${list.length} saved questions` : `Saved: ${list[0].q.title}`, list.map(r => r.q), { session: { id, saved: true, back } });
  list.forEach((r, k) => { if (r.a) s.answers[k] = { ...s.answers[k], ...workOf(r.a) }; const x = findSaved(state.saved, r.q); if (!x) return; x.link = `${id}:${k}`; if (blank && (x.typed || x.pen)) x.blank = true; });
  await setSession(s, Object.fromEntries(list.map((r, k) => [k, r.pen]))); await save(); location.hash = '#/session'; return list.length;
}
const get = it => { if (it.q) return it.q; const k = JSON.stringify(pick(it)); if (!cache.has(k)) cache.set(k, rebuild(it)); return cache.get(k); };
let inkEl, clock, shownAt;
let copying, keepUp = null; // keepUp(): brings the saved copy of the open question up to date
export function leave() { keepUp?.(); keepUp = null; inkEl?.stop(); inkEl = null; clearInterval(clock); }
const addTime = () => { const a = session?.answers[session.i]; if (a && shownAt) { a.sec += Math.min(900, (Date.now() - shownAt) / 1000); shownAt = Date.now(); } };
function record(k, s = session) {
  const q = get(s.items[k]), a = s.answers[k]; if (s.finished[k] || !q) return; s.finished[k] = true; const got = score(q, a), lost = lostMarks(q, a), mode = s.more ? 'more' : s.book ? 'retry' : s.exam ? (s.practice ? 'mockp' : 'mock') : 'practice', now = Date.now(), key = `${s.id}:${k}`;
  if (isSaved(q)) { if (s === session) inkEl?.flush(); answered(q, a, got, getInk(key).then(d => !!d?.strokes?.length)); }
  state.attempts.push({ at: now, topic: q.topic, typeId: q.typeId, variantId: q.variantId, contextId: q.contextId, level: q.level, marks: q.marks, score: got, hints: a.hints, sec: Math.round(a.sec), mode }); toPlan(s);
  if (s.more) reviewsAfterMore(state.reviews, q, lost, now, s.more.from); else if (!s.book || lost || state.reviews[reviewKey(q)]?.seed === q.seed) updateReviews(state.reviews, q, lost, now); // a right answer from the Mistake book only counts for the repeat of this exact question
  if (!lost) return save();
  const m = entry(q, a, got, mode, now), { reason, note, inkOpen, ...mine } = a; state.mistakes.push(m); if (s === session) inkEl?.flush();
  return saveMistake(m, JSON.parse(JSON.stringify({ q: freeze(q), a: mine })), `${s.id}:${k}`).then(warnLow);
}
/** Tells the planner about the questions that are done, and with `end` that the planned session is over. */
function toPlan(s, end) {
  if (!s.plan) return; const did = s.items.map((it, k) => [s.finished[k] && get(it), s.answers[k]]).filter(x => x[0]), sum = f => did.reduce((n, x) => n + f(...x), 0);
  report(state.planner, s.plan, { n: did.length, marks: sum(q => q.marks), score: sum(score), sec: sum((q, a) => a.sec) }, end); if (end) save();
}
let warned = false;
/** Says once each time the app is opened that the space on the device is nearly used up. */
async function warnLow() { if (warned || !(await space())?.low) return; warned = true; toast('Storage on this device is nearly full.', ['Make space', () => { document.getElementById('toast').hidden = true; location.hash = '#/settings'; }]); }
/** For each question of a session: true if it was finished with full marks at the first try. */
const right = s => s.items.map((it, k) => { const q = get(it), a = s.answers[k]; return !!q && s.finished[k] && !lostMarks(q, a); });
/** Starts a "Practise more like this" set about question k of a session. The session waits in `back`, unchanged. */
async function moreSet(main, parent, k, set) {
  if (parent === session && !parent.done) addTime();
  leave(); const q = get(parent.items[k]), a = parent.answers[k];
  const more = { goal: set.goal, same: set.same, short: !!set.short, k, title: q.title, from: { ...pick(q), lost: lostMarks(q, a), ...(q.frozen ? { q } : {}) } };
  await setSession(fresh(set.same ? `More like this: ${q.title}` : `More on this topic: ${TOPICS[q.topic].name}`, set.questions, { session: { id: `${Date.now()}m`, more, back: parent } }));
  show(main);
}
/** Back from a set to the exact question, or to the results page, that it was started from. */
async function goBack(main) {
  if (session?.book) return toBook();
  if (session?.method) return toMethod();
  if (session?.saved) return toSaved();
  if (!session?.back) return; // a second tap
  const s = session, open = !s.done && s.answers[s.i].open; if (!s.done) addTime(); if (open) record(s.i);
  leave(); const did = s.finished.filter(Boolean).length, n = right(s).filter(Boolean).length; await setSession(s.back);
  show(main); if (did && !s.done) toast(`${n} of ${did} right. Your marks are saved.`);
  const land = () => { const b = main.querySelector(`[data-more="${s.more.k}"]`); b?.scrollIntoView({ block: 'center' }); b?.focus({ preventScroll: true }); };
  land(); await inkEl?.loaded; requestAnimationFrame(land);
}
/** Back to the page of the mistake that a session was opened from. */
async function toBook(id = session.book) {
  const s = session; if (!s.done) addTime(); keepOpen({ ...s, back: null }); const did = s.finished.filter(Boolean).length, n = right(s).filter(Boolean).length;
  leave(); await setSession(s.back || null); if (did && !s.done) toast(s.more ? `${n} of ${did} right. Your marks are saved.` : 'Your marks are saved.'); location.hash = `#/mistake?id=${id}`;
}
/** Back to the "Pick the method" round that a full question was opened from. */
async function toMethod() {
  const s = session; if (!s.done) addTime(); keepOpen({ ...s, back: null }); const did = s.finished[0]; leave(); await setSession(s.back || null); if (did && !s.done) toast('Your marks are saved.'); location.hash = '#/method';
}
/** Back to the saved questions. */
async function toSaved() {
  const s = session; if (!s.done) addTime(); keepOpen({ ...s, back: null }); const did = s.finished.some(Boolean); leave(); await setSession(s.back || null); if (did && !s.done) toast('Your marks are saved.'); location.hash = '#/saved';
}
/** The clock of a mock in Practice mode stops while a solution is open, also while the app is closed. */
const pause = s => { if (!s.pausedAt) s.pausedAt = Date.now(); }, resume = s => { if (!s.pausedAt) return; const d = Date.now() - s.pausedAt; s.endsAt += d; s.paused = (s.paused || 0) + d; s.pausedAt = 0; };
const show = main => { sessionPage(main); window.scrollTo(0, 0); const t = main.querySelector('h1'); document.title = `${t.textContent} – Revision`; t.focus({ preventScroll: true }); };
const mmss = t => { t = Math.max(0, Math.ceil(t / 1000)); const m = Math.floor(t / 60); return `${Math.floor(m / 60) ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : m}:${String(t % 60).padStart(2, '0')}`; };
export function sessionPage(main) { page(main); askSaved(); }
function page(main) {
  leave(); const s = session;
  if (!s) return main.replaceChildren(h('h1', {}, 'No session in progress'), h('p', {}, 'Start one from Today or Practice.'), h('a', { class: 'btn primary', href: '#/' }, 'Go to Today'));
  if (s.done) return s.more ? moreSummary(main, { s, get, right: right(s), back: () => goBack(main), again: set => (s.book ? fromBook(s.book, get(s.more.from), set) : moreSet(main, s.back, s.more.k, set)) }) : results(main);
  const q = get(s.items[s.i]), a = s.answers[s.i], n = s.items.length, inner = s.more || s.book || s.method || s.saved, go = i => { addTime(); if (s.mode === 'exam') { a.shown = false; resume(s); } s.i = i; saveSession(); sessionPage(main); window.scrollTo(0, 0); main.querySelector('h1')?.focus({ preventScroll: true }); };
  const streak = to => runOf(right(s).slice(0, to).filter((_, k) => s.finished[k] || !isSaved(get(s.items[k])))), run = s.more?.goal === 'run' ? streak(s.i) : null; // a question that was saved for later does not break the row
  shownAt = Date.now();
  const last = s.i === n - 1, nav = h('div', { class: 'row between next' });
  const finish = () => { addTime(); if (s.mode === 'exam') return endExam(); record(s.i); s.done = true; s.endedAt = Date.now(); toPlan(s, true); if (s.exam) keepPast(s, get, inkEl); saveSession(); sessionPage(main); window.scrollTo(0, 0); };
  const endExam = late => { addTime(); resume(s); clearInterval(clock); s.items.forEach((it, k) => { const qq = get(it); if (qq) { checkAll(qq, s.answers[k], true); s.answers[k].open = true; } }); s.mode = 'learn'; s.marking = true; s.examEnded = Date.now(); s.late = !!late; s.i = 0; saveSession(); sessionPage(main); window.scrollTo(0, 0); };
  const footer = () => { const ready = s.mode === 'exam' || a.open;
    nav.replaceChildren(s.mode === 'exam' && s.i > 0 ? btn('Previous', () => go(s.i - 1)) : inner ? btn('Stop and go back', () => goBack(main), 'link') : h('span'),
      s.mode === 'exam' ? (last ? btn('Finish paper', () => { const blank = s.items.filter((_, k) => s.answers[k].in.every(x => !String(x).trim())).length, later = s.items.filter(it => { const qq = get(it); return qq && isSaved(qq); }).length; dialog('Finish this paper?', h('div', {}, h('p', {}, blank ? `${plural(blank, 'question')} with nothing typed. You can still award marks for written working.` : 'You will see the mark scheme next.'), later ? h('p', {}, `${plural(later, 'question')} here ${later === 1 ? 'is' : 'are'} saved for later. If you have not answered ${later === 1 ? 'it' : 'them'}, that still counts as unanswered in this mock.`) : null), [['Keep working'], ['Finish', () => endExam(), 'primary']]); }, 'primary') : btn('Next', () => go(s.i + 1), 'primary'))
        : ready ? btn(last ? 'Save marks and finish' : 'Save marks and continue', () => { if (last) return finish(); record(s.i); s.more?.goal === 'run' && streak(s.i + 1) >= RUN ? finish() : go(s.i + 1); }, 'primary') : btn('Skip', () => (last ? (s.done = true, s.endedAt = Date.now(), toPlan(s, true), saveSession(), sessionPage(main)) : go(s.i + 1)), 'link')); };
  const time = h('span', { class: 'timer', role: 'timer' });
  let tick = null; if (s.mode === 'exam') { if (a.shown) pause(s); tick = () => { const left = s.endsAt - (s.pausedAt || Date.now()); time.textContent = `${s.pausedAt ? 'Paused, ' : ''}${mmss(left)} left`; time.classList.toggle('warn', left < 300000); if (left <= 0) endExam(true); }; if (s.endsAt <= (s.pausedAt || Date.now())) return endExam(true); clock = setInterval(tick, 1000); tick(); }
  // Open under every question on a tablet or laptop; folded away on a phone until tapped.
  const nums = s.mode === 'exam' ? h('nav', { class: 'qnav', 'aria-label': 'Questions' }) : '', marks = () => nums && nums.replaceChildren(...s.items.map((it, k) => { const b = s.answers[k], qq = get(it), kept = qq && isSaved(qq); return btn(String(k + 1), () => go(k), `small ${b.in.some(x => String(x).trim()) ? 'has' : ''} ${b.seen ? 'seen' : ''} ${kept ? 'kept' : ''}`, { 'aria-current': k === s.i ? 'true' : null, 'aria-label': b.seen || kept ? `${k + 1}${b.seen ? ', solution opened' : ''}${kept ? ', saved for later' : ''}` : null }); })); marks();
  const key = `${s.id}:${s.i}`, area = ink(key, Math.min(800, 240 + 60 * (q?.marks || 4)), () => track()); inkEl = area;
  // A saved question keeps up with what is written here.
  const copy = () => { clearTimeout(copying); if (!q || a.open || !isSaved(q)) return; area.flush(); follow(q, a, key, area.inked()); }, track = () => { clearTimeout(copying); if (q && !a.open && isSaved(q)) copying = setTimeout(copy, 900); }; area.loaded.then(() => { if (inkEl === area) { keepUp = copy; track(); } });
  const keep = q && saveButton(q, a, { link: key, before: () => { inkEl?.flush(); }, changed: () => marks() });
  const working = h('details', { class: 'working', open: a.inkOpen ?? matchMedia('(min-width: 600px)').matches, ontoggle: e => { if (a.inkOpen !== e.target.open) { a.inkOpen = e.target.open; saveSession(); } } }, h('summary', {}, 'Working space'), area);
  const view = q ? questionView(q, a, s.i + 1, s.mode, { changed: () => { saveSession(); track(); }, opening: copy, opened: footer, keep, peek: s.practice && s.mode === 'exam' ? on => { addTime(); if (on) pause(s); else resume(s); saveSession(); tick(); marks(); } : null, more: s.more || s.exam ? null : (qq, aa) => moreButton(qq, aa, s.i, set => moreSet(main, s, s.i, set)) }, working) : h('p', {}, 'This question can no longer be rebuilt, so it has been left out.');
  if (!q) a.open = true;
  main.replaceChildren(h('div', { class: 'sesshead' }, h('h1', { tabIndex: -1 }, s.marking ? `Marking: ${s.title}` : s.title), h('div', { class: 'row' }, s.exam ? modeTag(s.practice) : null, run === null ? h('span', { class: 'muted' }, s.more ? `${s.i + 1} of ${n}` : `Question ${s.i + 1} of ${n}`) : [h('b', {}, `${run} in a row`), h('span', { class: 'muted' }, `Question ${s.i + 1}, ${n} at most`)], s.items[s.i].review && !s.exam ? h('span', { class: 'tag' }, 'Back for another go') : null, time)),
    s.late && s.i === 0 ? h('p', { class: 'note' }, 'Time is up. Your answers were kept, and the mark scheme is now open.') : '',
    h('progress', { max: run === null ? n : RUN, value: run ?? s.i, 'aria-label': 'Progress through this set' }),
    nums,
    h('div', { class: 'col' }, view, nav),
    h('div', { class: 'row foot' }, inner ? null : [s.exam ? null : btn('Save and close', async () => { addTime(); inkEl?.flush(); await saveSession(); location.hash = '#/'; toast(`Your place is saved: question ${s.i + 1} of ${n}.`); }, 'link'), h('a', { href: '#/print', class: 'btn link' }, 'Save as PDF for Goodnotes'), btn('End session', () => dialog('End this session?', h('p', {}, `Questions you have finished are saved. The rest are dropped.${s.exam ? '' : ' To carry on later, use “Save and close”.'}`), [['Carry on'], ['End session', async () => { addTime(); keepOpen(session, s.back); await setSession(s.back || null); location.hash = '#/'; }, 'danger']]), 'link')])); footer();
}
/** "Keep going": another set with the same choices, without the questions from before. */
async function keepGoing(s, note, b) {
  b.disabled = true; b.textContent = 'Choosing questions…'; await new Promise(r => setTimeout(r, 30)); const made = makeSet(state, s.set.f, s.set, s.set.used), n = made.questions.length;
  if (n) { const go = () => startSet(s.title, made, s.set.f, s.set, s.set.used); if (!made.short) return go(); note.replaceChildren(`${n === 1 ? 'Only 1 new question is' : `Only ${n} new questions are`} left for these choices.`); b.replaceWith(btn(`Start with ${n}`, go, 'primary')); }
  else { b.remove(); note.replaceChildren('You have done every question for these choices. Choose another topic or difficulty in ', h('a', { href: '#/practice' }, 'Practice'), '.'); }
  note.hidden = false;
}
function results(main) {
  const s = session, rows = s.items.map((it, k) => ({ q: get(it), a: s.answers[k], done: s.finished[k], k })).filter(r => r.q), did = rows.filter(r => r.done), got = did.reduce((t, r) => t + score(r.q, r.a), 0), max = did.reduce((t, r) => t + r.q.marks, 0), lost = did.filter(r => lostMarks(r.q, r.a)).length, m = s.book && state.mistakes.find(x => x.id === s.book), used = s.examEnded && Math.max(1, Math.round((s.examEnded - s.startedAt - (s.paused || 0)) / 60000));
  const note = h('p', { class: 'note', role: 'status', hidden: true }), more = btn('Keep going', () => keepGoing(s, note, more), 'primary');
  main.replaceChildren(...[h('h1', { tabIndex: -1 }, s.title), s.exam ? h('p', {}, modeTag(s.practice)) : null, h('p', { class: 'big' }, did.length ? `${got} out of ${max} marks` : 'No questions finished'), max ? h('p', {}, `${Math.round(got / max * 100)}%`, s.examEnded ? ` in ${plural(used, 'minute')}, with ${s.minutes} allowed.${s.paused ? ' The time with a solution open is not counted.' : ''}` : '.') : null, s.practice ? h('p', { class: 'opened' }, openedLine(rows.filter(r => r.a.seen).map(r => r.k))) : null,
    h('p', {}, lost ? `${plural(lost, 'question')} will come back tomorrow, then after 3, 7 and 21 days.` : did.length ? 'Nothing to come back to. Well done.' : ''), lost ? h('p', {}, `${lost === 1 ? 'It is' : 'They are'} in your `, h('a', { href: '#/mistakes' }, 'Mistake book'), ', with your answers and working.') : '',
    h('table', { class: 'data' }, h('thead', {}, h('tr', {}, ['Question', 'Topic', 'Marks'].map(x => h('th', {}, x)))), h('tbody', {}, rows.map((r, k) => h('tr', {}, h('td', {}, h('div', { class: 'qcell' }, h('span', {}, `${s.exam ? r.k + 1 : k + 1}. ${r.q.title}`, r.a.seen ? h('span', { class: 'muted' }, ' (solution opened)') : null), h('div', { class: 'row' }, r.done && s.exam ? h('a', { class: 'btn small', href: `#/pastmock?id=${s.id}&q=${r.k + 1}`, 'aria-label': `Solution and working: question ${r.k + 1}` }, 'Solution and working') : null, r.done ? moreButton(r.q, r.a, r.k, set => moreSet(main, s, r.k, set), true) : null))), h('td', {}, TOPICS[r.q.topic].name), h('td', { class: 'num' }, r.done ? `${score(r.q, r.a)}/${r.q.marks}` : isSaved(r.q) ? 'Saved for later' : 'Skipped'))))),
    s.saved ? h('div', { class: 'row' }, btn('Back to saved questions', () => toSaved(), 'primary')) : s.book ? h('div', { class: 'row' }, m && !m.fixed && did.length && !lost ? btn('Mark as fixed', async () => { await fixMistake(m, true); toBook(); }, 'primary') : null, btn('Back to the mistake', () => toBook(), m && !m.fixed && did.length && !lost ? '' : 'primary')) : s.method ? h('div', { class: 'row' }, btn('Back to the round', () => toMethod(), 'primary')) : [note, h('div', { class: 'row' }, s.set ? more : null, s.plan ? h('a', { class: 'btn', href: '#/planner' }, 'Back to the planner') : null, s.learn ? h('a', { class: 'btn primary', href: `#/lesson?topic=${encodeURIComponent(s.learn)}` }, 'Back to the topic') : null, s.back ? btn(`Carry on with ${s.back.title}`, async () => { await setSession(s.back); show(main); }, s.set || s.learn ? '' : 'primary') : null, h('a', { class: s.set || s.back || s.learn ? 'btn' : 'btn primary', href: '#/', onclick: () => setSession(s.back || null) }, 'Done'), h('a', { class: 'btn', href: '#/progress' }, 'See progress'))]].flat().filter(x => x != null));
}
/** Print layout: "Save as PDF" gives pages with room to write in Goodnotes. */
export function printPage(main) {
  const s = session; if (!s) { location.hash = '#/practice'; return; }
  const qs = s.items.map(get).filter(Boolean), sheet = h('div', { class: 'sheets' }); const allowed = s.mode !== 'exam'; let space = true, answers = allowed; // no solutions while a mock is going on
  const draw = () => { sheet.replaceChildren(h('header', { class: 'sheethead' }, h('h1', {}, s.title), h('p', {}, `${plural(qs.length, 'question')}, ${plural(qs.reduce((t, q) => t + q.marks, 0), 'mark')}, ${s.minutes || qs.reduce((t, q) => t + q.minutes, 0)} minutes`)),
    ...qs.map((q, k) => h('article', { class: 'paper sheet' }, tags(q), h('div', { class: 'qrow' }, h('b', { class: 'qnum' }, `${k + 1}.`), h('div', { class: 'qbody' }, T(q.stem, 'div', 'stem'), q.diagram ? T(q.diagram, 'div', 'figure') : null, q.parts.map((p, i) => paperPart(q, i, p.answer.kind === 'choice' ? h('ol', { class: 'opts', type: 'A' }, p.answer.options.map(o => T(o, 'li'))) : null)), h('p', { class: 'total' }, `(Total for Question ${k + 1} is ${plural(q.marks, 'mark')})`))), space ? h('div', { class: 'lines' }, Array.from({ length: Math.min(26, 4 + 2 * q.marks) }, () => h('i'))) : null)),
    ...(answers ? [h('h1', { class: 'answers' }, 'Solutions and mark schemes'), ...qs.map((q, k) => h('article', { class: 'paper sheet sol' }, h('h2', { class: 'solhead' }, `Question ${k + 1}`), solutionBlock(q)))] : [])); printPrograms(); };
  // A skeleton program is printed once, with the first question that needs it.
  function printPrograms() { const seen = {}; sheet.querySelectorAll('.skel').forEach(d => { const n = d.closest('article').querySelector('.qnum')?.textContent.replace('.', ''), p = d.dataset.program; if (seen[p]) d.replaceWith(h('p', {}, `The program is printed with Question ${seen[p]}.`)); else { seen[p] = n; d.open = true; } }); }
  const opt = (label, v, set) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: v, onchange: e => { set(e.target.checked); draw(); } }), label);
  main.replaceChildren(h('div', { class: 'noprint' }, h('h1', { tabIndex: -1 }, 'Save as PDF for Goodnotes'), h('p', {}, 'Tap “Print or save”, choose “Save as PDF”, then open or share the file to Goodnotes. Come back here to type your answers and mark them.'), h('div', { class: 'row' }, opt('Writing space', space, v => (space = v)), allowed ? opt('Solutions at the end', answers, v => (answers = v)) : h('span', { class: 'muted' }, 'You can add the solutions when the mock is finished.')), h('div', { class: 'row' }, btn('Print or save', () => window.print(), 'primary'), h('a', { class: 'btn', href: '#/session' }, 'Back to questions'))), sheet); draw();
}
/** A finished or half-marked mock that is still in the session, for the page with its solutions. */
export const liveMock = id => { for (let s = session; s; s = s.back) if (s.exam && s.id === id && (s.marking || s.done)) return s; return null; };
export { build, get as questionAt };
