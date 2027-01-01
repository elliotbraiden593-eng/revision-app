// Real past papers: typing in the marks of a paper that was done on paper or in Goodnotes, and what they show.
import { h, btn, mins, plural, dialog, toast } from './dom.js';
import { state, save } from './store.js';
import { SUBJECTS, TOPICS } from '../core/registry.js';
import { PAPERS, realise } from '../core/plan.js';
import { REASONS, lostByReason } from '../core/mistakes.js';
import { dateOf, timeOf, isDate } from '../core/planner.js';
import { topicOptions } from './cards.js';
import { learnLink } from './learn.js';
import * as P from '../core/papers.js';
import { PAST, pastPaper, pastRows } from '../core/pastpapers.js';
import { GRADES, boundariesOf, gradeFor } from '../core/boundaries.js';
import * as C from '../core/paperclock.js';
import { pastBegun, pastDone, lostItems } from '../core/planner.js';
import { start } from './session.js';
const said = d => new Date(timeOf(d)).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }), pct = (a, b) => (b ? `${Math.round(a / b * 100)}%` : '–');
const field = (id, label, el, cls = '') => h('div', { class: `field ${cls}` }, h('label', { for: id }, label), el);
/** Saves, and lets the planner use the new marks the next time it is opened. */
const keep = p => { p.at = Date.now(); pastDone(state.planner, p, P.fullMarks(p)); state.planner.made = ''; return save(); };
const where = [['Maths and Further Maths: papers at Pearson', 'https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html'], ['Computer Science: papers at AQA', 'https://www.aqa.org.uk/find-past-papers-and-mark-schemes']];

/** Marks lost in each topic, with the next step for it. */
function topicList(list, most = 10) {
  const l = P.byTopic(list).filter(x => x.lost), off = new Set(state.notTaught); if (!l.length) return null;
  const go = async () => { const qs = realise(lostItems(state, l)); if (!qs.length) return toast('These topics are all switched off. You can turn them on here or in Topics.'); await start('Marks you lost', qs); };
  return [l.some(x => !off.has(x.topic)) ? h('div', { class: 'row' }, btn('Practise these now', go, 'primary'), h('span', { class: 'muted' }, 'About 30 minutes on the topics with the most lost marks')) : null, h('ul', { class: 'plain losttopics' }, l.slice(0, most).map(x => h('li', {}, h('div', { class: 'what' }, h('b', {}, `${TOPICS[x.topic].ref} ${TOPICS[x.topic].name}`), h('span', { class: 'muted' }, `${plural(x.lost, 'mark')} lost of ${x.max}${off.has(x.topic) ? '. This topic is switched off, so it is not in your plan' : ''}`)),
    h('div', { class: 'row' }, learnLink(x.topic), off.has(x.topic) ? btn('Turn on', async e => { state.notTaught = state.notTaught.filter(k => k !== x.topic); state.planner.made = ''; await save(); e.target.replaceWith(h('a', { class: 'btn small', href: `#/practice?topic=${encodeURIComponent(x.topic)}` }, 'Practise')); toast('This topic is now in your practice and your plan.'); }, 'small', { 'aria-label': `Turn on: ${TOPICS[x.topic].name}` }) : h('a', { class: 'btn small', href: `#/practice?topic=${encodeURIComponent(x.topic)}`, 'aria-label': `Practise: ${TOPICS[x.topic].name}` }, 'Practise')))))];
}
function reasonList(list) {
  const r = lostByReason(P.losses(list)), rows = r.rows.filter(x => x.marks).sort((a, b) => b.marks - a.marks); if (!rows.length) return null;
  return [h('ul', { class: 'plain' }, rows.map(x => h('li', {}, h('b', { class: 'num' }, plural(x.marks, 'mark')), `: ${x.name}`))), r.advice ? h('p', { class: 'advice' }, h('b', {}, `${r.advice.name}: ${r.advice.share}% of the marks with a reason. `), r.advice.tip) : null];
}
const scoreText = t => (t.max ? `${t.got}/${t.max}` : 'No marks yet');
/** The grade of a paper from the list, when all its marks are typed in. */
const gradeOf = p => { const t = P.totals(p); return p.from && t.whole ? gradeFor(p.from, t.got) : null; }, gradeName = g => (g.top ? 'A or A*' : g.grade);
const paperLinks = list => h('ul', { class: 'plain mistakes' }, list.map(p => { const t = P.totals(p); return h('li', {}, h('a', { href: `#/paper?id=${p.id}` }, h('span', { class: 'what' }, h('b', {}, `${P.paperOf(p).name}${p.name ? `, ${p.name}` : ''}`), h('span', { class: 'muted' }, `${said(p.date)}${p.timed ? ', in exam time' : ''}${t.max && !t.whole && t.left > 0 ? `, ${plural(t.left, 'mark')} not entered yet` : ''}`)), h('span', { class: 'end' }, h('b', { class: 'num' }, scoreText(t)), t.max ? h('span', { class: 'muted' }, `${pct(t.got, t.max)}${gradeOf(p) ? `, grade ${gradeName(gradeOf(p))}` : ''}`) : null))); }));
/** Progress page: the scores of real papers. */
export function paperSection(subject) {
  const list = P.listed(state.papers).filter(p => !subject || P.paperOf(p).subject === subject); if (!list.length) return '';
  return h('section', { class: 'card' }, h('h2', {}, 'Real past papers'), paperLinks(list.slice(0, 6)), h('p', {}, h('a', { href: '#/papers' }, list.length > 6 ? `All ${list.length} papers, and where the marks went` : 'Where the marks went')));
}
export const paperCard = () => h('a', { class: 'card booklink', href: '#/papers' }, h('b', {}, `Real past papers (${state.papers.length})`), h('span', { class: 'muted' }, 'Every public paper, with its mark scheme. Enter your marks to find your weak topics'));

let draft = null, S = '';
const open = new Set(), now = () => dateOf(Date.now()), out = (text, url, label) => h('a', { class: 'btn small', href: url, target: '_blank', rel: 'noopener noreferrer', ...(label ? { 'aria-label': label } : {}) }, text);
const NOTES = { '7517/1': ['Sections B, C and D are done on a computer. For C and D you need the Skeleton Program and the Preliminary Material for that year. AQA has some of them on its website. Ask your teacher for the others. ', h('a', { href: 'https://www.aqa.org.uk/subjects/computer-science/a-level/computer-science-7517/assessment-resources', target: '_blank', rel: 'noopener noreferrer' }, 'All files at AQA')], '9MA0/03': ['Since 2019 this paper has two parts of 50 marks: Statistics and Mechanics.'] };
for (const k of ['9FM0/01', '9FM0/02', '9FM0/3C', '9FM0/3D']) NOTES[k] = ['The front of the 2020 paper says May or June. The exam was moved to the autumn.'];
/** All real papers of the course, one group for each paper. */
function pastList(main) {
  const again = () => { const y = scrollY; papersPage(main); scrollTo(0, y); };
  const one = x => {
    const mine = P.listed(state.papers).filter(p => p.from === x.id), full = `${x.name}, ${P.paperOf(x).name}`;
    return h('li', {}, h('div', { class: 'pastpaper' }, h('b', {}, x.name), h('div', { class: 'row' }, x.links.map(([t, u]) => out(t, u, `${t}: ${full}`)), btn('Do it with a timer', () => askStart(x), 'small', { 'aria-label': `Do it with a timer: ${full}` }), btn('Enter my marks', () => { draft = { from: x.id, paper: x.paper, name: x.name, date: now(), timed: true }; again(); main.querySelector('#p-date').focus(); }, 'small primary', { 'aria-label': `Enter my marks: ${full}` }))),
      mine.map(p => { const t = P.totals(p); return h('p', { class: 'donepaper' }, h('a', { href: `#/paper?id=${p.id}` }, `${said(p.date)}: ${t.whole ? `${t.got}/${t.max}, ${pct(t.got, t.max)}${gradeOf(p) ? `, grade ${gradeName(gradeOf(p))}` : ''}` : t.max ? `${t.got}/${t.max} so far` : 'no marks yet'}`)); }), draft?.from === x.id ? adding(main) : null);
  };
  return h('section', {}, h('h2', {}, 'All papers you can get'), h('p', {}, `These are the ${PAST.length} papers of your courses that Pearson and AQA have made public. The links open the real PDFs on their websites, so you need internet for those. The questions, marks and topics are already filled in here: you only enter your marks.`),
    PAPERS.map(p => { const l = PAST.filter(x => x.paper === p.id), done = l.filter(x => state.papers.some(y => y.from === x.id && P.totals(y).max >= .8 * P.fullMarks(y))).length; return h('details', { class: 'unit', open: open.has(p.id), ontoggle: e => open[e.target.open ? 'add' : 'delete'](p.id) }, h('summary', {}, h('b', {}, p.name), h('span', { class: 'muted' }, `${plural(l.length, 'paper')}${done ? `, ${done} done` : ''}`)), NOTES[p.id] ? h('p', { class: 'muted' }, NOTES[p.id].map(n => (n.cloneNode ? n.cloneNode(true) : n))) : null, h('ul', { class: 'plain pastlist' }, l.map(one))); }));
}
/** Asks before the clock starts. One paper can run at a time. */
function askStart(x) {
  const run = C.clockOf(state), name = `${P.paperOf(x).name}, ${x.name}`; if (run) return run.from === x.id ? void (location.hash = '#/paperclock') : void dialog('Another paper is running', h('p', {}, 'Finish that one first, or stop it.'), [['Cancel'], ['Open it', () => (location.hash = '#/paperclock'), 'primary']]);
  dialog(name, h('div', {}, h('p', {}, `You get ${mins(C.lengthOf(x.paper))}, like in the exam. Get your paper, pen${x.paper.startsWith('7517') ? '' : ', calculator'} and the question paper ready first.`), h('p', { class: 'row' }, x.links.filter((_, i) => i % 2 === 0).map(([t, u]) => out(t, u))), h('p', { class: 'muted' }, 'The clock goes on when you open the PDF or close this app. Afterwards you mark it and type in your marks.')), [['Not now'], ['Start the clock', async () => {
    let p = state.papers.find(y => y.from === x.id && !y.qs.some(P.rowDone)); if (p) Object.assign(p, { date: now(), timed: true }); else state.papers.push(p = P.newPaper({ from: x.id, paper: x.paper, name: x.name, date: now(), timed: true, qs: pastRows(x) }));
    state.paperClock = C.newClock(p); pastBegun(state.planner, x.id); await keep(p); location.hash = '#/paperclock';
  }, 'primary']]);
}
const clockText = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), two = n => String(n).padStart(2, '0'); return `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`; }, hour = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
/** A card for the Today page and the list of papers, while a paper is running. */
export function clockCard() { const c = C.clockOf(state); if (!c) return ''; const l = C.left(c), p = pastPaper(c.from); return h('section', { class: 'card resume' }, h('h2', {}, 'Your paper is running'), h('p', {}, `${P.paperOf(p).name}, ${p.name}. ${l <= 0 ? 'The time is up.' : `${mins(Math.ceil(l / 60000))} left${c.pausedAt ? ', paused' : ''}.`}`), h('a', { class: 'btn primary', href: '#/paperclock' }, 'Open the clock')); }
let ticking = null;
export const leaveClock = () => { clearInterval(ticking); ticking = null; };
/** The clock of a real paper: the time left, and where someone with a steady pace would be. */
export function clockPage(main) {
  leaveClock(); let c = C.clockOf(state); const back = h('p', {}, h('a', { href: '#/papers' }, 'Real past papers')); if (!c) return void main.replaceChildren(back, h('h1', { tabIndex: -1 }, 'No paper is running'), h('p', {}, 'Choose a paper in the list and press “Do it with a timer”.'));
  const x = pastPaper(c.from), mine = () => state.papers.find(y => y.id === c.id), time = h('p', { class: 'paperclock', role: 'timer' }), ends = h('p', { class: 'muted' }), bar = h('progress', { max: 1000, 'aria-label': 'Time used' }), where = h('p', {}), over = h('p', { class: 'note', role: 'status', hidden: true }), hold = btn('', async () => { c = C.clockOf(state) || c; c.pausedAt ? C.resume(c) : C.pause(c); await save(); draw(); });
  const finish = async () => { c = C.clockOf(state) || c; const p = mine(); if (!p) return void (location.hash = '#/papers'); const broke = c.paused + (c.pausedAt ? Date.now() - c.pausedAt : 0) > 60000; if (broke) p.timed = false; state.paperClock = null; await keep(p); location.hash = `#/paper?id=${p.id}`; if (broke) toast('You paused this paper, so it does not count as done in exam time.'); };
  const end = btn('I have finished', () => (C.left(c) <= 0 ? finish() : dialog('Finish this paper?', h('p', {}, 'The clock stops. Then you mark your answers with the mark scheme.'), [['Carry on'], ['Finish', finish, 'primary']])), 'primary');
  const stop = btn('Stop and do not keep it', () => dialog('Stop this paper?', h('p', {}, 'The clock is deleted, and the paper is not kept in your list.'), [['Carry on'], ['Stop it', async () => { const p = mine(); state.paperClock = null; if (p && !p.qs.some(P.rowDone)) state.papers = state.papers.filter(y => y !== p); state.planner.made = ''; await save(); location.hash = '#/papers'; }, 'danger']]), 'link');
  const draw = () => {
    c = C.clockOf(state) || c; const l = C.left(c), g = C.pace(c), up = l <= 0; time.textContent = `${clockText(l)} left`; time.classList.toggle('warn', l < 600000); bar.value = Math.min(1000, C.spent(c) / c.minutes / 60); hold.textContent = c.pausedAt ? 'Carry on' : 'Pause'; hold.hidden = up; where.hidden = up; ends.textContent = c.pausedAt ? 'Paused. A paper with a break of more than a minute does not count as done in exam time.' : `Started at ${hour(c.start)}. ${up ? 'Ended' : 'Ends'} at ${hour(c.start + c.paused + c.minutes * 60000)}.`;
    where.replaceChildren('At a steady pace you are now at ', h('b', {}, `question ${g.n}`), `, with ${g.marks} of the ${g.full} marks done.`); if (up && over.hidden) { over.hidden = false; over.textContent = 'The time is up. Put your pen down, then mark your paper.'; end.textContent = 'Mark my paper'; }
  };
  main.replaceChildren(back, h('h1', { tabIndex: -1 }, `${P.paperOf(x).name}, ${x.name}`), h('section', { class: 'card' }, time, bar, ends, where, over), h('div', { class: 'row' }, x.links.filter((_, i) => i % 2 === 0).map(([t, u]) => out(t, u)), hold, end), h('p', { class: 'muted' }, 'If you are stuck, leave the question and go on. Try to keep a few minutes at the end to check your answers.'), stop); draw(); ticking = setInterval(draw, 1000);
}
/** The grade for a whole paper, and what it is worth. */
function gradeBlock(p) {
  const b = p.from && boundariesOf(p.from); if (!b) return null; const g = gradeOf(p), line = h('p', { class: 'muted' }, `Lowest marks: ${GRADES.map((k, i) => (b[i] === null ? '' : `${k} ${b[i]}`)).filter(Boolean).join(', ')}.${b[0] === null ? ' There was no A* for single papers in that year.' : ''}`);
  if (!g) return [h('h3', {}, 'Grade'), h('p', {}, 'You see a grade when all the marks are typed in.'), line]; const now = PAST.find(x => x.paper === p.paper), a = boundariesOf(now.id);
  return [h('h3', {}, 'Grade'), h('p', {}, h('b', {}, gradeName(g)), g.next ? `. ${plural(g.need, 'more mark')} for ${/^[AE]/.test(g.next) ? 'an' : 'a'} ${g.next}.` : '.'), line, a[1] - b[1] >= 5 ? h('p', {}, `The marks for this paper were lower than they are now. In ${now.name}, an A was ${a[1]}.`) : null, h('p', { class: 'muted' }, `This is a guide. The real grade is for all papers of the subject together${p.paper.startsWith('7517') ? ', with your project' : ''}.`)];
}
export function papersPage(main, query) {
  const want = query?.get('do') && pastPaper(query.get('do')); if (want) { const mine = state.papers.find(p => p.from === want.id && p.qs.some(P.rowDone)); history.replaceState(null, '', '#/papers'); if (mine) return void (location.hash = `#/paper?id=${mine.id}`); open.add(want.paper); setTimeout(() => askStart(want)); }
  const list = P.listed(state.papers), subjects = [...new Set(list.map(p => P.paperOf(p).subject))], mine = list.filter(p => !S || P.paperOf(p).subject === S), lost = topicList(mine), why = reasonList(mine);
  main.replaceChildren(h('p', {}, h('a', { href: '#/mocks' }, 'Mock papers')), h('h1', { tabIndex: -1 }, 'Real past papers'), h('p', { class: 'lead' }, 'Do a real exam paper and mark it. Then enter your marks for each question here, and your plan will work on the topics where you lost marks.'), clockCard(),
    list.length ? h('section', {}, h('h2', {}, 'Your papers'), subjects.length > 1 ? h('div', { class: 'seg', role: 'group', 'aria-label': 'Subject' }, [['', 'All'], ...subjects.map(k => [k, SUBJECTS[k].name])].map(([k, l]) => btn(l, () => { S = k; papersPage(main); }, 'small', { 'aria-pressed': String(S === k) }))) : null, paperLinks(mine)) : '',
    pastList(main), lost ? h('section', { class: 'card' }, h('h2', {}, 'Where your marks went'), lost) : '', why ? h('section', { class: 'card' }, h('h2', {}, 'Why you lost them'), why) : '',
    h('section', {}, h('h2', {}, 'Another paper'), draft && !draft.from ? adding(main) : [h('p', {}, 'Did you do a mock from your school or a paper that is not in the list? Add its questions yourself.'), h('div', { class: 'row' }, btn('Add a paper', () => { draft = { paper: list[0]?.paper || PAPERS[0].id, name: '', date: now(), timed: true }; papersPage(main); main.querySelector('#p-paper').focus(); }))]),
    h('section', {}, h('h2', {}, 'Papers at the exam boards'), h('ul', { class: 'plain' }, where.map(([t, u]) => h('li', {}, h('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, t)))), h('p', { class: 'muted' }, 'These open the websites of the exam boards. The papers of summer 2026 are only for teachers for now, so ask yours for them.')));
}
function adding(main) {
  const d = draft, bad = h('p', { class: 'problemtext', role: 'alert', hidden: true });
  const go = async e => { e.preventDefault(); if (!isDate(d.date) || d.date > dateOf(Date.now())) { bad.textContent = 'Choose the day when you did the paper. It cannot be in the future.'; bad.hidden = false; return; } const p = P.newPaper(d.from ? { ...d, qs: pastRows(pastPaper(d.from)) } : d); state.papers.push(p); draft = null; await keep(p); location.hash = `#/paper?id=${p.id}`; };
  return h('form', { class: 'card paperform', noValidate: true, onsubmit: go }, h('h2', {}, d.from ? `${d.name}, ${P.paperOf(d).name}` : 'Add a paper'), h('div', { class: 'filters' }, ...(d.from ? [] : [
    field('p-paper', 'Paper', h('select', { id: 'p-paper', onchange: e => (d.paper = e.target.value) }, Object.entries(SUBJECTS).map(([k, s]) => h('optgroup', { label: s.name }, PAPERS.filter(p => p.subject === k).map(p => h('option', { value: p.id, selected: p.id === d.paper }, `${p.id}: ${p.name}`)))))),
    field('p-name', 'Which one? For example: June 2024', h('input', { type: 'text', id: 'p-name', maxLength: P.MOST.name, autocomplete: 'off', value: d.name, oninput: e => (d.name = e.target.value) }))]),
    field('p-date', 'Day when you did it', h('input', { type: 'date', id: 'p-date', max: dateOf(Date.now()), value: d.date, onchange: e => (d.date = e.target.value) }))),
    h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: d.timed, onchange: e => (d.timed = e.target.checked) }), 'I did it in exam time, without help'), bad, h('div', { class: 'row' }, h('button', { type: 'submit', class: 'btn primary' }, 'Enter my marks'), btn('Cancel', () => { draft = null; const y = scrollY; papersPage(main); scrollTo(0, y); })));
}

/** One paper: a row for each question, and what the marks show so far. */
export function paperPage(main, query) {
  const p = state.papers.find(x => x.id === query.get('id')), back = h('p', {}, h('a', { href: '#/papers' }, 'Real past papers')); if (!p) return void main.replaceChildren(back, h('h1', { tabIndex: -1 }, 'Paper not found'), h('p', {}, 'It may have been deleted.'));
  const paper = P.paperOf(p), real = p.from ? pastPaper(p.from) : null, topics = P.topicsOf(p), sum = h('div', { class: 'papersum' }), rows = h('ul', { class: 'plain paperrows' });
  const show = () => {
    const t = P.totals(p), lost = topicList([p]), why = reasonList([p]);
    sum.replaceChildren(h('section', { class: 'card' }, h('h2', {}, 'Result so far'), h('p', { class: 'big' }, t.max ? `${t.got} out of ${t.max} marks` : 'No marks yet'),
      h('p', { 'aria-live': 'polite' }, t.max > t.full ? `You have entered ${t.max} marks, but this paper only has ${t.full}. Check the marks of each question.` : t.whole ? `${pct(t.got, t.max)}. All ${t.full} marks of the paper are entered.` : `You have entered ${t.max} of the ${t.full} marks of this paper.${t.max ? ` That is ${pct(t.got, t.max)} so far.` : ''}`), gradeBlock(p), t.open ? h('p', { class: 'muted' }, p.from ? `${plural(t.open, 'question')} still without your marks.` : `${plural(t.open, 'question')} ${t.open === 1 ? 'does' : 'do'} not count yet. A question needs a topic and correct marks.`) : null),
      ...(lost ? [h('section', { class: 'card' }, h('h2', {}, 'Where your marks went'), lost)] : []), ...(why ? [h('section', { class: 'card' }, h('h2', {}, 'Why you lost them'), why)] : []));
  };
  /** The reason for lost marks. It shows only when marks are lost. */
  const reason = (q, id, done) => field(`${id}w`, 'Why did you lose marks?', h('select', { id: `${id}w`, onchange: e => { q.why = e.target.value; done(); } }, [['', 'Choose a reason'], ...REASONS].map(([v, l]) => h('option', { value: v, selected: v === q.why }, l))), 'why');
  /** A question of a paper from the list: only the marks are missing. "Change" opens all its fields. */
  const quick = q => {
    const id = `q${Math.random().toString(36).slice(2, 8)}`, bad = h('p', { class: 'problemtext', role: 'alert', hidden: true }), whyBox = reason(q, id, () => done());
    const done = () => { const x = P.rowProblem(q); bad.textContent = x; bad.hidden = !x; whyBox.hidden = !(P.rowDone(q) && q.got < q.marks); keep(p); show(); };
    const e = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', maxLength: 2, id: `${id}g`, enterKeyHint: 'next', 'aria-label': `Your marks for question ${q.n}, out of ${q.marks}`, value: q.got ?? '', oninput: () => { const v = e.value.trim(); q.got = /^\d+$/.test(v) && +v <= P.MOST.marks ? +v : null; e.setAttribute('aria-invalid', String(!!v && !P.rowDone(q))); done(); }, onkeydown: k => { if (k.key !== 'Enter') return; k.preventDefault(); const all = [...rows.querySelectorAll('.markbox input')]; (all[all.indexOf(e) + 1] || e).focus(); } });
    const li = h('li', { class: 'quickrow' }, h('b', { class: 'num' }, q.n), h('span', { class: 'what' }, TOPICS[q.topic].name), h('span', { class: 'markbox' }, e, h('span', { class: 'num' }, `/ ${q.marks}`)), btn('Change', () => { const full = row(q); li.replaceWith(full); full.querySelector('select').focus(); }, 'link', { 'aria-label': `Change question ${q.n}: topic or marks` }), whyBox, bad);
    whyBox.hidden = !(P.rowDone(q) && q.got < q.marks); return li;
  };
  const rowOf = q => (p.from && q.n && q.topic && q.marks ? quick(q) : row(q));
  const row = q => {
    const i = () => p.qs.indexOf(q), id = `q${Math.random().toString(36).slice(2, 8)}`, bad = h('p', { class: 'problemtext', role: 'alert', hidden: true }), name = () => q.n || String(i() + 1);
    const whyBox = reason(q, id, () => done());
    const done = () => { const x = P.rowProblem(q); bad.textContent = x; bad.hidden = !x; whyBox.hidden = !(P.rowDone(q) && q.got < q.marks); keep(p); show(); };
    const num = (k, label, most) => { const e = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', maxLength: 2, id: `${id}${k}`, value: q[k] ?? '', oninput: () => { const v = e.value.trim(); q[k] = /^\d+$/.test(v) && +v <= most && (k === 'got' || +v > 0) ? +v : null; e.setAttribute('aria-invalid', String(!!v && q[k] === null)); done(); } }); return field(`${id}${k}`, label, e, 'short'); };
    const li = h('li', { class: 'card' }, h('div', { class: 'paperrow' }, field(`${id}n`, 'Question', h('input', { type: 'text', id: `${id}n`, maxLength: P.MOST.n, autocomplete: 'off', value: q.n, oninput: e => { q.n = e.target.value.trim(); keep(p); } }), 'short'),
      field(`${id}t`, 'Topic', h('select', { id: `${id}t`, onchange: e => { q.topic = e.target.value; done(); } }, h('option', { value: '' }, 'Choose a topic'), topicOptions(topics, q.topic)), 'wide'), num('marks', 'Marks available', P.MOST.marks), num('got', 'Your marks', P.MOST.marks), whyBox), bad,
      btn('Remove', () => { const at = i(); p.qs.splice(at, 1); li.remove(); keep(p); show(); toast(`Question ${name() || at + 1} removed.`, ['Undo', () => { p.qs.splice(at, 0, q); keep(p); if (main.contains(rows)) { rows.insertBefore(rowOf(q), rows.children[at] || null); show(); } }]); more.focus(); }, 'link', { 'aria-label': `Remove question ${name()}` }));
    whyBox.hidden = !(P.rowDone(q) && q.got < q.marks); return li;
  };
  const more = btn('Add a question', () => { if (p.qs.length >= P.MOST.rows) return toast(`A paper can have up to ${P.MOST.rows} rows.`); const q = { n: P.nextNumber(p.qs), topic: '', marks: null, got: null, why: '' }; p.qs.push(q); const li = row(q); rows.append(li); keep(p); show(); li.querySelector('select').focus(); li.scrollIntoView({ block: 'nearest' }); }, p.from ? '' : 'primary');
  const del = btn('Delete this paper', () => dialog('Delete this paper?', h('p', {}, 'This deletes the marks that you entered for it. Your plan and your weak topics will no longer use them.'), [['Cancel'], ['Delete', async () => { state.papers = state.papers.filter(x => x !== p); state.planner.made = ''; await save(); location.hash = '#/papers'; toast('Deleted.'); }, 'danger']]), 'link');
  rows.append(...p.qs.map(rowOf)); show();
  main.replaceChildren(back, h('h1', { tabIndex: -1 }, `${paper.name}${p.name ? `, ${p.name}` : ''}`), h('p', { class: 'muted' }, `${said(p.date)}. ${p.timed ? 'Done in exam time.' : 'Not in exam time.'} Everything is saved as you type.`),
    real ? h('div', { class: 'row' }, real.links.map(([t, u]) => out(t, u))) : '', p.from ? h('p', {}, `Enter your marks for each question. ${/^S\d/.test(p.qs[0]?.n || '') ? 'S is the Statistics paper and M is the Mechanics paper. ' : ''}If a question has more than one topic, only the main one is shown. You can change it.`) : h('p', {}, 'Add one row for each question. If a question mixes topics, add its parts one by one, for example 7a and 7b.'), rows, h('div', { class: 'row' }, more), sum, h('div', { class: 'row between' }, h('a', { class: 'btn', href: state.planner.prefs ? '#/planner' : '#/papers' }, state.planner.prefs ? 'See my plan' : 'Done'), del));
}
