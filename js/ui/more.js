// The "Practise more like this" button, its choices, and the page at the end of a set.
import { h, T, btn, plural, dialog } from './dom.js';
import { state } from './store.js';
import { TOPICS } from '../core/registry.js';
import { canChange, changes, moreOf, easier, MOST, RUN, runOf } from '../core/more.js';
import { score, lostMarks, solutionBlock, tags } from './question.js';

const labels = new Map();
const label = q => { const k = `${q.typeId}|${q.variantId}|${state.reports.filter(r => !r.resolved).length}`; if (!labels.has(k)) labels.set(k, changes(state, q) ? 'Practise more like this' : 'More on this topic'); return labels.get(k); };
/** A clear button after lost marks, or a small link after full marks. */
export function moreButton(q, a, k, launch, small) {
  const lost = lostMarks(q, a);
  return btn(label(q), () => choose(q, launch), lost ? (small ? 'small again' : 'again') : 'link', { 'data-more': String(k), 'aria-label': small ? `${label(q)}: ${q.title}` : null });
}
function choose(q, launch) {
  const { same, questions: all } = moreOf(state, q), n = all.length, topic = TOPICS[q.topic].name;
  let d; const go = (m, goal) => { d.close(); launch({ same, goal, short: goal === 'run' && n < MOST, questions: all.slice(0, m) }); };
  const counts = [3, 5].filter(x => x <= n); if (n && n < 5 && n !== 3) counts.push(n);
  const text = same ? 'The same kind of question with new values. Your answers, marks and pen working stay here, and you come back to them afterwards.' : `${canChange(q) ? 'You reported this kind of question, so it is hidden, and' : 'This question has no numbers to change, so'} these are different questions on ${topic}, closest difficulty first. You come back here afterwards.`;
  const few = !n ? `There are no other questions on ${topic} yet.` : n < 5 ? (same ? `Only ${plural(n, 'more version')} of this question can be made, so none is repeated.` : `There ${n === 1 ? 'is' : 'are'} only ${plural(n, 'other question')} on this topic, so none is repeated.`) : '';
  d = dialog(label(q), h('div', { class: 'choose' }, n ? h('p', {}, text) : null, few ? h('p', { class: 'note' }, few) : null,
    counts.map(x => btn(plural(x, 'question'), () => go(x, x), 'wide')), n >= RUN ? [btn(`Until I get ${RUN} right in a row`, () => go(n, 'run'), 'wide'), h('p', { class: 'muted' }, n < MOST ? `This stops after ${n}, because there are no more different ones.` : `This stops after ${MOST} questions.`)] : null), [[n ? 'Cancel' : 'Close']]);
}
/** The end of a set: how many were right, and what to do if it was less than half. */
export function moreSummary(main, { s, get, right, back, again }) {
  const rows = s.items.map((it, k) => ({ q: get(it), a: s.answers[k], done: s.finished[k], k })).filter(r => r.q), did = rows.filter(r => r.done), good = did.filter(r => right[r.k]).length, from = get(s.more.from);
  const shown = rows.filter(r => r.k <= s.i), run = s.more.goal === 'run', got = did.reduce((t, r) => t + score(r.q, r.a), 0), max = did.reduce((t, r) => t + r.q.marks, 0), low = did.length && good < did.length / 2 && from, easy = low ? easier(state, from, rows.map(r => r.q)) : null;
  main.replaceChildren(h('h1', { tabIndex: -1 }, s.title), h('p', { class: 'big' }, did.length ? `${good} of ${did.length} right` : 'No questions finished'), max ? h('p', {}, `${got} out of ${max} marks.`) : '',
    run ? h('p', {}, runOf(right.slice(0, s.i + 1)) >= RUN ? `${RUN} in a row. Well done.` : s.more.short ? `Not ${RUN} in a row this time. There are no more different questions, so the set stops here.` : `Not ${RUN} in a row this time. The set stops after ${MOST} questions.`) : '',
    low ? h('section', { class: 'card' }, h('h2', {}, 'Less than half were right'), h('p', {}, easy ? 'Read the worked solution of your original question again, or try an easier question on the same topic.' : 'Read the worked solution of your original question again before you try more.'),
      h('details', { class: 'working' }, h('summary', {}, 'Read the worked solution again'), h('div', { class: 'paper' }, tags(from), T(from.stem, 'div', 'stem'), from.diagram ? T(from.diagram, 'div', 'figure') : null, solutionBlock(from))),
      easy ? btn('Try an easier question', () => again({ same: false, goal: 1, questions: [easy] })) : null) : '',
    h('table', { class: 'data' }, h('thead', {}, h('tr', {}, ['Question', 'Marks'].map(x => h('th', {}, x)))), h('tbody', {}, shown.map((r, i) => h('tr', {}, h('td', {}, `${i + 1}. ${r.q.title}`), h('td', { class: 'num' }, r.done ? `${score(r.q, r.a)}/${r.q.marks}` : 'Skipped'))))),
    s.more.from.lost ? h('p', { class: 'muted' }, 'Your original mistake will still come back after 1, 3, 7 and 21 days.') : '',
    h('div', { class: 'row' }, btn(s.book ? 'Back to the mistake' : s.back.done ? 'Back to your results' : 'Back to your question', back, 'primary')));
}
