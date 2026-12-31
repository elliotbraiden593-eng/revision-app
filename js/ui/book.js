// The Mistake book, one mistake, and the chart of marks lost for each reason. All of it is inside Progress.
import { h, btn, plural, dialog, toast } from './dom.js';
import { state, save, getMistake, getPen, deleteMistakes } from './store.js';
import { SUBJECTS, TOPICS } from '../core/registry.js';
import { REASONS, reasonName, pickMistakes, lostByReason, questionOf, sameQuestion } from '../core/mistakes.js';
import { newAnswer, doneView, reasonPanel } from './question.js';
import { inkView } from './ink.js';
import { moreButton } from './more.js';
import { saveButton } from './saved.js';
import { fromBook } from './session.js';
const date = (t, o) => new Date(t).toLocaleDateString('en-GB', o || { day: 'numeric', month: 'short', year: 'numeric' }), topicName = k => TOPICS[k]?.name || 'A topic that is no longer in the app';
/** Moves a mistake, and any older entries for exactly the same question, to the fixed list or back. The 1, 3, 7 and 21-day repeats are not touched. */
export function fixMistake(m, on) { const all = state.mistakes.filter(x => sameQuestion(x, m) && !!x.fixed !== on); for (const x of all) x.fixed = on ? Date.now() : 0; return save().then(() => all.length); }

let F = { subject: '', topic: '', reason: '', fixed: false }, shown = 20;
export function mistakesPage(main) {
  const all = state.mistakes, n = fixed => pickMistakes(all, { fixed }).length, draw = keep => { mistakesPage(main); if (keep) main.querySelector(`#${keep}`)?.focus(); }, set = (k, v, id) => { F = { ...F, [k]: v }; shown = 20; draw(id); };
  const here = all.filter(m => !!m.fixed === F.fixed), topics = [...new Set(here.filter(m => !F.subject || m.subject === F.subject).map(m => m.topic))].sort((a, b) => topicName(a).localeCompare(topicName(b))); if (F.topic && !topics.includes(F.topic)) F.topic = '';
  const list = pickMistakes(all, F), sel = (id, label, k, opts) => h('div', { class: 'field' }, h('label', { for: id }, label), h('select', { id, onchange: e => set(k, e.target.value, id) }, opts.map(([v, l]) => h('option', { value: v, selected: v === F[k] }, l))));
  main.replaceChildren(h('p', {}, h('a', { href: '#/progress' }, 'Progress')), h('h1', { tabIndex: -1 }, 'Mistake book'),
    h('div', { class: 'seg', role: 'group', 'aria-label': 'List' }, [[false, 'To fix'], [true, 'Fixed']].map(([v, l]) => btn(`${l} (${n(v)})`, () => set('fixed', v), 'small', { 'aria-pressed': String(F.fixed === v) }))),
    here.length ? h('form', { class: 'filters tight', onsubmit: e => e.preventDefault() }, sel('b-subject', 'Subject', 'subject', [['', 'All subjects'], ...Object.entries(SUBJECTS).map(([k, s]) => [k, s.name])]), sel('b-topic', 'Topic', 'topic', [['', 'All topics'], ...topics.map(k => [k, `${TOPICS[k]?.ref || ''} ${topicName(k)}`.trim()])]), sel('b-reason', 'Reason', 'reason', [['', 'Any reason'], ...REASONS, ['none', 'No reason yet']])) : '',
    list.length ? h('ul', { class: 'plain mistakes' }, list.slice(0, shown).map(m => h('li', {}, h('a', { href: `#/mistake?id=${m.id}` }, h('span', { class: 'what' }, h('b', {}, m.title), h('span', { class: 'muted' }, `${SUBJECTS[m.subject].name}, ${topicName(m.topic)}`), h('span', { class: 'muted' }, `${date(m.at)}${m.mode === 'mock' ? ', from a mock' : m.mode === 'mockp' ? ', from a mock in Practice mode' : ''}${m.pen ? ', with pen working' : ''}`)), h('span', { class: 'end' }, h('b', { class: 'num' }, `${m.score}/${m.marks}`), h('span', { class: m.reason ? 'tag' : 'muted' }, reasonName(m.reason))))))) : h('p', {}, here.length ? 'No mistakes match these filters.' : F.fixed ? 'Nothing here yet. Mistakes that you mark as fixed move to this list.' : all.length ? 'Nothing left to fix. Well done.' : 'Nothing here yet. From now on, every question where you drop marks is kept here with your answers and working.'),
    list.length > shown ? btn(`Show ${Math.min(20, list.length - shown)} more`, () => { const at = shown; shown += 20; draw(); main.querySelectorAll('.mistakes a')[at]?.focus(); }) : '');
}
let turn = 0;
export async function mistakePage(main, query) {
  const m = state.mistakes.find(x => x.id === query.get('id')), back = h('p', {}, h('a', { href: '#/mistakes' }, 'Mistake book')), mine = ++turn;
  if (!m) return main.replaceChildren(back, h('h1', { tabIndex: -1 }, 'Mistake not found'), h('p', {}, 'It may have been deleted.'));
  main.replaceChildren(back, h('h1', { tabIndex: -1 }, m.title));
  const body = await getMistake(m.id), pen = m.pen ? await getPen(m.id) : null; if (mine !== turn || !main.contains(back)) return; // another page was opened meanwhile
  const q = questionOf(m, body), a = body?.a ? { ...newAnswer(q || { parts: [] }), ...body.a, open: true } : null, fails = q ? 0 : 1;
  const review = Object.values(state.reviews).find(r => r.typeId === m.typeId && r.variantId === m.variantId), again = state.mistakes.filter(x => sameQuestion(x, m)).length;
  const fix = btn(m.fixed ? 'Move back to “To fix”' : 'Mark as fixed', async () => { const on = !m.fixed, n = await fixMistake(m, on); toast(on ? `Moved to Fixed${n > 1 ? `, with ${plural(n - 1, 'older entry').replace('entrys', 'entries')} for the same question` : ''}. The question still comes back on its dates.` : 'Moved back to “To fix”.'); mistakePage(main, query); });
  const del = btn('Delete', () => dialog('Delete this mistake?', h('p', {}, 'This deletes your answers, pen working, reason and note. It also leaves the marks-lost chart. Your score and the 1, 3, 7 and 21-day repeats stay.'), [['Cancel'], ['Delete', async () => { await deleteMistakes([m.id]); location.hash = '#/mistakes'; toast('Deleted.'); }, 'danger']]), 'link');
  const buttons = h('div', { class: 'row acts' }, fails ? null : btn('Try it again', () => fromBook(m.id, q), 'primary'), fails ? null : moreButton(q, { ...(a || newAnswer(q)), missed: [true] }, 0, set => fromBook(m.id, q, set)), fix, del);
  main.append(h('div', { class: 'row' }, h('b', { class: 'big' }, `${m.score}/${m.marks}`), h('span', { class: 'muted' }, `${date(m.at, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}${m.mode === 'mock' ? ', in a mock' : m.mode === 'mockp' ? ', in a mock (Practice mode)' : ''}${m.fixed ? `. Fixed on ${date(m.fixed)}` : ''}`)), again > 1 ? h('p', { class: 'muted' }, `You have lost marks on this exact question ${again} times.`) : '',
    buttons, reasonPanel(m, () => save(), 'Why you lost marks'),
    q ? doneView(q, a || newAnswer(q), pen?.strokes.length ? inkView(pen) : h('p', { class: 'muted' }, body?.a ? 'No pen working was saved for this question.' : 'Your answers and working could not be saved for this question.'), saveButton(q, a || newAnswer(q), { pen })) : h('p', { class: 'note' }, 'This question can no longer be shown.'),
    review ? h('p', { class: 'muted' }, `This kind of question comes back ${review.due <= Date.now() ? 'today' : `on ${date(review.due)}`}.`) : '');
}
/** Progress page: marks lost for each reason, for the chosen subject. */
export function reasonsSection(subject) {
  const list = state.mistakes, r = lostByReason(list, subject), name = subject ? SUBJECTS[subject].name : 'all subjects', most = Math.max(1, ...r.rows.map(x => x.marks)), row = x => h('li', {}, h('span', { class: 'name' }, x.name), h('span', { class: 'track' }, x.marks ? h('i', { style: `width:${x.marks / most * 100}%`, class: x.key ? '' : 'none' }) : null, h('span', { class: 'val' }, String(x.marks))), h('span', { class: 'sr' }, ` marks in ${plural(x.count, 'question')}`));
  return h('section', { class: 'card lostby' }, h('h2', {}, 'Marks lost by reason'), h('p', { class: 'muted' }, r.total ? `${plural(r.total, 'mark')} lost in ${name}, from your Mistake book.` : `No lost marks in ${name} yet.${state.papers.length ? ' Marks lost in real past papers are on their own page.' : ''}`),
    r.total ? h('ul', { class: 'plain reasonbars' }, r.rows.filter(x => x.key || x.marks).map(row)) : null,
    !r.total ? null : r.advice ? h('p', { class: 'advice' }, h('b', {}, `${r.advice.name}: ${r.advice.share}% of the marks with a reason. `), r.advice.tip) : h('p', { class: 'muted' }, `Add a reason to ${plural(r.missing, 'more mistake')} to get advice here.`));
}
