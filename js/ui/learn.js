// "Learn it": a short page for each topic that starts switched off. Key idea, one worked example, three questions.
import { h, T, btn, plural, toast } from './dom.js';
import { state, save } from './store.js';
import { SUBJECTS, TOPICS, UNITS } from '../core/registry.js';
import { LEARN, canLearn, lesson, example, another, easy, stepsFor, doneOn } from '../core/learn.js';
import { randomSeed } from '../core/rng.js';
import { CARDS, cardPool } from '../core/cards.js';
import { tags, paperPart, solutionBlock } from './question.js';
import { start } from './session.js';
import { plannedLearn } from '../core/planner.js';
const url = k => `#/lesson?topic=${encodeURIComponent(k)}`, off = k => state.notTaught.includes(k), full = k => `${TOPICS[k].ref} ${TOPICS[k].name}`;
/** A small link to the page of a topic, or null if it has none. */
export const learnLink = topic => (canLearn(topic) ? h('a', { class: 'btn small', href: url(topic), 'aria-label': `Learn it: ${TOPICS[topic].name}` }, 'Learn it') : null);
export function learnCard() { const n = LEARN.filter(off).length; return n ? h('a', { class: 'card booklink', href: '#/learn' }, h('b', {}, 'Learn a new topic'), h('span', { class: 'muted' }, `The key idea, an example and three questions for ${plural(n, 'topic')} that you have not turned on yet`)) : ''; }

let S = '';
const open = new Set();
const status = k => { const d = doneOn(state, k); return [off(k) ? '' : 'In your practice', d.n ? `${plural(d.n, 'question')} answered, ${Math.round(d.share * 100)}% of the marks` : off(k) ? 'Not started' : ''].filter(Boolean).join('. '); };
export function learnPage(main) {
  const subjects = Object.keys(SUBJECTS).filter(k => LEARN.some(t => TOPICS[t].subject === k)); if (!S) S = subjects[0];
  main.replaceChildren(h('p', {}, h('a', { href: '#/topics' }, 'Topics')), h('h1', { tabIndex: -1 }, 'Learn a new topic'), h('p', { class: 'lead' }, 'Each page has the key idea, one full example and three questions to start with. You can use it before your lessons, or to catch up.'),
    h('div', { class: 'seg', role: 'group', 'aria-label': 'Subject' }, subjects.map(k => btn(SUBJECTS[k].name, () => { S = k; learnPage(main); main.querySelector('[aria-pressed=true]').focus(); }, 'small', { 'aria-pressed': String(S === k) }))),
    h('section', {}, UNITS.filter(u => u.s === S).map(u => { const ks = u.t.map(([r]) => `${u.p}:${r}`).filter(canLearn); return ks.length ? h('details', { class: 'unit', open: open.has(u.unit), ontoggle: e => open[e.target.open ? 'add' : 'delete'](u.unit) }, h('summary', {}, h('b', {}, u.unit), h('span', { class: 'muted' }, plural(ks.length, 'topic'))), h('ul', { class: 'plain mistakes' }, ks.map(k => h('li', {}, h('a', { href: url(k) }, h('span', { class: 'what' }, h('b', {}, full(k)), h('span', { class: 'muted' }, status(k)))))))) : null; })));
}

const body = b => (b.kind === 'p' ? T(b.text, 'p') : b.kind === 'formula' ? T(b.text, 'p', 'bigformula') : b.kind === 'code' ? T(b.text, 'div') : h(b.kind, b.from > 1 ? { start: b.from } : {}, b.items.map(x => T(x, 'li'))));
const shown = (l, q, steps = stepsFor(l, q)) => h('article', { class: 'paper done' }, tags(q), T(q.stem, 'div', 'stem'), q.diagram ? T(q.diagram, 'div', 'figure') : null, q.parts.map((p, i) => paperPart(q, i, p.answer.kind === 'choice' ? h('ol', { class: 'opts', type: 'A' }, p.answer.options.map(o => T(o, 'li'))) : null)), steps.length ? h('section', { class: 'solution lesson' }, h('h2', {}, 'Step by step'), h('ol', {}, steps.map(x => T(x, 'li')))) : null, solutionBlock(q));
export async function lessonPage(main, query) {
  const k = query.get('topic'), here = location.hash, l = await lesson(k).catch(() => null); if (location.hash !== here) return;
  const back = h('p', {}, h('a', { href: '#/learn' }, 'Learn a new topic')); if (!l) return void main.replaceChildren(back, h('h1', { tabIndex: -1 }, 'Page not found'), h('p', {}, canLearn(k) ? 'This page could not be loaded. Go back and try again.' : 'There is no page for this topic.'));
  const t = TOPICS[k], i = LEARN.indexOf(k), next = [LEARN[i - 1], LEARN[i + 1]].map(x => (x && TOPICS[x].subject === t.subject ? x : null)), pool = cardPool({ ...state, notTaught: [] }, { topic: k }).filter(c => CARDS.includes(c));
  let eg = example(l); const box = h('div', {}, shown(l, eg)), done = doneOn(state, k);
  const go = btn('Start the three questions', async () => { go.disabled = true; const plan = plannedLearn(state.planner, k); await start(`Learn: ${t.name}`, easy(l, eg, randomSeed()), { session: { learn: k, ...(plan ? { plan: plan.id } : {}) } }); }, 'primary');
  const turn = h('div', { class: 'row' }), put = async on => { state.notTaught = state.notTaught.filter(x => x !== k); if (!on) state.notTaught.push(k); state.planner.made = ''; await save(); draw(); toast(on ? 'This topic is now in your practice, your plan and your mocks.' : 'This topic is switched off again.'); };
  const said = h('p', { 'aria-live': 'polite' }), draw = () => { said.textContent = off(k) ? 'This topic is switched off, so it does not come up in practice, your plan or mocks. Turn it on when you feel ready.' : 'This topic is turned on. It comes up in practice, your plan and mocks.'; turn.replaceChildren(...(off(k) ? [btn('Turn this topic on', () => put(true))] : [h('a', { class: 'btn', href: `#/practice?topic=${encodeURIComponent(k)}` }, 'Practise this topic'), btn('Turn it off again', () => put(false), 'link')])); }; draw();
  main.replaceChildren(back, h('h1', { tabIndex: -1 }, t.name), h('p', { class: 'muted' }, `${SUBJECTS[t.subject].name}, ${t.unit}, ${t.ref}`),
    h('section', { class: 'card lesson' }, h('h2', {}, 'The key idea'), l.body.map(body), l.avoid ? h('div', { class: 'mistake' }, h('h3', {}, 'Watch out'), T(l.avoid, 'p')) : null),
    h('section', {}, h('div', { class: 'row between' }, h('h2', {}, 'A full example'), btn('Show another example', () => { const q = another(l, eg); if (q) { eg = q; box.replaceChildren(shown(l, q)); } else toast('This topic has only one example.'); }, 'small')), box),
    h('section', { class: 'card' }, h('h2', {}, 'Your turn'), h('p', {}, 'Three questions, starting with one like the example. You get hints and full solutions.'), done.n ? h('p', { class: 'muted' }, `So far: ${plural(done.n, 'question')} on this topic, ${Math.round(done.share * 100)}% of the marks.`) : null, go),
    pool.length ? h('section', { class: 'card' }, h('h2', {}, 'Facts to remember'), h('dl', { class: 'factlist' }, pool.flatMap(c => [T(c.front, 'dt'), T(c.back, 'dd')])), h('p', { class: 'muted' }, 'These are also in your flashcards when the topic is turned on.')) : '',
    h('section', { class: 'card' }, h('h2', {}, 'Ready to practise?'), said, turn), h('p', { class: 'muted' }, 'The explanation on this page was written for this app and has not been checked by a teacher. If it does not match your textbook or your lessons, trust those.'),
    h('nav', { class: 'row between', 'aria-label': 'More topics' }, next[0] ? h('a', { href: url(next[0]) }, `Before: ${TOPICS[next[0]].name}`) : h('span'), next[1] ? h('a', { href: url(next[1]) }, `Next: ${TOPICS[next[1]].name}`) : null));
}
