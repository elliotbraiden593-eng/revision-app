// The pages of a private exam file (see js/core/exam.js): the overview (#/exam) and one written question (#/exam?q=id). The tasks open in the C# editor (#/exercise?id=...).
import { h, btn, plural, dialog, toast } from './dom.js';
import { state, save, exam, examLog, saveExam, putExam } from './store.js';
import { TOPICS } from '../core/registry.js';
import { readExam, askScore, nextOf } from '../core/exam.js';
import { LEVELS } from '../core/code.js';
const html = (s, cls, tag = 'div') => h(tag, { class: cls, html: s }), KIND = { write: 'Change the program', fix: 'Find and fix the bug', predict: 'Predict the output', trace: 'Trace table' };
export const examTask = id => exam?.tasks.find(t => t.id === id) || null;
export const kindOf = t => KIND[t.kind];
const askDone = q => !!examLog.asks[q.id]?.done, taskDone = t => !!examLog.tasks[t.id]?.done;
export const nextTask = after => (exam ? nextOf(exam.tasks, t => taskDone(t) || !!examLog.tasks[t.id]?.shown, after) : null);
const numbered = s => h('pre', { class: 'code numbered', tabIndex: 0 }, s.trimEnd().split('\n').map(l => h('span', {}, `${l}\n`)));
/** The whole program, closed at first, with a button that copies it. */
export const programBox = () => h('details', { class: 'unit' }, h('summary', {}, h('b', {}, 'Show the program')), h('div', { class: 'programbox' }, h('div', { class: 'row' }, btn('Copy the program', async () => { try { await navigator.clipboard.writeText(exam.program); toast('Copied.'); } catch { toast('Copying is blocked here. Select the text and copy it.'); } }, 'small')), numbered(exam.program), Object.entries(exam.files).map(([f, s]) => [h('p', { class: 'muted' }, `The file ${f}:`), h('pre', { tabIndex: 0 }, s.trimEnd())])));
/** The card on other pages. */
export function examCard() { const n = exam ? exam.asks.filter(askDone).length + exam.tasks.filter(taskDone).length : 0; return h('a', { class: 'card booklink', href: '#/exam' }, h('b', {}, exam?.title || 'Skeleton Program for your exam'), h('span', { class: 'muted' }, exam ? `${n} of ${exam.asks.length + exam.tasks.length} questions and tasks done` : 'Practise on the real program with a private file')); }
function picker(again) {
  const file = h('input', { type: 'file', id: 'exam-file', class: 'sr', 'aria-label': 'Choose the exam file', onchange: async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 5e6) return toast('That file is too big.'); let x; try { x = readExam(await f.text()); } catch (err) { return toast(err.message); }
    if (!(await putExam(x))) return toast('There is not enough space on this device for it.'); toast(`Loaded: ${plural(x.asks.length, 'question')} and ${plural(x.tasks.length, 'task')}.`); again(); } });
  return [btn(exam ? 'Load a newer file' : 'Load the file', () => file.click(), exam ? '' : 'primary'), file];
}
let timer = 0, close = null;
/** Leaves an open question and keeps what was typed. */
export function leaveExam() { close?.(); close = null; }
export function examPage(main, query = new URLSearchParams()) {
  const q = exam?.asks.find(x => x.id === query.get('q')); if (q) return askPage(main, q); const again = () => examPage(main);
  if (!exam) return main.replaceChildren(h('h1', { tabIndex: -1 }, 'Skeleton Program for your exam'), h('p', { class: 'lead' }, 'AQA gives the Skeleton Program only to students and teachers, so it cannot be in this public app. If you have a practice file for it, load it here.'), h('p', {}, 'The file stays on this device. It is not sent anywhere, not even to your account. To use it on another device, load it there too.'), h('div', { class: 'row' }, picker(again)));
  const doneA = exam.asks.filter(askDone).length, doneT = exam.tasks.filter(taskDone).length, nq = nextOf(exam.asks, askDone), nt = nextTask(), groups = [...new Set(exam.asks.map(q => q.group))];
  const askRow = q => { const a = examLog.asks[q.id]; return h('li', {}, h('a', { href: `#/exam?q=${q.id}` }, h('span', { class: 'what' }, h('b', {}, q.title), h('span', { class: 'muted' }, `${plural(q.marks, 'mark')}, ${LEVELS[q.level].toLowerCase().replace('a*', 'A*')}`)), h('span', { class: `end ${a?.done ? 'done' : ''}` }, a?.done ? `${a.got}/${q.marks}` : a?.text ? 'Started' : ''))); };
  const taskRow = t => { const r = examLog.tasks[t.id]; return h('li', {}, h('a', { href: `#/exercise?id=${t.id}` }, h('span', { class: 'what' }, h('b', {}, t.title), h('span', { class: 'muted' }, `${KIND[t.kind]}, ${plural(t.marks, 'mark')}, ${LEVELS[t.level].toLowerCase().replace('a*', 'A*')}`)), h('span', { class: `end ${r?.done ? 'done' : ''}` }, r?.done ? '✓ Solved' : r?.shown ? 'Solution seen' : r?.of ? `${r.best || 0} of ${r.of} right` : r?.text || r?.cells ? 'Started' : ''))); };
  main.replaceChildren(...[h('h1', { tabIndex: -1 }, exam.title), html(exam.about, 'lead'),
    h('section', { class: 'card' }, h('div', { class: 'row between' }, h('h2', {}, 'Your progress'), h('span', {}, h('b', {}, `${doneA + doneT} of ${exam.asks.length + exam.tasks.length}`), ' done')), h('progress', { max: exam.asks.length + exam.tasks.length, value: doneA + doneT, 'aria-label': 'Questions and tasks done' }), h('div', { class: 'row' }, nq ? h('a', { class: 'btn primary', href: `#/exam?q=${nq.id}` }, `Next question: ${nq.title}`) : null, nt ? h('a', { class: `btn ${nq ? '' : 'primary'}`, href: `#/exercise?id=${nt.id}` }, `Next task: ${nt.title}`) : null)),
    exam.guide.length ? h('section', {}, h('h2', {}, 'How the program works'), exam.guide.map(g => h('details', { class: 'unit' }, h('summary', {}, h('b', {}, g.title)), html(g.text, 'guidetext')))) : null, h('section', {}, h('h2', {}, 'The program'), programBox()),
    exam.asks.length ? h('section', { class: 'exgroups' }, h('h2', {}, 'Questions about the program (like Section C)'), groups.map(g => h('div', {}, g ? h('h3', {}, g) : null, h('ul', { class: 'plain exlist' }, exam.asks.filter(q => q.group === g).map(askRow))))) : null,
    exam.tasks.length ? h('section', { class: 'exgroups' }, h('h2', {}, 'Programming tasks (like Section D)'), h('ul', { class: 'plain exlist' }, exam.tasks.map(taskRow))) : null,
    h('section', {}, h('h2', {}, 'This file'), h('p', { class: 'muted' }, 'The file and your answers to it are only on this device. They are not in your account or in the backup. Your marks count for your progress like all others.'), h('div', { class: 'row' }, picker(again), btn('Remove from this device', () => dialog('Remove the exam file?', h('p', {}, 'This deletes the file and your answers to it from this device. Marks that already count stay.'), [['Cancel'], ['Remove', async () => { await putExam(null); again(); }, 'danger']]))))].filter(Boolean));
}
function askPage(main, q) {
  const since = Date.now(), a = (examLog.asks[q.id] ||= { text: '', ticks: [] }), keep = () => { clearTimeout(timer); timer = 0; a.at = Date.now(); return saveExam(); }, later = () => { clearTimeout(timer); timer = setTimeout(keep, 800); };
  const area = h('textarea', { id: 'e-text', rows: Math.min(14, 3 + q.marks * 2), maxlength: '8000', oninput: () => { a.text = area.value; later(); } }), below = h('div', { class: 'exresult' }); area.value = a.text;
  const hidden = () => document.visibilityState === 'hidden' && timer && keep(); document.addEventListener('visibilitychange', hidden);
  close = () => { document.removeEventListener('visibilitychange', hidden); if (timer) keep(); if (!a.text && !a.done && !a.open) delete examLog.asks[q.id]; };
  const next = () => { const n = nextOf(exam.asks, askDone, q.id); return h('div', { class: 'row' }, n ? h('a', { class: 'btn primary', href: `#/exam?q=${n.id}` }, `Next: ${n.title}`) : null, h('a', { class: 'btn', href: '#/exam' }, 'All questions'), btn('Answer again', () => { Object.assign(a, { text: '', ticks: [], open: 0 }); area.value = ''; keep(); draw(); area.focus(); }, 'link')); };
  const draw = focus => {
    area.readOnly = !!a.open; if (!a.open) return below.replaceChildren(h('div', { class: 'row' }, btn('Mark my answer', () => { if (!a.text.trim()) return toast('Write your answer first. Even a short one helps you more than reading the mark scheme.'); a.open = Date.now(); keep(); draw(true); }, 'primary'), btn('I don’t know', () => { a.open = Date.now(); keep(); draw(true); }, 'link')));
    const isDone = a.done >= a.open, sum = h('b', { class: 'big' }), show = () => { sum.textContent = `${askScore(q, a.ticks)} out of ${q.marks}`; };
    const finish = btn('Save my marks', async () => { finish.disabled = true; const now = Date.now(), got = askScore(q, a.ticks); a.done = Math.max(now, a.open); a.got = got; a.times = (a.times || 0) + 1; state.attempts.push({ at: now, topic: q.topic, typeId: `code:${q.id}`, variantId: 'q', contextId: 'plain', level: q.level, marks: q.marks, score: got, hints: 0, sec: Math.round(Math.min(1200, (now - since) / 1000)), mode: 'code' }); await keep(); await save(); draw(true); }, 'primary');
    below.replaceChildren(h('section', { class: 'card worked', tabIndex: -1 }, h('h2', {}, 'Mark scheme'), h('p', {}, `Tick each point that is in your answer.${q.scheme.length > q.marks ? ` You can get ${plural(q.marks, 'mark')} at most.` : ''} Be strict: the examiner only sees what you wrote.`), h('ul', { class: 'plain ticks' }, q.scheme.map((m, i) => h('li', {}, h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!a.ticks[i], disabled: isDone, onchange: e => { a.ticks[i] = e.target.checked; for (let k = 0; k < q.scheme.length; k++) a.ticks[k] = !!a.ticks[k]; show(); later(); } }), html(m))))), sum, q.model ? h('details', { class: 'unit', open: true }, h('summary', {}, h('b', {}, 'An example of a full answer')), html(q.model, 'guidetext')) : null, isDone ? next() : h('div', { class: 'row' }, finish)));
    show(); if (focus) below.firstElementChild.focus({ preventScroll: false });
  };
  main.replaceChildren(h('p', {}, h('a', { href: '#/exam' }, `← ${exam.title}`)), h('h1', { tabIndex: -1 }, q.title), h('div', { class: 'tags' }, h('span', { class: 'tag' }, plural(q.marks, 'mark')), h('span', {}, `${TOPICS[q.topic].ref} ${TOPICS[q.topic].name}`)), html(q.ask, 'stem'), q.code ? h('pre', { class: 'code', tabIndex: 0 }, q.code.trimEnd()) : '', programBox(), h('div', { class: 'field' }, h('label', { for: 'e-text' }, 'Your answer'), area), below); draw();
}
