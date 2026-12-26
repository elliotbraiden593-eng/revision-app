// Practice sets, the 20-minute session and mock papers all run through here.
import { h, btn, plural, dialog, toast, T } from './dom.js';
import { state, session, save, saveSession, setSession, askToKeep } from './store.js';
import { build, rebuild, TOPICS } from '../core/registry.js';
import { updateReviews, reviewsAfterMore } from '../core/schedule.js';
import { RUN, runOf } from '../core/more.js';
import { questionView, newAnswer, score, checkAll, solutionBlock, paperPart, tags } from './question.js';
import { ink } from './ink.js';
import { moreButton, moreSummary } from './more.js';
const pick = q => ({ typeId: q.typeId, variantId: q.variantId, contextId: q.contextId, seed: q.seed });
const fresh = (title, questions, extra = {}) => ({ id: `${Date.now()}`, title, mode: 'learn', items: questions.map((q, i) => ({ ...pick(q), review: !!extra.reviews?.[i] })), answers: questions.map(newAnswer), i: 0, startedAt: Date.now(), finished: questions.map(() => false), ...extra.session });
export async function start(title, questions, extra = {}) {
  askToKeep();
  // Leaving a "Practise more like this" set for something new: the question it came from is marked as it stands, so that its mistake is not lost.
  if (session?.back) { const s = session.back; if (!s.done && s.answers[s.i].open) record(s.i, s); }
  await setSession(fresh(title, questions, extra));
  if (location.hash === '#/session') dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = '#/session';
}
const cache = new Map();
const get = it => { const k = JSON.stringify(pick(it)); if (!cache.has(k)) cache.set(k, rebuild(it)); return cache.get(k); };
let inkEl, clock, shownAt;
export function leave() { inkEl?.stop(); inkEl = null; clearInterval(clock); }
const addTime = () => { const a = session?.answers[session.i]; if (a && shownAt) { a.sec += Math.min(900, (Date.now() - shownAt) / 1000); shownAt = Date.now(); } };
function record(k, s = session) {
  const q = get(s.items[k]), a = s.answers[k]; if (s.finished[k] || !q) return; s.finished[k] = true; const got = score(q, a), lost = got < q.marks || a.missed.some(Boolean);
  state.attempts.push({ at: Date.now(), topic: q.topic, typeId: q.typeId, variantId: q.variantId, contextId: q.contextId, level: q.level, marks: q.marks, score: got, hints: a.hints, sec: Math.round(a.sec), mode: s.more ? 'more' : s.exam ? 'mock' : 'practice' });
  if (s.more) reviewsAfterMore(state.reviews, q, lost, Date.now(), s.more.from); else updateReviews(state.reviews, q, lost, Date.now());
  save();
}
/** For each question of a session: true if it was finished with full marks at the first try. */
const right = s => s.items.map((it, k) => { const q = get(it), a = s.answers[k]; return !!q && s.finished[k] && score(q, a) === q.marks && !a.missed.some(Boolean); });
/** Starts a "Practise more like this" set about question k of a session. The session waits in `back`, unchanged. */
async function moreSet(main, parent, k, set) {
  if (parent === session && !parent.done) addTime();
  leave(); const q = get(parent.items[k]), a = parent.answers[k];
  const more = { goal: set.goal, same: set.same, short: !!set.short, k, title: q.title, from: { ...pick(q), lost: score(q, a) < q.marks || a.missed.some(Boolean) } };
  await setSession(fresh(set.same ? `More like this: ${q.title}` : `More on this topic: ${TOPICS[q.topic].name}`, set.questions, { session: { id: `${Date.now()}m`, more, back: parent } }));
  show(main);
}
/** Back from a set to the exact question, or to the results page, that it was started from. */
async function goBack(main) {
  if (!session?.back) return; // a second tap
  const s = session, open = !s.done && s.answers[s.i].open; if (!s.done) addTime(); if (open) record(s.i);
  leave(); const did = s.finished.filter(Boolean).length, n = right(s).filter(Boolean).length; await setSession(s.back);
  show(main); if (did && !s.done) toast(`${n} of ${did} right. Your marks are saved.`);
  const land = () => { const b = main.querySelector(`[data-more="${s.more.k}"]`); b?.scrollIntoView({ block: 'center' }); b?.focus({ preventScroll: true }); };
  land(); await inkEl?.loaded; requestAnimationFrame(land);
}
const show = main => { sessionPage(main); window.scrollTo(0, 0); const t = main.querySelector('h1'); document.title = `${t.textContent} – Revision`; t.focus({ preventScroll: true }); };
const mmss = t => { t = Math.max(0, Math.ceil(t / 1000)); const m = Math.floor(t / 60); return `${Math.floor(m / 60) ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : m}:${String(t % 60).padStart(2, '0')}`; };
export function sessionPage(main) {
  leave(); const s = session;
  if (!s) return main.replaceChildren(h('h1', {}, 'No session in progress'), h('p', {}, 'Start one from Today or Practice.'), h('a', { class: 'btn primary', href: '#/' }, 'Go to Today'));
  if (s.done) return s.more ? moreSummary(main, { s, get, right: right(s), back: () => goBack(main), again: set => moreSet(main, s.back, s.more.k, set) }) : results(main);
  const q = get(s.items[s.i]), a = s.answers[s.i], n = s.items.length, go = i => { addTime(); s.i = i; saveSession(); sessionPage(main); window.scrollTo(0, 0); main.querySelector('h1')?.focus({ preventScroll: true }); };
  const run = s.more?.goal === 'run' ? runOf(right(s).slice(0, s.i)) : null;
  shownAt = Date.now();
  const last = s.i === n - 1, nav = h('div', { class: 'row between next' });
  const finish = () => { addTime(); if (s.mode === 'exam') return endExam(); record(s.i); s.done = true; s.endedAt = Date.now(); saveSession(); sessionPage(main); window.scrollTo(0, 0); };
  const endExam = late => { addTime(); clearInterval(clock); s.items.forEach((it, k) => { const qq = get(it); if (qq) { checkAll(qq, s.answers[k], true); s.answers[k].open = true; } }); s.mode = 'learn'; s.marking = true; s.examEnded = Date.now(); s.late = !!late; s.i = 0; saveSession(); sessionPage(main); window.scrollTo(0, 0); };
  const footer = () => { const ready = s.mode === 'exam' || a.open;
    nav.replaceChildren(s.mode === 'exam' && s.i > 0 ? btn('Previous', () => go(s.i - 1)) : s.more ? btn('Stop and go back', () => goBack(main), 'link') : h('span'),
      s.mode === 'exam' ? (last ? btn('Finish paper', () => { const blank = s.items.filter((_, k) => s.answers[k].in.every(x => !String(x).trim())).length; dialog('Finish this paper?', h('p', {}, blank ? `${plural(blank, 'question')} with nothing typed. You can still award marks for written working.` : 'You will see the mark scheme next.'), [['Keep working'], ['Finish', () => endExam(), 'primary']]); }, 'primary') : btn('Next', () => go(s.i + 1), 'primary'))
        : ready ? btn(last ? 'Save marks and finish' : 'Save marks and continue', () => { if (last) return finish(); record(s.i); s.more?.goal === 'run' && runOf(right(s).slice(0, s.i + 1)) >= RUN ? finish() : go(s.i + 1); }, 'primary') : btn('Skip', () => (last ? (s.done = true, s.endedAt = Date.now(), saveSession(), sessionPage(main)) : go(s.i + 1)), 'link')); };
  const time = h('span', { class: 'timer', role: 'timer' });
  if (s.mode === 'exam') { const tick = () => { const left = s.endsAt - Date.now(); time.textContent = `${mmss(left)} left`; time.classList.toggle('warn', left < 300000); if (left <= 0) endExam(true); }; if (s.endsAt <= Date.now()) return endExam(true); clock = setInterval(tick, 1000); tick(); }
  // Open under every question on a tablet or laptop; folded away on a phone until tapped.
  inkEl = ink(`${s.id}:${s.i}`, Math.min(800, 240 + 60 * (q?.marks || 4)));
  const working = h('details', { class: 'working', open: a.inkOpen ?? matchMedia('(min-width: 600px)').matches, ontoggle: e => { if (a.inkOpen !== e.target.open) { a.inkOpen = e.target.open; saveSession(); } } }, h('summary', {}, 'Working space'), inkEl);
  const view = q ? questionView(q, a, s.i + 1, s.mode, { changed: () => saveSession(), opened: footer, more: s.more || s.exam ? null : (qq, aa) => moreButton(qq, aa, s.i, set => moreSet(main, s, s.i, set)) }, working) : h('p', {}, 'This question can no longer be rebuilt, so it has been left out.');
  if (!q) a.open = true;
  main.replaceChildren(h('div', { class: 'sesshead' }, h('h1', { tabIndex: -1 }, s.marking ? `Marking: ${s.title}` : s.title), h('div', { class: 'row' }, run === null ? h('span', { class: 'muted' }, s.more ? `${s.i + 1} of ${n}` : `Question ${s.i + 1} of ${n}`) : [h('b', {}, `${run} in a row`), h('span', { class: 'muted' }, `Question ${s.i + 1}, ${n} at most`)], s.items[s.i].review && !s.exam ? h('span', { class: 'tag' }, 'Back for another go') : null, time)),
    s.late && s.i === 0 ? h('p', { class: 'note' }, 'Time is up. Your answers were kept, and the mark scheme is now open.') : '',
    h('progress', { max: run === null ? n : RUN, value: run ?? s.i, 'aria-label': 'Progress through this set' }),
    s.mode === 'exam' ? h('nav', { class: 'qnav', 'aria-label': 'Questions' }, s.items.map((_, k) => btn(String(k + 1), () => go(k), `small ${s.answers[k].in.some(x => String(x).trim()) ? 'has' : ''}`, { 'aria-current': k === s.i ? 'true' : null }))) : '',
    h('div', { class: 'col' }, view, nav),
    h('div', { class: 'row foot' }, s.more ? null : [h('a', { href: '#/print', class: 'btn link' }, 'Save as PDF for Goodnotes'), btn('End session', () => dialog('End this session?', h('p', {}, 'Questions you have finished are saved. The rest are dropped.'), [['Keep going'], ['End session', async () => { await setSession(null); location.hash = '#/'; }, 'danger']]), 'link')])); footer();
}
function results(main) {
  const s = session, rows = s.items.map((it, k) => ({ q: get(it), a: s.answers[k], done: s.finished[k], k })).filter(r => r.q), did = rows.filter(r => r.done), got = did.reduce((t, r) => t + score(r.q, r.a), 0), max = did.reduce((t, r) => t + r.q.marks, 0), lost = did.filter(r => score(r.q, r.a) < r.q.marks || r.a.missed.some(Boolean)).length;
  main.replaceChildren(h('h1', { tabIndex: -1 }, s.title), h('p', { class: 'big' }, did.length ? `${got} out of ${max} marks` : 'No questions finished'), max ? h('p', {}, `${Math.round(got / max * 100)}%`, s.examEnded ? ` in ${plural(Math.max(1, Math.round((s.examEnded - s.startedAt) / 60000)), 'minute')}, with ${s.minutes} allowed.` : '.') : null,
    h('p', {}, lost ? `${plural(lost, 'question')} will come back tomorrow, then after 3, 7 and 21 days.` : did.length ? 'Nothing to come back to. Well done.' : ''),
    h('table', { class: 'data' }, h('thead', {}, h('tr', {}, ['Question', 'Topic', 'Marks'].map(x => h('th', {}, x)))), h('tbody', {}, rows.map((r, k) => h('tr', {}, h('td', {}, h('div', { class: 'qcell' }, h('span', {}, `${k + 1}. ${r.q.title}`), r.done ? moreButton(r.q, r.a, r.k, set => moreSet(main, s, r.k, set), true) : null)), h('td', {}, TOPICS[r.q.topic].name), h('td', { class: 'num' }, r.done ? `${score(r.q, r.a)}/${r.q.marks}` : 'Skipped'))))),
    h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/', onclick: () => setSession(null) }, 'Done'), h('a', { class: 'btn', href: '#/progress' }, 'See progress')));
}
/** Print layout: "Save as PDF" gives pages with room to write in Goodnotes. */
export function printPage(main) {
  const s = session; if (!s) { location.hash = '#/practice'; return; }
  const qs = s.items.map(get).filter(Boolean), sheet = h('div', { class: 'sheets' }); let space = true, answers = !s.exam || s.marking;
  const draw = () => { sheet.replaceChildren(h('header', { class: 'sheethead' }, h('h1', {}, s.title), h('p', {}, `${plural(qs.length, 'question')}, ${plural(qs.reduce((t, q) => t + q.marks, 0), 'mark')}, ${s.minutes || qs.reduce((t, q) => t + q.minutes, 0)} minutes`)),
    ...qs.map((q, k) => h('article', { class: 'paper sheet' }, tags(q), h('div', { class: 'qrow' }, h('b', { class: 'qnum' }, `${k + 1}.`), h('div', { class: 'qbody' }, T(q.stem, 'div', 'stem'), q.diagram ? T(q.diagram, 'div', 'figure') : null, q.parts.map((p, i) => paperPart(q, i, p.answer.kind === 'choice' ? h('ol', { class: 'opts', type: 'A' }, p.answer.options.map(o => T(o, 'li'))) : null)), h('p', { class: 'total' }, `(Total for Question ${k + 1} is ${plural(q.marks, 'mark')})`))), space ? h('div', { class: 'lines' }, Array.from({ length: Math.min(26, 4 + 2 * q.marks) }, () => h('i'))) : null)),
    ...(answers ? [h('h1', { class: 'answers' }, 'Solutions and mark schemes'), ...qs.map((q, k) => h('article', { class: 'paper sheet sol' }, h('h2', { class: 'solhead' }, `Question ${k + 1}`), solutionBlock(q)))] : [])); printPrograms(); };
  // A skeleton program is printed once, with the first question that needs it.
  function printPrograms() { const seen = {}; sheet.querySelectorAll('.skel').forEach(d => { const n = d.closest('article').querySelector('.qnum')?.textContent.replace('.', ''), p = d.dataset.program; if (seen[p]) d.replaceWith(h('p', {}, `The program is printed with Question ${seen[p]}.`)); else { seen[p] = n; d.open = true; } }); }
  const opt = (label, v, set) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: v, onchange: e => { set(e.target.checked); draw(); } }), label);
  main.replaceChildren(h('div', { class: 'noprint' }, h('h1', { tabIndex: -1 }, 'Save as PDF for Goodnotes'), h('p', {}, 'Tap “Print or save”, choose “Save as PDF”, then open or share the file to Goodnotes. Come back here to type your answers and mark them.'), h('div', { class: 'row' }, opt('Writing space', space, v => (space = v)), opt('Solutions at the end', answers, v => (answers = v))), h('div', { class: 'row' }, btn('Print or save', () => window.print(), 'primary'), h('a', { class: 'btn', href: '#/session' }, 'Back to questions'))), sheet); draw();
}
export { build };
