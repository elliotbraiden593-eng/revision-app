// Real past papers: typing in the marks of a paper that was done on paper or in Goodnotes, and what they show.
import { h, btn, plural, dialog, toast } from './dom.js';
import { state, save } from './store.js';
import { SUBJECTS, TOPICS } from '../core/registry.js';
import { PAPERS } from '../core/plan.js';
import { REASONS, lostByReason } from '../core/mistakes.js';
import { dateOf, timeOf, isDate } from '../core/planner.js';
import { topicOptions } from './cards.js';
import { learnLink } from './learn.js';
import * as P from '../core/papers.js';
const said = d => new Date(timeOf(d)).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }), pct = (a, b) => (b ? `${Math.round(a / b * 100)}%` : '–');
const field = (id, label, el, cls = '') => h('div', { class: `field ${cls}` }, h('label', { for: id }, label), el);
/** Saves, and lets the planner use the new marks the next time it is opened. */
const keep = p => { p.at = Date.now(); state.planner.made = ''; return save(); };
const where = [['Maths and Further Maths: papers at Pearson', 'https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html'], ['Computer Science: papers at AQA', 'https://www.aqa.org.uk/find-past-papers-and-mark-schemes']];

/** Marks lost in each topic, with the next step for it. */
function topicList(list, most = 10) {
  const l = P.byTopic(list).filter(x => x.lost), off = new Set(state.notTaught); if (!l.length) return null;
  return h('ul', { class: 'plain losttopics' }, l.slice(0, most).map(x => h('li', {}, h('div', { class: 'what' }, h('b', {}, `${TOPICS[x.topic].ref} ${TOPICS[x.topic].name}`), h('span', { class: 'muted' }, `${plural(x.lost, 'mark')} lost of ${x.max}${off.has(x.topic) ? '. This topic is switched off, so it is not in your plan' : ''}`)),
    h('div', { class: 'row' }, learnLink(x.topic), off.has(x.topic) ? btn('Turn on', async e => { state.notTaught = state.notTaught.filter(k => k !== x.topic); state.planner.made = ''; await save(); e.target.replaceWith(h('a', { class: 'btn small', href: `#/practice?topic=${encodeURIComponent(x.topic)}` }, 'Practise')); toast('This topic is now in your practice and your plan.'); }, 'small', { 'aria-label': `Turn on: ${TOPICS[x.topic].name}` }) : h('a', { class: 'btn small', href: `#/practice?topic=${encodeURIComponent(x.topic)}`, 'aria-label': `Practise: ${TOPICS[x.topic].name}` }, 'Practise')))));
}
function reasonList(list) {
  const r = lostByReason(P.losses(list)), rows = r.rows.filter(x => x.marks).sort((a, b) => b.marks - a.marks); if (!rows.length) return null;
  return [h('ul', { class: 'plain' }, rows.map(x => h('li', {}, h('b', { class: 'num' }, plural(x.marks, 'mark')), `: ${x.name}`))), r.advice ? h('p', { class: 'advice' }, h('b', {}, `${r.advice.name}: ${r.advice.share}% of the marks with a reason. `), r.advice.tip) : null];
}
const scoreText = t => (t.max ? `${t.got}/${t.max}` : 'No marks yet');
const paperLinks = list => h('ul', { class: 'plain mistakes' }, list.map(p => { const t = P.totals(p); return h('li', {}, h('a', { href: `#/paper?id=${p.id}` }, h('span', { class: 'what' }, h('b', {}, `${P.paperOf(p).name}${p.name ? `, ${p.name}` : ''}`), h('span', { class: 'muted' }, `${said(p.date)}${p.timed ? ', in exam time' : ''}${t.max && !t.whole && t.left > 0 ? `, ${plural(t.left, 'mark')} not entered yet` : ''}`)), h('span', { class: 'end' }, h('b', { class: 'num' }, scoreText(t)), t.max ? h('span', { class: 'muted' }, pct(t.got, t.max)) : null))); }));
/** Progress page: the scores of real papers. */
export function paperSection(subject) {
  const list = P.listed(state.papers).filter(p => !subject || P.paperOf(p).subject === subject); if (!list.length) return '';
  return h('section', { class: 'card' }, h('h2', {}, 'Real past papers'), paperLinks(list.slice(0, 6)), h('p', {}, h('a', { href: '#/papers' }, list.length > 6 ? `All ${list.length} papers, and where the marks went` : 'Where the marks went')));
}
export const paperCard = () => h('a', { class: 'card booklink', href: '#/papers' }, h('b', {}, `Real past papers (${state.papers.length})`), h('span', { class: 'muted' }, 'Enter your marks from a real paper to find your weak topics'));

let draft = null, S = '';
export function papersPage(main) {
  const list = P.listed(state.papers), subjects = [...new Set(list.map(p => P.paperOf(p).subject))], mine = list.filter(p => !S || P.paperOf(p).subject === S), lost = topicList(mine), why = reasonList(mine);
  main.replaceChildren(h('p', {}, h('a', { href: '#/mocks' }, 'Mock papers')), h('h1', { tabIndex: -1 }, 'Real past papers'), h('p', { class: 'lead' }, 'Do a real exam paper and mark it. Then enter your marks for each question here, and your plan will work on the topics where you lost marks.'),
    draft ? adding(main) : h('div', { class: 'row' }, btn('Add a paper', () => { draft = { paper: list[0]?.paper || PAPERS[0].id, name: '', date: dateOf(Date.now()), timed: true }; papersPage(main); main.querySelector('#p-paper').focus(); }, 'primary')),
    list.length ? h('section', {}, h('h2', {}, 'Your papers'), subjects.length > 1 ? h('div', { class: 'seg', role: 'group', 'aria-label': 'Subject' }, [['', 'All'], ...subjects.map(k => [k, SUBJECTS[k].name])].map(([k, l]) => btn(l, () => { S = k; papersPage(main); }, 'small', { 'aria-pressed': String(S === k) }))) : null, paperLinks(mine)) : '',
    lost ? h('section', { class: 'card' }, h('h2', {}, 'Where your marks went'), lost) : '', why ? h('section', { class: 'card' }, h('h2', {}, 'Why you lost them'), why) : '',
    h('section', {}, h('h2', {}, 'Where to find papers'), h('ul', { class: 'plain' }, where.map(([t, u]) => h('li', {}, h('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, t)))), h('p', { class: 'muted' }, 'These open the websites of the exam boards. Some of the newest papers are only for teachers, so ask yours for them.')));
}
function adding(main) {
  const d = draft, bad = h('p', { class: 'problemtext', role: 'alert', hidden: true });
  const go = async e => { e.preventDefault(); if (!isDate(d.date) || d.date > dateOf(Date.now())) { bad.textContent = 'Choose the day when you did the paper. It cannot be in the future.'; bad.hidden = false; return; } const p = P.newPaper(d); state.papers.push(p); draft = null; await keep(p); location.hash = `#/paper?id=${p.id}`; };
  return h('form', { class: 'card paperform', noValidate: true, onsubmit: go }, h('h2', {}, 'Add a paper'), h('div', { class: 'filters' },
    field('p-paper', 'Paper', h('select', { id: 'p-paper', onchange: e => (d.paper = e.target.value) }, Object.entries(SUBJECTS).map(([k, s]) => h('optgroup', { label: s.name }, PAPERS.filter(p => p.subject === k).map(p => h('option', { value: p.id, selected: p.id === d.paper }, `${p.id}: ${p.name}`)))))),
    field('p-name', 'Which one? For example: June 2024', h('input', { type: 'text', id: 'p-name', maxLength: P.MOST.name, autocomplete: 'off', value: d.name, oninput: e => (d.name = e.target.value) })),
    field('p-date', 'Day when you did it', h('input', { type: 'date', id: 'p-date', max: dateOf(Date.now()), value: d.date, onchange: e => (d.date = e.target.value) }))),
    h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: d.timed, onchange: e => (d.timed = e.target.checked) }), 'I did it in exam time, without help'), bad, h('div', { class: 'row' }, h('button', { type: 'submit', class: 'btn primary' }, 'Enter my marks'), btn('Cancel', () => { draft = null; papersPage(main); })));
}

/** One paper: a row for each question, and what the marks show so far. */
export function paperPage(main, query) {
  const p = state.papers.find(x => x.id === query.get('id')), back = h('p', {}, h('a', { href: '#/papers' }, 'Real past papers')); if (!p) return void main.replaceChildren(back, h('h1', { tabIndex: -1 }, 'Paper not found'), h('p', {}, 'It may have been deleted.'));
  const paper = P.paperOf(p), topics = P.topicsOf(p), sum = h('div', { class: 'papersum' }), rows = h('ul', { class: 'plain paperrows' });
  const show = () => {
    const t = P.totals(p), lost = topicList([p]), why = reasonList([p]);
    sum.replaceChildren(h('section', { class: 'card' }, h('h2', {}, 'Result so far'), h('p', { class: 'big' }, t.max ? `${t.got} out of ${t.max} marks` : 'No marks yet'),
      h('p', { 'aria-live': 'polite' }, t.max > t.full ? `You have entered ${t.max} marks, but this paper only has ${t.full}. Check the marks of each question.` : t.whole ? `${pct(t.got, t.max)}. All ${t.full} marks of the paper are entered.` : `You have entered ${t.max} of the ${t.full} marks of this paper.${t.max ? ` That is ${pct(t.got, t.max)} so far.` : ''}`), t.open ? h('p', { class: 'muted' }, `${plural(t.open, 'question')} ${t.open === 1 ? 'does' : 'do'} not count yet. A question needs a topic and correct marks.`) : null),
      ...(lost ? [h('section', { class: 'card' }, h('h2', {}, 'Where your marks went'), lost)] : []), ...(why ? [h('section', { class: 'card' }, h('h2', {}, 'Why you lost them'), why)] : []));
  };
  const row = q => {
    const i = () => p.qs.indexOf(q), id = `q${Math.random().toString(36).slice(2, 8)}`, bad = h('p', { class: 'problemtext', role: 'alert', hidden: true }), name = () => q.n || String(i() + 1);
    const why = h('select', { id: `${id}w`, onchange: e => { q.why = e.target.value; done(); } }, [['', 'Choose a reason'], ...REASONS].map(([v, l]) => h('option', { value: v, selected: v === q.why }, l))), whyBox = field(`${id}w`, 'Why did you lose marks?', why, 'why');
    const done = () => { const x = P.rowProblem(q); bad.textContent = x; bad.hidden = !x; whyBox.hidden = !(P.rowDone(q) && q.got < q.marks); keep(p); show(); };
    const num = (k, label, most) => { const e = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', maxLength: 2, id: `${id}${k}`, value: q[k] ?? '', oninput: () => { const v = e.value.trim(); q[k] = /^\d+$/.test(v) && +v <= most && (k === 'got' || +v > 0) ? +v : null; e.setAttribute('aria-invalid', String(!!v && q[k] === null)); done(); } }); return field(`${id}${k}`, label, e, 'short'); };
    const li = h('li', { class: 'card' }, h('div', { class: 'paperrow' }, field(`${id}n`, 'Question', h('input', { type: 'text', id: `${id}n`, maxLength: P.MOST.n, autocomplete: 'off', value: q.n, oninput: e => { q.n = e.target.value.trim(); keep(p); } }), 'short'),
      field(`${id}t`, 'Topic', h('select', { id: `${id}t`, onchange: e => { q.topic = e.target.value; done(); } }, h('option', { value: '' }, 'Choose a topic'), topicOptions(topics, q.topic)), 'wide'), num('marks', 'Marks available', P.MOST.marks), num('got', 'Your marks', P.MOST.marks), whyBox), bad,
      btn('Remove', () => { const at = i(); p.qs.splice(at, 1); li.remove(); keep(p); show(); toast(`Question ${name() || at + 1} removed.`, ['Undo', () => { p.qs.splice(at, 0, q); keep(p); if (main.contains(rows)) { rows.insertBefore(row(q), rows.children[at] || null); show(); } }]); more.focus(); }, 'link', { 'aria-label': `Remove question ${name()}` }));
    whyBox.hidden = !(P.rowDone(q) && q.got < q.marks); return li;
  };
  const more = btn('Add a question', () => { if (p.qs.length >= P.MOST.rows) return toast(`A paper can have up to ${P.MOST.rows} rows.`); const q = { n: P.nextNumber(p.qs), topic: '', marks: null, got: null, why: '' }; p.qs.push(q); const li = row(q); rows.append(li); keep(p); show(); li.querySelector('select').focus(); li.scrollIntoView({ block: 'nearest' }); }, 'primary');
  const del = btn('Delete this paper', () => dialog('Delete this paper?', h('p', {}, 'This deletes the marks that you entered for it. Your plan and your weak topics will no longer use them.'), [['Cancel'], ['Delete', async () => { state.papers = state.papers.filter(x => x !== p); state.planner.made = ''; await save(); location.hash = '#/papers'; toast('Deleted.'); }, 'danger']]), 'link');
  rows.append(...p.qs.map(row)); show();
  main.replaceChildren(back, h('h1', { tabIndex: -1 }, `${paper.name}${p.name ? `, ${p.name}` : ''}`), h('p', { class: 'muted' }, `${said(p.date)}. ${p.timed ? 'Done in exam time.' : 'Not in exam time.'} Everything is saved as you type.`),
    h('p', {}, 'Add one row for each question. If a question mixes topics, add its parts one by one, for example 7a and 7b.'), rows, h('div', { class: 'row' }, more), sum, h('div', { class: 'row between' }, h('a', { class: 'btn', href: state.planner.prefs ? '#/planner' : '#/papers' }, state.planner.prefs ? 'See my plan' : 'Done'), del));
}
