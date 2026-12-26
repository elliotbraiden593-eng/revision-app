// "Pick the method" inside Practice, and its results inside Progress. These scores never count as exam marks.
import { h, T, btn, plural, render } from './dom.js';
import { state, save, askToKeep } from './store.js';
import { SUBJECTS, TOPICS, UNITS, rebuild } from '../core/registry.js';
import { ROUND, pose, isRight, methodName, makeRound, howMany, methodTopics, methodStats } from '../core/methods.js';
import { report } from './question.js';
import { fromMethod } from './session.js';
const WITH = ['maths', 'further'];
let F = { subject: '', topic: '' };
const name = (id, tag = 'span') => T(methodName(id), tag);
const inTopicOrder = keys => { const all = UNITS.flatMap(u => u.t.map(([r]) => `${u.p}:${r}`)); return keys.sort((a, b) => all.indexOf(a) - all.indexOf(b)); };
/** Which methods were chosen in place of the right one, most often first. */
const mixList = list => h('ul', { class: 'plain mixups' }, list.map(m => h('li', {}, h('span', { class: 'pairing' }, h('span', { class: 'muted' }, 'Right method'), name(m.right, 'b'), h('span', { class: 'muted' }, 'You chose'), name(m.picked)), h('span', { class: 'num' }, plural(m.n, 'time')))));
/** For the Progress page. */
export function methodSection(subject) {
  if (subject === 'cs') return ''; const s = methodStats(state.methods.log, subject);
  return h('section', { class: 'card methodstats' }, h('h2', {}, 'Pick the method'), s.tries ? h('p', {}, h('b', {}, `${s.ok} of ${s.tries} right (${Math.round(s.ok / s.tries * 100)}%).`), ' This is separate from your exam-question marks.') : h('p', { class: 'muted' }, 'No methods picked yet.'),
    s.mixups.length ? [h('h3', {}, 'Methods you mix up most'), mixList(s.mixups.slice(0, 5))] : null, h('a', { class: 'btn small', href: '#/method' }, 'Pick the method'));
}
const go = main => { methodPage(main); window.scrollTo(0, 0); main.querySelector('h1')?.focus({ preventScroll: true }); };
const newRound = async (main, f) => { askToKeep(); const items = makeRound(state, f); if (!items.length) return; state.methods.round = { f, items, picked: items.map(() => null), i: 0 }; await save(); go(main); };
export function methodPage(main) { const r = state.methods.round; if (!r) return setup(main); const q = r.i < r.items.length ? safe(r.items[r.i]) : null; return r.i >= r.items.length ? summary(main, r) : q ? question(main, r, q) : skip(main, r); }
const safe = it => { let q = null; try { q = rebuild(it); } catch { /* the question changed in an update */ } const p = pose(q); return p ? { q, p } : null; };
/** A question that an update has changed is left out of the round. */
function skip(main, r) { r.items.splice(r.i, 1); r.picked.splice(r.i, 1); if (!r.items.length) state.methods.round = null; save(); methodPage(main); }

function setup(main) {
  const topics = inTopicOrder(methodTopics(state, F.subject)); if (F.topic && !topics.includes(F.topic)) F.topic = '';
  const n = howMany(state, F), set = (k, v, id) => { F = { ...F, [k]: v }; setup(main); main.querySelector(`#${id}`)?.focus(); }, s = methodStats(state.methods.log, F.subject);
  main.replaceChildren(h('p', {}, h('a', { href: '#/practice' }, 'Practice')), h('h1', { tabIndex: -1 }, 'Pick the method'), h('p', { class: 'lead' }, 'You see a question and choose how to start. There is no full answer to write.'),
    h('form', { class: 'filters', onsubmit: e => e.preventDefault() },
      h('div', { class: 'field' }, h('label', { for: 'm-subject' }, 'Subject'), h('select', { id: 'm-subject', onchange: e => set('subject', e.target.value, 'm-subject') }, [['', 'Maths and Further Maths'], ...WITH.map(k => [k, SUBJECTS[k].name])].map(([v, l]) => h('option', { value: v, selected: v === F.subject }, l)))),
      h('div', { class: 'field' }, h('label', { for: 'm-topic' }, 'Topic'), h('select', { id: 'm-topic', onchange: e => set('topic', e.target.value, 'm-topic') }, h('option', { value: '' }, 'Mixed topics'), topics.map(k => h('option', { value: k, selected: k === F.topic }, `${TOPICS[k].ref} ${TOPICS[k].name}`))))),
    h('p', { 'aria-live': 'polite' }, n ? `${plural(n, 'different question')} here. ${n < ROUND ? `This round has ${n}.` : `Each round has ${ROUND}.`}` : 'Nothing here. Turn on some Maths or Further Maths topics in Topics.'),
    F.topic ? h('p', { class: 'muted' }, 'Mixed topics are harder, because the topic name does not help you.') : '',
    h('div', { class: 'row' }, btn('Start a round', () => newRound(main, { ...F }), 'primary', { disabled: !n })),
    s.tries ? h('section', { class: 'card' }, h('h2', {}, 'So far'), h('p', {}, `${s.ok} of ${s.tries} right (${Math.round(s.ok / s.tries * 100)}%).`), s.mixups.length ? [h('h3', {}, 'Methods you mix up most'), mixList(s.mixups.slice(0, 5))] : null) : '');
}
function question(main, r, { q, p }) {
  const picked = r.picked[r.i], done = picked != null, ok = done && isRight(p, picked), last = r.i === r.items.length - 1;
  const choose = async id => { if (r.picked[r.i] != null) return; r.picked[r.i] = id; state.methods.log.push({ at: Date.now(), key: `${q.typeId}|${q.variantId}`, topic: q.topic, right: p.right, picked: id, ok: isRight(p, id) }); save(); question(main, r, { q, p }); main.querySelector('.verdict').focus({ preventScroll: true }); main.querySelector('.paper > .row').scrollIntoView({ block: 'nearest' }); };
  const mark = id => (id === p.right ? 'Right' : p.also.includes(id) ? 'Also right' : id === picked ? 'Your choice' : '');
  const next = async () => { r.i++; await save(); go(main); };
  main.replaceChildren(h('div', { class: 'sesshead' }, h('h1', { tabIndex: -1 }, 'Pick the method'), h('span', { class: 'muted' }, `Question ${r.i + 1} of ${r.items.length}`)), h('progress', { max: r.items.length, value: r.i, 'aria-label': 'Progress through this round' }),
    h('article', { class: 'paper' }, h('div', { class: 'qbody' }, p.stem ? T(p.stem, 'div', 'stem') : null, p.diagram ? T(p.diagram, 'div', 'figure') : null, p.ask ? T(p.ask, 'div', 'prompt') : null),
      h('h2', { class: 'howto', id: 'howto' }, 'How would you start?'),
      h('div', { class: 'choices', role: 'group', 'aria-labelledby': 'howto' }, p.choices.map(id => { const m = done ? mark(id) : ''; return h('button', { type: 'button', class: `choice method ${m === 'Right' || m === 'Also right' ? 'yes' : m ? 'no' : ''}`, disabled: done, onclick: () => choose(id), 'data-id': id }, name(id), m ? h('b', { class: 'mark' }, m) : null); })),
      done ? [h('div', { class: `verdict ${ok ? 'good' : 'bad'}`, tabIndex: -1, role: 'status' }, h('b', {}, ok ? 'Right' : 'Not this one')), h('div', { class: 'why', html: render(p.why) }),
        h('p', { class: 'muted' }, `${SUBJECTS[q.subject].name}, ${TOPICS[q.topic].ref} ${TOPICS[q.topic].name}`),
        h('div', { class: 'row between' }, btn('Do the full question', () => fromMethod(q)), btn(last ? 'See how you did' : 'Next', next, 'primary'))] : null),
    h('div', { class: 'row foot' }, done ? btn('Report this question', () => report(q), 'link') : null, btn('End round', async () => { state.methods.round = null; await save(); go(main); }, 'link')));
}
function summary(main, r) {
  const rows = r.items.map((it, i) => ({ x: safe(it), picked: r.picked[i] })).filter(y => y.x && y.picked != null), good = rows.filter(y => isRight(y.x.p, y.picked)).length;
  main.replaceChildren(h('h1', { tabIndex: -1 }, 'Pick the method'), h('p', { class: 'big' }, `${good} of ${rows.length} right`), h('p', { class: 'muted' }, 'These scores are separate from your exam-question marks.'),
    h('ul', { class: 'plain roundlist' }, rows.map(({ x, picked }) => { const ok = isRight(x.p, picked); return h('li', {}, h('div', { class: 'what' }, h('span', { class: `verdict ${ok ? 'good' : 'bad'}` }, h('b', {}, ok ? 'Right' : 'Not right')), h('span', { class: 'muted' }, TOPICS[x.q.topic].name), name(x.p.right, 'b'), ok ? null : h('span', {}, h('span', { class: 'muted' }, 'You chose: '), name(picked))), btn('Do the full question', () => fromMethod(x.q), 'small')); })),
    h('div', { class: 'row' }, btn('New round', () => newRound(main, r.f || {}), 'primary'), btn('Change topics', async () => { F = { subject: r.f?.subject || '', topic: r.f?.topic || '' }; state.methods.round = null; await save(); go(main); }), h('a', { class: 'btn', href: '#/progress' }, 'See progress')));
}
