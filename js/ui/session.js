// Practice sets, the 20-minute session and mock papers all run through here.
import { h, btn, plural, dialog, T } from './dom.js';
import { state, session, save, saveSession, setSession, askToKeep } from './store.js';
import { build, rebuild, TOPICS } from '../core/registry.js';
import { updateReviews } from '../core/schedule.js';
import { questionView, newAnswer, score, checkAll, solutionBlock, paperPart, tags } from './question.js';
import { ink } from './ink.js';
const pick = q => ({ typeId: q.typeId, variantId: q.variantId, contextId: q.contextId, seed: q.seed });
export async function start(title, questions, extra = {}) {
  askToKeep();
  await setSession({ id: `${Date.now()}`, title, mode: 'learn', items: questions.map((q, i) => ({ ...pick(q), review: !!extra.reviews?.[i] })), answers: questions.map(newAnswer), i: 0, startedAt: Date.now(), finished: questions.map(() => false), ...extra.session });
  if (location.hash === '#/session') dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = '#/session';
}
const cache = new Map();
const get = it => { const k = JSON.stringify(pick(it)); if (!cache.has(k)) cache.set(k, rebuild(it)); return cache.get(k); };
let inkEl, clock, shownAt;
export function leave() { inkEl?.stop(); inkEl = null; clearInterval(clock); }
const addTime = () => { const a = session?.answers[session.i]; if (a && shownAt) { a.sec += Math.min(900, (Date.now() - shownAt) / 1000); shownAt = Date.now(); } };
function record(k) {
  const s = session, q = get(s.items[k]), a = s.answers[k]; if (s.finished[k] || !q) return; s.finished[k] = true; const got = score(q, a), lost = got < q.marks || a.missed.some(Boolean);
  state.attempts.push({ at: Date.now(), topic: q.topic, typeId: q.typeId, variantId: q.variantId, contextId: q.contextId, level: q.level, marks: q.marks, score: got, hints: a.hints, sec: Math.round(a.sec), mode: s.exam ? 'mock' : 'practice' });
  updateReviews(state.reviews, q, lost, Date.now()); save();
}
const mmss = t => { t = Math.max(0, Math.ceil(t / 1000)); const m = Math.floor(t / 60); return `${Math.floor(m / 60) ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : m}:${String(t % 60).padStart(2, '0')}`; };
export function sessionPage(main) {
  leave(); const s = session;
  if (!s) return main.replaceChildren(h('h1', {}, 'No session in progress'), h('p', {}, 'Start one from Today or Practice.'), h('a', { class: 'btn primary', href: '#/' }, 'Go to Today'));
  if (s.done) return results(main);
  const q = get(s.items[s.i]), a = s.answers[s.i], n = s.items.length, go = i => { addTime(); s.i = i; saveSession(); sessionPage(main); window.scrollTo(0, 0); main.querySelector('h1')?.focus({ preventScroll: true }); };
  shownAt = Date.now();
  const last = s.i === n - 1, nav = h('div', { class: 'row between next' });
  const finish = () => { addTime(); if (s.mode === 'exam') return endExam(); record(s.i); s.done = true; s.endedAt = Date.now(); saveSession(); sessionPage(main); window.scrollTo(0, 0); };
  const endExam = late => { addTime(); clearInterval(clock); s.items.forEach((it, k) => { const qq = get(it); if (qq) { checkAll(qq, s.answers[k], true); s.answers[k].open = true; } }); s.mode = 'learn'; s.marking = true; s.examEnded = Date.now(); s.late = !!late; s.i = 0; saveSession(); sessionPage(main); window.scrollTo(0, 0); };
  const footer = () => { const ready = s.mode === 'exam' || a.open;
    nav.replaceChildren(s.mode === 'exam' && s.i > 0 ? btn('Previous', () => go(s.i - 1)) : h('span'),
      s.mode === 'exam' ? (last ? btn('Finish paper', () => { const blank = s.items.filter((_, k) => s.answers[k].in.every(x => !String(x).trim())).length; dialog('Finish this paper?', h('p', {}, blank ? `${plural(blank, 'question')} with nothing typed. You can still award marks for written working.` : 'You will see the mark scheme next.'), [['Keep working'], ['Finish', () => endExam(), 'primary']]); }, 'primary') : btn('Next', () => go(s.i + 1), 'primary'))
        : ready ? btn(last ? 'Save marks and finish' : 'Save marks and continue', () => (last ? finish() : (record(s.i), go(s.i + 1))), 'primary') : btn('Skip', () => (last ? (s.done = true, s.endedAt = Date.now(), saveSession(), sessionPage(main)) : go(s.i + 1)), 'link')); };
  const time = h('span', { class: 'timer', role: 'timer' });
  if (s.mode === 'exam') { const tick = () => { const left = s.endsAt - Date.now(); time.textContent = `${mmss(left)} left`; time.classList.toggle('warn', left < 300000); if (left <= 0) endExam(true); }; if (s.endsAt <= Date.now()) return endExam(true); clock = setInterval(tick, 1000); tick(); }
  // Open under every question on a tablet or laptop; folded away on a phone until tapped.
  inkEl = ink(`${s.id}:${s.i}`, Math.min(800, 240 + 60 * (q?.marks || 4)));
  const working = h('details', { class: 'working', open: a.inkOpen ?? matchMedia('(min-width: 600px)').matches, ontoggle: e => { if (a.inkOpen !== e.target.open) { a.inkOpen = e.target.open; saveSession(); } } }, h('summary', {}, 'Working space'), inkEl);
  const view = q ? questionView(q, a, s.i + 1, s.mode, { changed: () => saveSession(), opened: footer }, working) : h('p', {}, 'This question can no longer be rebuilt, so it has been left out.');
  if (!q) a.open = true;
  main.replaceChildren(h('div', { class: 'sesshead' }, h('h1', { tabIndex: -1 }, s.marking ? `Marking: ${s.title}` : s.title), h('div', { class: 'row' }, h('span', { class: 'muted' }, `Question ${s.i + 1} of ${n}`), s.items[s.i].review && !s.exam ? h('span', { class: 'tag' }, 'Back for another go') : null, time)),
    s.late && s.i === 0 ? h('p', { class: 'note' }, 'Time is up. Your answers were kept, and the mark scheme is now open.') : '',
    h('progress', { max: n, value: s.i, 'aria-label': 'Progress through this set' }),
    s.mode === 'exam' ? h('nav', { class: 'qnav', 'aria-label': 'Questions' }, s.items.map((_, k) => btn(String(k + 1), () => go(k), `small ${s.answers[k].in.some(x => String(x).trim()) ? 'has' : ''}`, { 'aria-current': k === s.i ? 'true' : null }))) : '',
    h('div', { class: 'col' }, view, nav),
    h('div', { class: 'row foot' }, h('a', { href: '#/print', class: 'btn link' }, 'Save as PDF for Goodnotes'), btn('End session', () => dialog('End this session?', h('p', {}, 'Questions you have finished are saved. The rest are dropped.'), [['Keep going'], ['End session', async () => { await setSession(null); location.hash = '#/'; }, 'danger']]), 'link'))); footer();
}
function results(main) {
  const s = session, rows = s.items.map((it, k) => ({ q: get(it), a: s.answers[k], done: s.finished[k] })).filter(r => r.q), did = rows.filter(r => r.done), got = did.reduce((t, r) => t + score(r.q, r.a), 0), max = did.reduce((t, r) => t + r.q.marks, 0), lost = did.filter(r => score(r.q, r.a) < r.q.marks || r.a.missed.some(Boolean)).length;
  main.replaceChildren(h('h1', { tabIndex: -1 }, s.title), h('p', { class: 'big' }, did.length ? `${got} out of ${max} marks` : 'No questions finished'), max ? h('p', {}, `${Math.round(got / max * 100)}%`, s.examEnded ? ` in ${plural(Math.max(1, Math.round((s.examEnded - s.startedAt) / 60000)), 'minute')}, with ${s.minutes} allowed.` : '.') : null,
    h('p', {}, lost ? `${plural(lost, 'question')} will come back tomorrow, then after 3, 7 and 21 days.` : did.length ? 'Nothing to come back to. Well done.' : ''),
    h('table', { class: 'data' }, h('thead', {}, h('tr', {}, ['Question', 'Topic', 'Marks'].map(x => h('th', {}, x)))), h('tbody', {}, rows.map((r, k) => h('tr', {}, h('td', {}, `${k + 1}. ${r.q.title}`), h('td', {}, TOPICS[r.q.topic].name), h('td', { class: 'num' }, r.done ? `${score(r.q, r.a)}/${r.q.marks}` : 'Skipped'))))),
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
