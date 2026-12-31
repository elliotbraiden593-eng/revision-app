// Flashcards inside Practice: rounds, the owner's own cards and the check of definitions. The results never count as marks or mistakes.
import katex from '../../vendor/katex/katex.js';
import { h, T, btn, plural, dialog, toast } from './dom.js';
import { state, save, askToKeep, dropCardInk } from './store.js';
import { SUBJECTS, TOPICS, UNITS } from '../core/registry.js';
import { cardsDone } from '../core/planner.js';
import { CARDS, SIZES, LIMIT, LEARNED, findCard, isOpen, cardPool, cardStats, dueCards, newRound, answerCard, tidyRound, makeOwn, pieces } from '../core/cards.js';
import { ink } from './ink.js';
import { report } from './question.js';
let F = { subject: '', topic: '', kind: '' }, size = SIZES[0], inkEl = null, wide = null, draft = null, unit = '';
const KINDS = [['', 'All cards'], ['learn', 'Learn this'], ['book', 'In the booklet'], ['own', 'My cards']];
/** Stops the pen area when the page changes. A finished round is put away, so that the next visit starts fresh. */
export function leaveCards() { inkEl?.stop(); inkEl = null; const r = state.cards.round; if (r && !r.queue.length) { state.cards.round = null; save(); } }
const go = main => { cardsPage(main); window.scrollTo(0, 0); main.querySelector('h1')?.focus({ preventScroll: true }); };
const back = () => h('p', {}, h('a', { href: '#/practice' }, 'Practice'), ' / ', h('a', { href: '#/cards' }, 'Flashcards'));
/** Text that the owner typed. It is never read as HTML. Maths that cannot be read is shown as it was typed. */
export function ownText(text, cls) {
  return h('div', { class: `own ${cls || ''}` }, pieces(text).map(p => { if (!p.maths) return p.text; try { return h('span', { html: katex.renderToString(p.text, { throwOnError: true, strict: 'ignore', maxSize: 20, maxExpand: 200 }) }); } catch { return h('code', { class: 'badmaths' }, `$${p.text}$`); } }));
}
/** One side of a card. */
export const side = (c, k, cls) => (c.own ? ownText(c[k], cls) : T(c[k], 'div', cls));
const where = c => `${SUBJECTS[c.subject].name}${c.topic ? `, ${TOPICS[c.topic].ref} ${TOPICS[c.topic].name}` : ''}`;
const labels = c => h('div', { class: 'tags' }, h('span', { class: 'tag' }, c.own ? 'My card' : c.page ? `In the booklet, page ${c.page}` : 'Learn this'), h('span', {}, where(c)), isOpen(state, c) ? h('span', { class: 'warn' }, 'Unreviewed') : null);
const reportCard = (c, after) => report({ typeId: 'card', variantId: c.id, contextId: 'plain', seed: 0, title: `Flashcard: ${c.front.replace(/<[^>]*>|\$/g, '')}` }, after);
const active = () => { const r = state.cards.round; return r && r.queue.length ? r : null; };

/** One line for the Today and Practice pages. */
export function cardLine(none = 'No flashcards due today') { const r = active(), due = dueCards(state).length; return r ? `Carry on with your round, ${plural(r.queue.length, 'card')} to go` : due ? `${plural(due, 'flashcard')} due today` : none; }
/** For the Progress page. */
export function cardSection(subject) {
  const n = cardStats(state, { subject }), seen = n.all - n.fresh;
  return h('section', { class: 'card cardstats' }, h('h2', {}, 'Flashcards'), seen ? h('p', {}, h('b', {}, `${n.learned} learned, ${n.due + n.waiting} coming back, ${n.fresh} not seen yet.`), ' A card is learned after 5 “Got it” answers in a row, each on a new day.') : h('p', { class: 'muted' }, 'No flashcards answered yet.'), n.due ? h('p', {}, `${plural(n.due, 'flashcard')} due today.`) : null, h('a', { class: 'btn small', href: '#/cards' }, 'Flashcards'));
}

// Rounds ----------
const start = async (main, f, n) => { const r = newRound(state, f, n); if (!r) return; askToKeep(); state.cards.round = r; dropCardInk(); await save(); go(main); };
export function cardsPage(main) { inkEl?.stop(); inkEl = null; const r = tidyRound(state); if (!r) setup(main); else if (!r.queue.length) summary(main, r); else card(main, r); }
export const topicOptions = (keys, val) => UNITS.map(u => { const ks = u.t.map(([x]) => `${u.p}:${x}`).filter(k => keys.has(k)); return ks.length ? h('optgroup', { label: u.unit }, ks.map(k => h('option', { value: k, selected: k === val }, `${TOPICS[k].ref} ${TOPICS[k].name}`))) : null; }).filter(Boolean);
const field = (id, label, control) => h('div', { class: 'field' }, h('label', { for: id }, label), control);
const select = (id, label, opts, val, on) => field(id, label, h('select', { id, onchange: e => on(e.target.value) }, opts.map(([v, l]) => h('option', { value: String(v), selected: String(v) === String(val) }, l))));
function setup(main) {
  const topics = new Set(cardPool(state, { subject: F.subject, kind: F.kind }).map(c => c.topic)); if (F.topic && !topics.has(F.topic)) F.topic = '';
  const n = cardStats(state, F), set = (k, v, id) => { F = { ...F, [k]: v }; setup(main); main.querySelector(`#${id}`)?.focus(); }, open = CARDS.filter(c => isOpen(state, c)).length, take = Math.min(size, n.all);
  main.replaceChildren(h('p', {}, h('a', { href: '#/practice' }, 'Practice')), h('h1', { tabIndex: -1 }, 'Flashcards'), h('p', { class: 'lead' }, 'Answer in your head or with the pen, flip the card, then choose “Got it” or “Not yet”.'),
    h('form', { class: 'filters', onsubmit: e => e.preventDefault() },
      select('c-subject', 'Subject', [['', 'All subjects'], ...Object.entries(SUBJECTS).map(([k, s]) => [k, s.name])], F.subject, v => set('subject', v, 'c-subject')),
      field('c-topic', 'Topic', h('select', { id: 'c-topic', onchange: e => set('topic', e.target.value, 'c-topic') }, h('option', { value: '' }, 'All topics'), topicOptions(topics, F.topic))),
      select('c-kind', 'Cards', KINDS, F.kind, v => set('kind', v, 'c-kind')), select('c-size', 'Cards in a round', SIZES.map(x => [x, x]), size, v => { size = +v; setup(main); main.querySelector('#c-size').focus(); })),
    h('p', { 'aria-live': 'polite' }, n.all ? `${plural(n.all, 'card')} here: ${n.due} due today, ${n.fresh} new, ${n.waiting} coming back later, ${n.learned} learned.` : F.kind === 'own' ? 'You have no cards of your own here yet.' : 'No cards here. Try other filters, or turn on more topics in Topics.'),
    h('div', { class: 'row' }, btn(n.all ? `Start ${plural(take, 'card')}` : 'Start', () => start(main, { ...F }, size), 'primary', { disabled: !n.all })),
    h('section', { class: 'cardlinks' }, h('a', { class: 'card booklink', href: '#/mycards' }, h('b', {}, 'My cards'), h('span', { class: 'muted' }, state.cards.own.length ? `${plural(state.cards.own.length, 'card')} of your own. Add, edit or delete.` : 'Make your own cards, with maths')),
      h('a', { class: 'card booklink', href: '#/checkcards' }, h('b', {}, 'Check definitions'), h('span', { class: 'muted' }, open ? `${plural(open, 'card')} marked “Unreviewed” until you approve them` : 'All definitions are approved'))));
}
function card(main, r) {
  const c = findCard(state, r.queue[0]), first = !(c.id in r.first), done = r.ids.length - r.queue.length; wide ??= matchMedia('(min-width: 600px)').matches;
  const answer = h('div', { class: 'back', tabIndex: -1, 'aria-label': 'Answer' }), acts = h('div', { class: 'flipacts' }), foot = h('div', { class: 'row foot' }); inkEl = ink(`cards:${c.id}`, 300);
  const reply = async got => { inkEl?.stop(); inkEl = null; dropCardInk(); answerCard(state, got); if (!state.cards.round.queue.length) cardsDone(state.planner); await save(); go(main); };
  const again = () => { if (active()?.queue[0] === c.id && findCard(state, c.id) && tidyRound(state)?.queue[0] === c.id) show(); else { dropCardInk(); save(); go(main); } };
  const show = () => {
    const up = r.flip; answer.hidden = !up; answer.replaceChildren(...(up ? [side(c, 'back', 'cardtext')] : [])); head.replaceWith(head = labels(c));
    acts.replaceChildren(...(up ? [btn('Not yet', () => reply(false)), btn('Got it', () => reply(true), 'primary')] : [btn('Flip', () => { r.flip = true; save(); show(); answer.focus({ preventScroll: true }); acts.scrollIntoView({ block: 'nearest' }); }, 'primary')]));
    foot.replaceChildren(...[up && isOpen(state, c) ? btn('Approve this card', async () => { state.approved[`card:${c.id}`] = Date.now(); await save(); show(); toast('Approved.'); }, 'link') : null, up ? (c.own ? h('a', { class: 'btn link', href: `#/mycards?edit=${c.id}` }, 'Edit this card') : btn('Report this card', () => reportCard(c, again), 'link')) : null, btn('End round', async () => { inkEl?.stop(); inkEl = null; dropCardInk(); state.cards.round = null; await save(); go(main); }, 'link')].filter(Boolean));
  };
  let head = labels(c);
  main.replaceChildren(h('div', { class: 'sesshead' }, h('h1', { tabIndex: -1 }, 'Flashcards'), h('span', { class: 'muted' }, first ? `${done} of ${r.ids.length} done` : `${done} of ${r.ids.length} done. You have seen this one in this round.`)), h('progress', { max: r.ids.length, value: done, 'aria-label': 'Progress through this round' }),
    h('article', { class: 'paper flash' }, head, side(c, 'front', 'front cardtext'), answer, acts, h('details', { class: 'working', open: wide, ontoggle: e => (wide = e.target.open) }, h('summary', {}, 'Working space'), inkEl)), foot); show();
}
function summary(main, r) {
  const all = r.ids.map(id => findCard(state, id)), good = all.filter(c => r.first[c.id]), bad = all.filter(c => !r.first[c.id]), due = dueCards(state, r.f).length;
  const list = l => h('ul', { class: 'plain roundlist' }, l.map(c => h('li', {}, h('div', { class: 'what' }, side(c, 'front', 'cardtext'), h('span', { class: 'muted' }, when(c))))));
  main.replaceChildren(h('h1', { tabIndex: -1 }, 'Flashcards'), h('p', { class: 'big' }, `${good.length} of ${all.length} right first time`), h('p', { class: 'muted' }, 'Flashcards are separate from your marks and your Mistake book.'),
    bad.length ? h('section', {}, h('h2', {}, 'Not yet'), list(bad)) : '', good.length ? h('section', {}, h('h2', {}, 'Got it'), list(good)) : '', due ? h('p', {}, `${plural(due, 'more flashcard')} due today.`) : '',
    h('div', { class: 'row' }, btn('New round', () => start(main, r.f, r.size), 'primary'), btn('Change cards', async () => { F = { subject: '', topic: '', kind: '', ...r.f }; state.cards.round = null; await save(); go(main); })));
}
function when(c) { const s = state.cards.seen[c.id]; if (!s) return ''; if (s.stage >= LEARNED) return 'Learned'; const d = Math.round((s.due - new Date().setHours(0, 0, 0, 0)) / 864e5); return d <= 0 ? 'Due today' : d === 1 ? 'Comes back tomorrow' : `Comes back in ${d} days`; }

// My cards ----------
export function myCards(main, query) {
  const id = query?.get('edit'); if (id) { const c = state.cards.own.find(x => x.id === id); if (c || id === 'new') return edit(main, c); }
  const list = [...state.cards.own].reverse();
  main.replaceChildren(back(), h('h1', { tabIndex: -1 }, 'My cards'), h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/mycards?edit=new' }, 'Add a card')),
    list.length ? h('ul', { class: 'plain mycards' }, list.map(c => h('li', { class: 'card' }, ownText(c.front, 'front cardtext'), ownText(c.back, 'cardtext'), h('p', { class: 'muted' }, `${where(c)}${state.notTaught.includes(c.topic) ? '. This topic is switched off, so the card is not used.' : ''}`),
      h('div', { class: 'row' }, h('a', { class: 'btn small', href: `#/mycards?edit=${c.id}` }, 'Edit'), btn('Delete', () => dialog('Delete this card?', ownText(c.front), [['Cancel'], ['Delete', async () => { state.cards.own = state.cards.own.filter(x => x.id !== c.id); delete state.cards.seen[c.id]; await save(); myCards(main); toast('Card deleted.'); }, 'danger']]), 'small'))))) : h('p', {}, 'You have no cards of your own yet. They are used in rounds together with the other cards.'));
}
// What each maths button types. The cursor goes to the first empty { }.
const KEYS = [['a/b', '\\frac{}{}', 'Fraction'], ['x²', '^{2}', 'Squared', 'x'], ['xⁿ', '^{}', 'Power', 'x'], ['x₁', '_{}', 'Small number below', 'x'], ['√', '\\sqrt{}', 'Square root'], ['×', '\\times ', 'Times'], ['±', '\\pm ', 'Plus or minus'], ['≤', '\\le ', 'Less than or equal to'], ['≥', '\\ge ', 'Greater than or equal to'], ['≠', '\\ne ', 'Not equal to'], ['π', '\\pi ', 'Pi'], ['θ', '\\theta ', 'Theta'], ['sin', '\\sin ', 'Sine'], ['cos', '\\cos ', 'Cosine'], ['ln', '\\ln ', 'Natural logarithm'], ['∫', '\\int_{}^{} ', 'Integral'], ['Σ', '\\sum_{}^{} ', 'Sum'], ['v', '\\mathbf{}', 'Bold vector']];
function type(box, tpl, base = '') {
  const a = box.selectionStart ?? box.value.length, b = box.selectionEnd ?? a, line = box.value.slice(0, a).split('\n').pop(), inside = (line.replace(/\\\$/g, '').match(/\$/g) || []).length % 2 === 1, text = inside ? tpl : `$${base}${tpl.trim()}$`, gap = text.indexOf('{}');
  box.setRangeText(text, a, b, 'end'); const at = a + (gap >= 0 ? gap + 1 : inside ? text.length : text.length - 1); box.focus(); box.setSelectionRange(at, at); box.dispatchEvent(new Event('input'));
}
function edit(main, c) {
  const id = c?.id || 'new'; if (draft?.id !== id) draft = { id, subject: c?.subject || F.subject || 'maths', topic: c ? c.topic : '', front: c?.front || '', back: c?.back || '' };
  const d = draft, on = new Set(Object.keys(TOPICS)), topics = () => { const ks = new Set([...on].filter(k => TOPICS[k].subject === d.subject)); if (d.topic && !ks.has(d.topic)) d.topic = ''; sel.replaceChildren(h('option', { value: '' }, 'No topic'), ...topicOptions(ks, d.topic)); }, sel = h('select', { id: 'e-topic', onchange: e => (d.topic = e.target.value) });
  let last; const area = (k, label) => { const see = h('div', { class: 'seen', 'aria-live': 'polite' }), upd = () => { see.replaceChildren(d[k].trim() ? ownText(d[k], 'cardtext') : h('span', { class: 'muted' }, 'You see the card here while you type.')); ready(); }, box = h('textarea', { id: `e-${k}`, rows: 3, maxLength: LIMIT, onfocus: () => (last = box), oninput: () => { d[k] = box.value; upd(); } }); box.value = d[k]; setTimeout(upd); return { box, el: h('div', { class: 'field' }, h('label', { for: `e-${k}` }, label), box, see) }; };
  const ok = btn('Save card', async () => { const m = makeOwn(d, c?.id), i = state.cards.own.findIndex(x => x.id === m.id); if (i < 0) state.cards.own.push(m); else state.cards.own[i] = m; draft = null; askToKeep(); await save(); toast('Card saved.'); location.hash = active() && i >= 0 ? '#/cards' : '#/mycards'; }, 'primary'), ready = () => (ok.disabled = !d.front.trim() || !d.back.trim());
  const front = area('front', 'Front'), rear = area('back', 'Back'); last = front.box; topics();
  main.replaceChildren(back(), h('h1', { tabIndex: -1 }, c ? 'Edit card' : 'Add a card'), h('form', { class: 'editcard', onsubmit: e => e.preventDefault() },
    h('div', { class: 'filters' }, select('e-subject', 'Subject', Object.entries(SUBJECTS).map(([k, s]) => [k, s.name]), d.subject, v => { d.subject = v; topics(); }), field('e-topic', 'Topic (optional)', sel)),
    h('div', { class: 'field' }, h('span', { class: 'muted', id: 'keys' }, 'Maths goes between two $ signs. These buttons type it for you.'), h('div', { class: 'keys', role: 'group', 'aria-labelledby': 'keys' }, KEYS.map(([l, t, name, base]) => h('button', { type: 'button', class: 'btn key', 'aria-label': name, title: name, onpointerdown: e => e.preventDefault(), onclick: () => type(last, t, base) }, l)))),
    front.el, rear.el, h('div', { class: 'row' }, ok, btn('Cancel', () => { draft = null; location.hash = '#/mycards'; }))));
}

// Definitions to approve ----------
export function checkCards(main) {
  const hidden = new Set(state.reports.filter(r => !r.resolved && r.typeId === 'card').map(r => r.variantId)), off = c => state.notTaught.includes(c.topic), all = CARDS.filter(c => isOpen(state, c) && !hidden.has(c.id)), units = UNITS.filter(u => all.some(c => TOPICS[c.topic].unit === u.unit)); if (unit && !units.some(u => u.unit === unit)) unit = '';
  const todo = all.filter(c => !unit || TOPICS[c.topic].unit === unit).sort((a, b) => off(a) - off(b)), shown = todo.slice(0, 10);
  const approve = async list => { for (const c of list) state.approved[`card:${c.id}`] = Date.now(); await save(); checkCards(main); if (list.length > 1) window.scrollTo(0, 0); toast(`${plural(list.length, 'card')} approved.`); };
  main.replaceChildren(back(), h('h1', { tabIndex: -1 }, 'Check definitions'), h('p', { class: 'lead' }, `${plural(all.length, 'card')} left. No calculation can check these, so read each one, then approve it or report a problem. Topics that you have switched on come first.`),
    h('div', { class: 'field' }, h('label', { for: 'c-unit' }, 'Show'), h('select', { id: 'c-unit', onchange: e => { unit = e.target.value; checkCards(main); } }, h('option', { value: '' }, 'All units'), units.map(u => h('option', { value: u.unit, selected: u.unit === unit }, u.unit)))),
    shown.length ? h('ul', { class: 'plain mycards' }, shown.map(c => h('li', { class: 'card' }, labels(c), side(c, 'front', 'front cardtext'), side(c, 'back', 'cardtext'), h('div', { class: 'row' }, btn('Approve', () => approve([c]), 'small'), btn('Report a problem', () => reportCard(c, () => checkCards(main)), 'small'))))) : h('p', {}, 'Nothing left to check.'),
    shown.length > 1 ? h('div', { class: 'row' }, btn(`I have read these ${shown.length}. Approve them`, () => approve(shown), 'primary')) : '', todo.length > shown.length ? h('p', { class: 'muted' }, `${todo.length - shown.length} more after these.`) : '');
}
