// The revision planner page, its settings, and the card with today's sessions on the Today page.
import { h, btn, mins, plural, dialog, toast } from './dom.js';
import { state, session, save } from './store.js';
import { SUBJECTS, TOPICS, UNITS } from '../core/registry.js';
import { PAPERS, realise } from '../core/plan.js';
import { newRound } from '../core/cards.js';
import * as P from '../core/planner.js';
import { start } from './session.js';
import { nextUp } from '../core/code.js';
import { canLearn } from '../core/learn.js';

const main = () => document.getElementById('main');
const today = () => P.dateOf(Date.now());
const said = (date, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(P.timeOf(date)).toLocaleDateString('en-GB', o);
const field = (id, label, control) => h('div', { class: 'field' }, h('label', { for: id }, label), control);
const select = (id, opts, val, on) => h('select', { id, onchange: on ? e => on(e.target.value) : null }, opts.map(([v, l]) => h('option', { value: String(v), selected: String(v) === String(val) }, l)));
const subjectOf = t => (t.subject ? SUBJECTS[t.subject].name : '');
/** The session of the app that belongs to a planned session and is not finished. */
const openFor = t => { for (let s = session; s; s = s.back) if (s.plan === t.id && !s.done) return s; return null; };
const redraw = () => { if (document.body.dataset.page === 'planner') plannerPage(main(), new URLSearchParams()); else dispatchEvent(new HashChangeEvent('hashchange')); };
const keep = async () => { await save(); redraw(); };

/** Brings the plan up to date once a day. */
export async function freshPlan() { if (P.refresh(state)) await save(); }

// One session ----------
async function begin(t) {
  if (openFor(t)) return void (location.hash = '#/session');
  if (t.kind === 'mock') return void (location.hash = '#/mocks');
  if (t.kind === 'learn') return void (location.hash = `#/lesson?topic=${encodeURIComponent(t.topic)}`);
  if (t.kind === 'past') return void (location.hash = `#/papers?do=${t.from}`);
  if (t.kind === 'cards') {
    if (!state.cards.round?.queue.length) { state.cards.round = newRound(state, {}, 10); await save(); }
    return void (location.hash = '#/cards');
  }
  if (t.kind === 'code') { const off = new Set(state.notTaught), x = nextUp(state.code, k => !off.has(k)); return void (location.hash = x ? `#/exercise?id=${x.id}` : '#/code'); }
  if (t.kind === 'mistakes') {
    const qs = realise(P.mistakeItems(state, state.planner.prefs, t.minutes)); if (qs.length) return start('Mistakes due', qs, { reviews: qs.map(() => true), session: { plan: t.id } });
    P.setStatus(state.planner, t.id, 'deleted'); await keep(); return toast('No mistakes are due any more, so this session was taken out.');
  }
  const qs = realise(P.topicItems(state, t.topic, t.minutes)); if (!qs.length) return toast('This topic is switched off. You can turn it on in Topics.');
  return start(TOPICS[t.topic].name, qs, { session: { plan: t.id } });
}
const set = async (t, status) => { P.setStatus(state.planner, t.id, status); await keep(); };
async function remove(t) {
  const before = t.status; await set(t, 'deleted');
  toast('Session deleted.', ['Undo', async () => { document.getElementById('toast').hidden = true; await set(t, before); }], 8000);
}
function move(t) {
  const d = h('input', { type: 'date', id: 'pl-to', min: today(), value: t.date < today() ? today() : P.plus(t.date, 1) });
  dialog('Move to another day', h('div', {}, h('p', {}, t.title), field('pl-to', 'New date', d)), [['Cancel'], ['Move', async () => { if (!P.isDate(d.value) || d.value < today()) { toast('Choose today or a later date.'); return false; } P.moveTask(state.planner, t.id, d.value); await keep(); toast(`Moved to ${said(d.value)}.`); }, 'primary']]);
}
const verb = t => (openFor(t) || (t.did && t.kind !== 'code') ? 'Continue' : t.did ? 'Next exercise' : 'Start');
const canStart = t => t.kind !== 'own' && t.status !== 'done';
function options(t) {
  let d; const act = (label, f, cls = '') => btn(label, () => { d.close(); f(); }, `wide ${cls}`);
  d = dialog(t.title, h('div', { class: 'choose' }, h('p', { class: 'muted' }, `${said(t.date)}. ${info(t)}`), t.why ? h('p', {}, `${t.why}.`) : null,
    canStart(t) ? act(verb(t), () => begin(t), 'primary') : null,
    t.status === 'done' ? act('Not done yet', () => set(t, 'todo')) : act('Mark as done', () => set(t, 'done'), canStart(t) ? '' : 'primary'),
    t.status === 'todo' ? act('Skip', () => set(t, 'skipped')) : t.status === 'skipped' ? act('Do not skip', () => set(t, 'todo')) : null,
    t.status === 'done' ? null : [act('Move to another day', () => move(t)), act('Edit', () => edit(t))], act('Delete', () => remove(t))), [['Close']]);
}
/** One line about a session: its subject, its time and how it went. */
function info(t) {
  const how = t.status === 'done' ? (t.did?.marks ? `Done: ${t.did.score} of ${t.did.marks} marks` : 'Done') : t.status === 'skipped' ? 'Skipped' : t.did ? `Started: ${plural(t.did.n, t.kind === 'code' ? 'exercise' : 'question')} done` : t.date < today() ? 'Not done' : '';
  return [subjectOf(t) || (t.kind === 'own' ? '' : t.kind === 'topic' ? '' : 'All subjects'), mins(t.minutes), how].filter(Boolean).join(', ');
}
const row = t => h('li', { class: t.status }, h('div', { class: 'what' }, h('b', {}, t.title), h('span', { class: 'muted' }, info(t)), t.why && t.status === 'todo' ? h('span', { class: 'muted' }, t.why) : null),
  h('div', { class: 'row' }, t.status !== 'todo' ? null : canStart(t) ? btn(verb(t), () => begin(t), 'small primary', { 'aria-label': `${verb(t)}: ${t.title}` }) : btn('Done', () => set(t, 'done'), 'small primary', { 'aria-label': `Done: ${t.title}` }), btn('Options', () => options(t), 'small', { 'aria-label': `Options: ${t.title}` })));
const list = ts => h('ul', { class: 'plain sessions' }, ts.map(row));

/** The form to add or change a session. */
function edit(t, x = {}) {
  const v = { kind: 'topic', subject: state.planner.prefs.subjects[0], topic: '', paper: '', title: '', date: today(), minutes: state.planner.prefs.length, ...x, ...(t || {}) }, box = h('div', { class: 'planform' });
  if (t && !v.subject) v.subject = state.planner.prefs.subjects[0];
  const draw = focus => {
    const on = k => TOPICS[k] && (!state.notTaught.includes(k) || k === v.topic), groups = UNITS.filter(u => u.s === v.subject).map(u => [u.unit, u.t.map(([r]) => `${u.p}:${r}`).filter(k => on(k) && (v.kind !== 'learn' || canLearn(k)))]).filter(g => g[1].length), all = groups.flatMap(g => g[1]);
    if (['topic', 'learn'].includes(v.kind) && !all.includes(v.topic)) v.topic = all[0] || '';
    const papers = PAPERS.filter(p => p.subject === v.subject); if (v.kind === 'mock' && !papers.some(p => p.id === v.paper)) { v.paper = papers[0].id; v.minutes = papers[0].minutes; }
    const times = [...new Set([5, 10, ...P.TIMES.filter(Boolean), v.minutes])].sort((a, b) => a - b);
    box.replaceChildren(field('pl-kind', 'What', select('pl-kind', Object.entries(P.KINDS).filter(([k]) => k === v.kind || !['learn', 'past'].includes(k)), v.kind, k => { v.kind = k; if (k !== 'mock') v.minutes = k === 'cards' ? 10 : state.planner.prefs.length; draw('pl-kind'); })),
      ...(['topic', 'learn', 'mock', 'own'].includes(v.kind) ? [field('pl-subject', 'Subject', select('pl-subject', Object.entries(SUBJECTS).map(([k, s]) => [k, s.name]), v.subject, s => { v.subject = s; draw('pl-subject'); }))] : []),
      ...(['topic', 'learn'].includes(v.kind) ? [field('pl-topic', 'Topic', h('select', { id: 'pl-topic', onchange: e => (v.topic = e.target.value) }, groups.map(([unit, ks]) => h('optgroup', { label: unit }, ks.map(k => h('option', { value: k, selected: k === v.topic }, `${TOPICS[k].ref} ${TOPICS[k].name}`))))))] : []),
      ...(v.kind === 'mock' ? [field('pl-paper', 'Paper', select('pl-paper', papers.map(p => [p.id, p.name]), v.paper, p => { v.paper = p; v.minutes = PAPERS.find(x => x.id === p).minutes; draw('pl-paper'); }))] : []),
      ...(v.kind === 'own' ? [field('pl-title', 'What will you do?', h('input', { type: 'text', id: 'pl-title', maxlength: '120', value: v.title, autocomplete: 'off', placeholder: 'For example: read my notes on circles', oninput: e => (v.title = e.target.value) }))] : []),
      field('pl-date', 'Date', h('input', { type: 'date', id: 'pl-date', value: v.date, min: today(), onchange: e => (v.date = e.target.value) })), field('pl-min', 'Time', select('pl-min', times.map(m => [m, mins(m)]), v.minutes, m => (v.minutes = +m))));
    if (focus) box.querySelector(`#${focus}`).focus();
  };
  draw();
  dialog(t ? 'Edit session' : 'Add a session', box, [['Cancel'], [t ? 'Save' : 'Add', async () => {
    const title = v.kind === 'own' ? v.title.trim() : ['topic', 'learn'].includes(v.kind) ? TOPICS[v.topic]?.name : v.kind === 'past' ? v.title : v.kind === 'mock' ? PAPERS.find(p => p.id === v.paper).name : P.KINDS[v.kind];
    if (!title) { toast(v.kind === 'own' ? 'Write what you will do.' : 'No topics are switched on for this subject.'); return false; }
    if (!P.isDate(v.date) || (v.date < today() && v.date !== t?.date)) { toast('Choose today or a later date.'); return false; }
    const y = { kind: v.kind, title, date: v.date, minutes: v.minutes, subject: v.kind === 'code' ? 'cs' : ['topic', 'learn', 'mock', 'past', 'own'].includes(v.kind) ? v.subject : '', topic: ['topic', 'learn'].includes(v.kind) ? v.topic : '', paper: ['mock', 'past'].includes(v.kind) ? v.paper : '' };
    if (t) P.editTask(state.planner, t.id, y); else P.addTask(state.planner, y); await keep(); toast(t ? 'Session saved.' : `Added for ${said(v.date)}.`);
  }, 'primary']]);
}

// The page ----------
/** Whether every topic gets its first session before its exam, and how many topics are still switched off. */
function goal() {
  const o = P.outlook(state), dated = state.planner.prefs.exams.some(e => e.date >= today()), done = o.on - o.fresh, off = o.off ? h('p', { class: 'muted' }, `${plural(o.off, 'topic')} of your course ${o.off === 1 ? 'is' : 'are'} switched off and stay${o.off === 1 ? 's' : ''} out of this plan. Turn ${o.off === 1 ? 'it' : 'them'} on in `, h('a', { href: '#/topics' }, 'Topics'), ' when you have learned them.') : null;
  if (!o.on) return off ? h('section', { class: 'card' }, off) : '';
  return h('section', { class: 'card goal' }, h('h2', {}, 'Topics before your exams'), h('p', {}, h('b', {}, `${done} of ${plural(o.on, 'topic')} tried`), o.fresh ? `, ${o.fresh} still to do for the first time.` : '. You have tried every topic that is switched on.'), h('progress', { max: o.on, value: done, 'aria-label': 'Topics tried' }),
    !o.fresh ? null : !dated ? h('p', {}, 'Add your exam dates, so that the plan knows when each topic has to be done. ', h('a', { href: '#/planner?setup=1' }, 'Add exam dates')) : o.late ? h('p', {}, `There is not enough time for about ${o.late} of them before their exams. More time on some days helps. `, h('a', { href: '#/planner?setup=1' }, 'Change my time')) : h('p', {}, 'There is enough time for all of them before their exams, if you keep to the plan.'), off);
}
let shown = ''; // the Monday of the week on the screen
export function plannerPage(el, query) {
  if (!state.planner.prefs || query.get('setup')) return setup(el);
  freshPlan(); const plan = state.planner, day = today(), now = P.monday(day), W = shown || now, S = P.weekStats(plan, W), todays = P.tasksOn(plan, day), late = P.missed(plan, day), next = plan.tasks.filter(t => t.status === 'todo' && t.date > day).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.order - b.order)).slice(0, 4), tips = P.recommended(state);
  const dates = plan.tasks.filter(t => t.status !== 'deleted').map(t => t.date).sort(), first = P.monday(dates[0] || day), last = P.monday([dates.at(-1) || day, P.horizon(day)].sort().at(-1)), go = to => { shown = to; plannerPage(el, new URLSearchParams()); };
  const done = plan.tasks.filter(t => t.status === 'done' && P.monday(t.date) === W).sort((a, b) => (a.doneAt || 0) - (b.doneAt || 0)), left = todays.filter(t => t.status === 'todo'), title = W === now ? 'This week' : W === P.plus(now, 7) ? 'Next week' : `Week of ${said(W, { day: 'numeric', month: 'long' })}`;
  el.replaceChildren(h('h1', { tabIndex: -1 }, 'Revision planner'),
    h('section', { class: 'card' }, h('div', { class: 'row between' }, h('h2', {}, 'Today'), h('span', { class: 'muted' }, said(day))),
      todays.length ? list(todays) : h('p', {}, plan.prefs.days[P.weekday(day)] ? 'Nothing is planned for today.' : 'Today is a free day in your plan.'), todays.length && !left.length ? h('p', {}, h('b', {}, 'Everything for today is finished.')) : null, btn('Add a session', () => edit(null), 'small')),
    goal(),
    late.length ? h('section', { class: 'note' }, h('p', {}, `${plural(late.length, 'earlier session')} not done: ${late.slice(0, 3).map(t => t.title).join('; ')}${late.length > 3 ? '; and more' : ''}.`), h('div', { class: 'row' }, btn('Move to today', async () => { late.forEach(t => P.moveTask(plan, t.id, day)); await keep(); }, 'small'), btn('Skip', async () => { late.forEach(t => P.setStatus(plan, t.id, 'skipped')); await keep(); }, 'small', { 'aria-label': 'Skip the earlier sessions' }))) : '',
    h('section', { class: 'week' }, h('div', { class: 'row between' }, h('h2', {}, title), h('div', { class: 'seg' }, btn('Earlier', () => go(P.plus(W, -7)), 'small', { disabled: W <= first, 'aria-label': 'Earlier week' }), W === now ? null : btn('This week', () => go(''), 'small'), btn('Later', () => go(P.plus(W, 7)), 'small', { disabled: W >= last, 'aria-label': 'Later week' }))),
      S.all ? [h('p', {}, h('b', {}, `${S.done} of ${plural(S.all, 'session')} done`), `, ${S.left} left${S.skipped ? `, ${S.skipped} skipped` : ''}. ${mins(S.doneMinutes)} of ${mins(S.minutes)}.`), h('progress', { max: S.minutes || 1, value: S.doneMinutes, 'aria-label': 'Planned time done this week' })] : h('p', {}, 'Nothing is planned for this week.'),
      h('div', { class: 'days' }, P.DAYS.map((name, i) => { const date = P.plus(W, i), ts = P.tasksOn(plan, date); return h('section', { class: `day ${date === day ? 'now' : ''}`, 'aria-label': said(date) }, h('h3', {}, h('span', { class: 'dn' }, name), ` ${said(date, { day: 'numeric' })}`, date === day ? h('span', { class: 'sr' }, ' (today)') : null), ts.length ? ts.map(t => h('button', { type: 'button', class: `slot ${t.status}`, onclick: () => options(t) }, h('b', {}, t.title), h('span', {}, info(t)))) : h('p', { class: 'muted' }, 'Free')); }))),
    next.length ? h('section', {}, h('h2', {}, 'Coming up'), h('ul', { class: 'plain' }, next.map(t => h('li', {}, h('b', {}, t.date === P.plus(day, 1) ? 'Tomorrow' : said(t.date, { weekday: 'long' })), `: ${t.title}`, h('span', { class: 'muted' }, ` (${[subjectOf(t), mins(t.minutes)].filter(Boolean).join(', ')})`))))) : '',
    done.length ? h('section', {}, h('h2', {}, W === now ? 'Done this week' : 'Done in this week'), h('ul', { class: 'plain' }, done.map(t => h('li', {}, h('b', {}, t.title), h('span', { class: 'muted' }, ` ${info(t)}`))))) : '',
    h('section', {}, h('h2', {}, 'Recommended topics'), tips.length ? [h('p', { class: 'muted' }, 'These need work and are not in your plan yet. They come from your own results.'), h('ul', { class: 'plain sessions' }, tips.map(x => h('li', {}, h('div', { class: 'what' }, h('b', {}, TOPICS[x.topic].name), h('span', { class: 'muted' }, `${SUBJECTS[x.subject].name}. ${x.why.join('. ')}`)), h('div', { class: 'row' }, btn('Add', () => edit(null, { subject: x.subject, topic: x.topic }), 'small', { 'aria-label': `Add to plan: ${TOPICS[x.topic].name}` })))))] : h('p', {}, 'Every topic that is switched on is already in your plan.')),
    h('section', {}, h('h2', {}, 'How this plan works'), h('p', {}, 'Once a day, the app looks at your results and updates the sessions it chose for today and the days after. Sessions that you added, moved, edited or finished stay as they are. Only topics that you have switched on are used. A topic that you have not tried yet gets a first session before its exam, and weak topics come back. Once a week there is a real past paper, if you want one.'),
      h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/planner?setup=1' }, 'Change my choices'), btn('Update the plan now', () => dialog('Update the plan now?', h('p', {}, 'The app chooses its own sessions again, from today on. Your own changes and finished sessions stay.'), [['Cancel'], ['Update', async () => { P.refresh(state, Date.now(), true); await keep(); toast('Plan updated.'); }, 'primary']])))));
}

// Choices ----------
let addDraft = 0;
function setup(el) {
  const old = state.planner.prefs, v = old ? { ...structuredClone(old), paper: old.paper ?? P.longestDay(old.days) } : P.defaultPrefs(), exams = h('div', { class: 'exams' });
  const box = (k, s) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: v.subjects.includes(k), onchange: e => (v.subjects = Object.keys(SUBJECTS).filter(x => (x === k ? e.target.checked : v.subjects.includes(x)))) }), s.name);
  const opts = [...Object.entries(SUBJECTS).flatMap(([k, s]) => [...PAPERS.filter(p => p.subject === k).map(p => [p.id, p.name]), [`test:${k}`, `Another ${s.name} test`]])];
  const drawExams = focus => {
    exams.replaceChildren(...v.exams.map((e, i) => h('div', { class: 'exam' }, field(`ex-p${i}`, `Exam ${i + 1}`, select(`ex-p${i}`, opts, e.paper || `test:${e.subject}`, x => { const p = PAPERS.find(y => y.id === x); Object.assign(e, p ? { paper: p.id, subject: p.subject, name: '' } : { paper: '', subject: x.slice(5) }); drawExams(`ex-p${i}`); })),
      e.paper ? null : field(`ex-n${i}`, 'Name', h('input', { type: 'text', id: `ex-n${i}`, maxlength: '80', value: e.name || '', placeholder: 'For example: February mock', oninput: x => (e.name = x.target.value) })),
      field(`ex-d${i}`, 'Date', h('input', { type: 'date', id: `ex-d${i}`, value: e.date || '', onchange: x => (e.date = x.target.value) })), btn('Remove', () => { v.exams.splice(i, 1); drawExams(); addExam.focus(); }, 'small', { 'aria-label': `Remove exam ${i + 1}` }))));
    if (focus) exams.querySelector(`#${focus}`)?.focus();
  };
  const addExam = btn('Add an exam', () => { const p = PAPERS.find(p => v.subjects.includes(p.subject) && !v.exams.some(e => e.paper === p.id)) || PAPERS[0]; v.exams.push({ id: `e${Date.now().toString(36)}${addDraft++}`, paper: p.id, subject: p.subject, name: '', date: '' }); drawExams(`ex-p${v.exams.length - 1}`); }, 'small'); drawExams();
  const dates = btn('Use the summer 2027 dates', () => { let n = 0; for (const p of PAPERS) { const date = P.SUMMER[p.id]; if (v.subjects.includes(p.subject) && date > today() && !v.exams.some(e => e.paper === p.id && e.date)) { v.exams = v.exams.filter(e => e.paper !== p.id); v.exams.push({ id: `e${Date.now().toString(36)}${addDraft++}`, paper: p.id, subject: p.subject, name: '', date }); n++; } } v.exams.sort((a, b) => ((a.date || '9') < (b.date || '9') ? -1 : 1)); drawExams(); toast(n ? `${plural(n, 'date')} added. Check them against your own timetable.` : 'These dates are already there.'); }, 'small');
  const store = async () => {
    if (!v.subjects.length) return toast('Choose at least one subject.'); if (!v.days.some(Boolean)) return toast('Choose some time on at least one day.');
    if (v.exams.some(e => !P.isDate(e.date))) return toast('Every exam needs a date. Add one, or remove the exam.');
    state.planner.prefs = { ...P.cleanPrefs(v), at: Date.now() }; P.refresh(state, Date.now(), true); shown = ''; await save(); if (location.hash === '#/planner') redraw(); else location.hash = '#/planner'; toast(old ? 'Saved. Your plan is up to date.' : 'Your plan is ready.');
  };
  el.replaceChildren(h('h1', { tabIndex: -1 }, old ? 'Planner choices' : 'Revision planner'), old ? '' : h('p', { class: 'lead' }, 'Tell the app when you can revise. It makes a plan for each day from your own results: weak topics, mistakes that are due, topics you have not seen for a while, and your exams. You can change everything later.'),
    h('section', {}, h('h2', {}, 'Subjects'), h('div', { class: 'row checks' }, Object.entries(SUBJECTS).map(([k, s]) => box(k, s))), h('p', { class: 'muted' }, 'Only topics that are switched on in ', h('a', { href: '#/topics' }, 'Topics'), ' are planned.')),
    h('section', {}, h('h2', {}, 'Time on each day'), h('div', { class: 'filters tight' }, P.DAYS.map((d, i) => field(`day${i}`, d, select(`day${i}`, [...new Set([...P.TIMES, v.days[i]])].sort((a, b) => a - b).map(m => [m, m ? mins(m) : 'Free day']), v.days[i], x => (v.days[i] = +x)))))),
    h('section', {}, h('h2', {}, 'Length of a session'), field('pl-len', 'One topic at a time', select('pl-len', P.LENGTHS.map(m => [m, mins(m)]), v.length, x => (v.length = +x)))),
    h('section', {}, h('h2', {}, 'A real past paper each week'), field('pl-paper-day', 'Day', select('pl-paper-day', [[-1, 'No weekly paper'], ...P.DAYS.map((d, i) => [i, d])], v.paper, x => (v.paper = +x))), h('p', { class: 'muted' }, 'A paper takes 1½ to 2½ hours in one go. On this day it can take longer than the time you chose above. The app picks papers that are mostly on topics you have switched on.')),
    h('section', {}, h('h2', {}, 'Target grades'), h('div', { class: 'filters tight' }, Object.entries(SUBJECTS).map(([k, s]) => field(`tg-${k}`, s.name, select(`tg-${k}`, [['', 'No target'], ...P.GRADES.map(g => [g, g])], v.targets[k] || '', x => { if (x) v.targets[k] = x; else delete v.targets[k]; }))))),
    h('section', {}, h('h2', {}, 'Exam dates'), h('p', { class: 'muted' }, 'The plan gives every topic a first session before its exam, and topics for the next exam come up more often as it gets closer. The summer 2027 dates are from Pearson and AQA. Check them against your own exam timetable.'), exams, h('div', { class: 'row' }, dates, addExam)),
    h('div', { class: 'row' }, btn(old ? 'Save' : 'Make my plan', store, 'primary'), old ? h('a', { class: 'btn', href: '#/planner' }, 'Cancel') : null));
}

/** The plan for today, on the Today page. */
/** The next session of today's plan that can be started, for the big button on the Today page: { title, text, go }, or null. A session that was begun comes first. */
export function nextPlanned() {
  if (!state.planner.prefs) return null; const l = P.tasksOn(state.planner, today()).filter(t => t.status === 'todo' && t.kind !== 'own'), t = l.find(t => openFor(t) || t.did) || l[0];
  return t ? { title: t.title, text: [subjectOf(t), mins(t.minutes)].filter(Boolean).join(', '), go: () => begin(t) } : null;
}
export function planCard() {
  const P0 = state.planner; if (!P0.prefs) return h('a', { class: 'card booklink', href: '#/planner' }, h('b', {}, 'Revision planner'), h('span', { class: 'muted' }, 'Get a plan for each day, made from your own results'));
  const ts = P.tasksOn(P0, today()), left = ts.filter(t => t.status === 'todo');
  return h('section', { class: 'card' }, h('div', { class: 'row between' }, h('h2', {}, 'Your plan for today'), h('a', { class: 'btn small', href: '#/planner' }, 'Open planner')), left.length ? [list(left.slice(0, 3)), left.length > 3 ? h('p', { class: 'muted' }, `And ${plural(left.length - 3, 'more session')} today.`) : null] : h('p', {}, ts.length ? 'Everything for today is finished.' : 'Nothing is planned for today.'));
}
