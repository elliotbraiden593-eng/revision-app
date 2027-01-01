// Mock papers: starting one in Exam mode or Practice mode, and the past mocks with all their answers, pen working and solutions.
import { examCard } from './exam.js';
import { h, btn, plural, dialog, toast } from './dom.js';
import { state, keepMock, getMock, getMockPen, deleteMock, getInk } from './store.js';
import { SUBJECTS, TOPICS } from '../core/registry.js';
import { PAPERS, TOP, mock, coverage } from '../core/plan.js';
import { questionOf, freeze } from '../core/mistakes.js';
import { mockScores } from '../core/stats.js';
import { mockChart } from './dash.js';
import { plannedMock } from '../core/planner.js';
import { mockEntry, MOCKS } from '../core/saved.js';
import { newAnswer, doneView, score } from './question.js';
import { inkView } from './ink.js';
import { paperCard } from './papers.js';
import { saveButton } from './saved.js';
import { start, liveMock, questionAt } from './session.js';
const date = t => new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
/** Labels of a mock or its session: Exam or Practice mode, and if it has only A* questions. */
export const modeTag = s => h('span', { class: 'modes' }, s.top ? h('span', { class: 'tag' }, 'A* questions') : null, h('span', { class: `tag ${s.practice ? 'pm' : ''}` }, s.practice ? 'Practice mode' : 'Exam mode'));
/** Says how many solutions were opened, and for which questions (numbered from 0 in ks). */
export const openedLine = ks => { const n = ks.map(k => k + 1), last = n.pop(); return last === undefined ? 'You opened no solutions.' : n.length ? `You opened ${n.length + 1} solutions: questions ${n.join(', ')} and ${last}.` : `You opened 1 solution: question ${last}.`; };
const rowsOf = (s, get) => s.items.map((it, k) => { const q = get(it), a = s.answers[k]; return q && { q, a, marks: q.marks, got: score(q, a), done: !!s.finished[k], seen: !!a.seen }; });
/** Keeps a mock with its answers and pen working under "Past mocks". It is called when the marking is finished, or when it is left. */
export async function keepPast(s, get, area) {
  area?.flush(); const rows = rowsOf(s, get).map(r => r || { marks: 0, got: 0, done: false, seen: false }); if (!rows.some(r => r.q)) return;
  const items = s.items.map(({ typeId, variantId, contextId, seed }, k) => ({ typeId, variantId, contextId, seed, done: rows[k].done, q: rows[k].q ? freeze(rows[k].q) : null, a: s.answers[k] })), m = mockEntry(s, rows, Date.now());
  if (!(await keepMock(m, items))) toast('Your marks are saved, but there was not enough space to keep this mock under Past mocks.', ['Make space', () => (location.hash = '#/settings')]);
}

/** The mock that is planned for today, so that finishing the paper also finishes it in the planner. */
const planOf = paper => { const t = plannedMock(state.planner, paper); return t ? { plan: t.id } : {}; };
/** “a, b and c” */
const and = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l.join(''));
let everything = false, mode = 'exam', all = false;
export function mocks(main) {
  const begin = p => {
    const normal = mock(state, p.id, Math.random, everything), top = mock(state, p.id, Math.random, everything, true); if (!normal) return toast('Not enough questions with the topics you have switched on.'); mode = 'exam'; let m = normal;
    const choice = (name, v, title, text, on, change, off) => h('label', { class: 'choice mode' }, h('input', { type: 'radio', name, value: v, checked: on, disabled: !!off, onchange: change }), h('span', {}, h('b', {}, title), h('span', { class: 'muted' }, text)));
    const facts = h('div', { role: 'status' }), note = h('div', { role: 'status' }), use = x => { m = x; facts.replaceChildren(h('p', {}, `${m.marks} marks in ${m.minutes} minutes. The clock starts straight away and hints are off.`), m.complete ? '' : h('p', {}, `This is a shorter paper with only ${and(m.sections.map(s => s.name))}, because too few topics are switched on for the rest.`)); note.replaceChildren(m.filled?.length ? h('p', { class: 'note' }, `${m.top} of the ${m.marks} marks are A* questions. There are not enough for ${and(m.filled)}, so the rest are exam-style questions, one level below.`) : ''); }; use(normal);
    dialog(p.name, h('div', { class: 'mockstart' }, facts,
      h('fieldset', { class: 'choices' }, h('legend', {}, 'Which questions do you want?'), choice('questions', 'normal', 'Normal mock', `From easy to hard, like a real paper. ${normal.questions.filter(q => q.level >= TOP).reduce((n, q) => n + q.marks, 0)} of the ${normal.marks} marks are A* questions.`, true, () => use(normal)), choice('questions', 'top', 'A* mock', top ? 'The hardest questions in the app. Harder than a real paper, so the score is kept apart.' : 'There are not enough A* questions in the topics you have switched on.', false, () => use(top), !top)), note,
      h('fieldset', { class: 'choices' }, h('legend', {}, 'How do you want to do it?'), choice('mode', 'exam', 'Exam mode', 'No solutions until you finish, like the real exam.', true, () => (mode = 'exam')), choice('mode', 'practice', 'Practice mode', 'Every question has a “Show solution” button. The clock stops while a solution is open.', false, () => (mode = 'practice')))),
      [['Not now'], ['Start the clock', () => start(p.name, m.questions, { session: { mode: 'exam', exam: true, ...(mode === 'practice' ? { practice: true } : {}), ...(m === top ? { top: true } : {}), ...planOf(p.id), minutes: m.minutes, endsAt: Date.now() + m.minutes * 60000 } }), 'primary']]);
  };
  main.replaceChildren(h('h1', { tabIndex: -1 }, 'Mock papers'), h('p', { class: 'lead' }, 'Each paper matches the real length and marks.'), paperCard(), examCard(),
    state.mocks.length ? h('section', { class: 'pastmocks' }, h('h2', {}, 'Past mocks'), pastList(all ? state.mocks : state.mocks.slice(0, 3)), state.mocks.length > 3 ? btn(all ? 'Show the last 3' : `Show all ${state.mocks.length}`, () => { all = !all; mocks(main); }, 'small') : null, h('p', { class: 'muted' }, `The last ${MOCKS} are kept.`)) : '',
    h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: everything, onchange: e => { everything = e.target.checked; mocks(main); } }), 'Include topics I have switched off'),
    ...Object.entries(SUBJECTS).map(([k, s]) => h('section', {}, h('h2', {}, s.name), h('ul', { class: 'papers' }, PAPERS.filter(p => p.subject === k).map(p => { const total = p.sections.reduce((n, x) => n + x.marks, 0), c = coverage(state, p, everything);
      return h('li', {}, h('div', {}, h('h3', {}, p.name), h('p', { class: 'muted' }, `${p.id}. ${p.minutes} minutes, ${total} marks.`), h('p', {}, c.on === c.total ? `Can use all ${c.total} specification points.` : `Can use ${c.on} of its ${c.total} specification points.`), p.note ? h('p', { class: 'muted' }, p.note) : null), c.on ? btn('Start', () => begin(p)) : null); })))),
    state.mocks.length ? '' : h('p', { class: 'muted' }, 'Your finished mocks are kept here, with your answers, working and the solutions.'));
}
const pct = m => (m.max ? `${Math.round(m.got / m.max * 100)}%` : '');
const pastList = list => h('ul', { class: 'plain mistakes' }, list.map(m => h('li', {}, h('a', { href: `#/pastmock?id=${m.id}` }, h('span', { class: 'what' }, h('b', {}, m.title), h('span', { class: 'muted' }, `${date(m.at)}${m.marked < m.n ? `, ${m.marked} of ${m.n} questions marked` : ''}${m.practice ? `, ${plural(m.seen.length, 'solution')} opened` : ''}`)), h('span', { class: 'end' }, h('b', { class: 'num' }, `${m.got}/${m.max}`), modeTag(m))))));
/** Progress page: the scores of real mocks, and apart from them the ones in Practice mode. */
export function mockSection(subject, days = 0) {
  const has = mockScores(state, { subject }), kept = new Set(state.mocks.map(m => m.id)), list = mockScores(state, { subject, days }).reverse(); if (!has.length) return '';
  if (!list.length) return h('section', { class: 'card' }, h('h2', {}, 'Mock papers'), h('p', {}, `No mocks in this time. Choose “All time” to see ${has.length === 1 ? 'the one' : `all ${has.length}`} from before.`));
  const part = (is, title, text) => { const l = list.filter(is); return l.length ? [h('h3', {}, title), text ? h('p', { class: 'muted' }, text) : null, h('ul', { class: 'plain mockscores' }, l.map(m => h('li', {}, kept.has(m.id) ? h('a', { href: `#/pastmock?id=${m.id}` }, m.title) : h('span', {}, m.title), h('span', { class: 'muted' }, date(m.at)), h('b', { class: 'num' }, `${m.got}/${m.max} (${pct(m)})`))))] : null; };
  return h('section', { class: 'card' }, h('h2', {}, 'Mock papers'), mockChart([...list].reverse().slice(-12)), part(m => !m.practice && !m.top, 'Exam mode'), part(m => !m.practice && m.top, 'Exam mode with A* questions', 'Harder than a real paper, so these do not count for your readiness.'), part(m => m.practice, 'Practice mode', 'With solutions to look at, so these are not real mock scores.'));
}

let turn = 0;
/** One past mock: all its questions, or question q with the answer, the pen working and the solution. It also works for the mock that was just finished, even if there was no space to keep it. */
export async function pastMock(main, query) {
  const id = query.get('id'), mine = ++turn, live = liveMock(id), back = h('p', {}, live?.done ? h('a', { href: '#/session' }, 'Back to your results') : h('a', { href: '#/mocks' }, 'Mock papers'));
  main.replaceChildren(back, h('h1', { tabIndex: -1 }, live?.title || state.mocks.find(m => m.id === id)?.title || 'Past mock'));
  const body = live ? null : await getMock(id); if (mine !== turn || !main.contains(back)) return;
  const m = state.mocks.find(x => x.id === id) || (live && mockEntry(live, rowsOf(live, questionAt).map(r => r || { marks: 0, got: 0 }), Date.now())), rows = live ? rowsOf(live, questionAt) : body?.items.map(it => { const q = questionOf(it, it), a = q && { ...newAnswer(q), ...it.a, open: true }; return q && { q, a, done: it.done, marks: q.marks, got: score(q, a), seen: !!a.seen }; });
  if (!m || !rows) return main.replaceChildren(back, h('h1', { tabIndex: -1 }, 'Mock not found'), h('p', {}, 'It may have been deleted.'));
  const at = +query.get('q') - 1, r = rows[at], to = k => `#/pastmock?id=${id}&q=${k + 1}`;
  if (r) {
    const pen = live ? await getInk(`${id}:${at}`) : await getMockPen(id, at); if (mine !== turn || !main.contains(back)) return;
    const near = d => { let k = at + d; while (k >= 0 && k < rows.length && !rows[k]) k += d; return rows[k] ? h('a', { class: 'btn', href: to(k) }, d < 0 ? 'Previous question' : 'Next question') : h('span'); };
    return main.replaceChildren(h('p', {}, h('a', { href: live?.done ? '#/session' : `#/pastmock?id=${id}` }, live?.done ? 'Back to your results' : `All questions of this mock`)), h('div', { class: 'sesshead' }, h('h1', { tabIndex: -1 }, `Question ${at + 1}: ${r.q.title}`), modeTag(m)), h('div', { class: 'row' }, h('b', { class: 'big' }, r.done ? `${r.got}/${r.marks}` : 'Not marked'), h('span', { class: 'muted' }, `${m.title}, ${date(m.at)}${r.seen ? '. You opened this solution during the mock' : ''}.`)),
      doneView(r.q, r.a, pen?.strokes?.length ? inkView(pen) : h('p', { class: 'muted' }, 'No pen working for this question.'), saveButton(r.q, r.a, { pen })), h('div', { class: 'row between' }, near(-1), near(1)));
  }
  const del = btn('Delete this mock', () => dialog('Delete this mock?', h('p', {}, 'This deletes the answers, pen working and score of this mock. Your marks on each topic and your Mistake book stay.'), [['Cancel'], ['Delete', async () => { await deleteMock(id); location.hash = '#/mocks'; toast('Deleted.'); }, 'danger']]), 'link');
  main.append(h('p', { class: 'row' }, modeTag(m), h('span', { class: 'muted' }, date(m.at))), h('p', { class: 'big' }, `${m.got} out of ${m.max} marks`), h('p', {}, `${pct(m)} in ${plural(m.used, 'minute')}, with ${m.minutes} allowed.`), m.marked < m.n ? h('p', { class: 'note' }, `You marked ${m.marked} of ${m.n} questions. The others count as 0 here.`) : '', m.practice ? h('p', { class: 'opened' }, openedLine(m.seen)) : '',
    h('table', { class: 'data' }, h('thead', {}, h('tr', {}, ['Question', 'Topic', 'Marks'].map(x => h('th', {}, x)))), h('tbody', {}, rows.map((x, k) => (x ? h('tr', {}, h('td', {}, h('div', { class: 'qcell' }, h('span', {}, `${k + 1}. ${x.q.title}`, x.seen ? h('span', { class: 'muted' }, ' (solution opened)') : null), h('a', { class: 'btn small', href: to(k), 'aria-label': `Solution and working: question ${k + 1}` }, 'Solution and working'))), h('td', {}, TOPICS[x.q.topic]?.name || ''), h('td', { class: 'num' }, x.done ? `${x.got}/${x.marks}` : 'Not marked')) : null)))),
    h('div', { class: 'row' }, state.mocks.some(x => x.id === id) ? del : null));
}
