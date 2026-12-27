// "Save for later": the button on every question, the "Saved questions" page inside Practice, and the question that is asked after an answer.
import { h, btn, plural, dialog, toast } from './dom.js';
import { state, session, save, keepSaved, getSaved, dropSaved } from './store.js';
import { SUBJECTS, TOPICS } from '../core/registry.js';
import { questionOf, freeze, NOTE } from '../core/mistakes.js';
import { savedEntry, findSaved, pickSaved, typedIn, workOf } from '../core/saved.js';
import { fromSaved, heldBy } from './session.js';
const ICON = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 2.5h10v15l-5-3.6-5 3.6z"/></svg>';
const copy = (q, a) => JSON.parse(JSON.stringify({ q: freeze(q), a: workOf(a) }));
export const isSaved = q => !!findSaved(state.saved, q);
/** The button, and a short note once the question is saved. link: the place in the session, whose pen working is saved too. pen: a drawing to save instead. */
export function saveButton(q, a, { link = '', pen = null, before, changed } = {}) {
  const box = h('div', { class: 'keep' }), label = h('span'), b = btn([h('span', { class: 'bookmark', html: ICON }), label], () => (isSaved(q) ? drop() : keep()), 'small save');
  const draw = noting => {
    const x = findSaved(state.saved, q); b.setAttribute('aria-pressed', String(!!x)); label.textContent = x ? 'Saved' : 'Save for later'; b.title = x ? 'Tap again to take it out of your saved questions' : '';
    const note = x && h('input', { type: 'text', id: 'keep-note', maxLength: NOTE, autocomplete: 'off', 'aria-label': 'Note for this saved question', placeholder: 'Short note, if you want', oninput: () => { x.note = note.value; save(); } }); if (note) note.value = x.note;
    box.replaceChildren(b, ...(x ? [x.note || noting ? note : btn('Add a note', () => { draw(true); box.querySelector('input').focus(); }, 'link')] : []));
  };
  const keep = async () => {
    b.disabled = true; await before?.(); const x = savedEntry(q, Date.now(), link); x.typed = typedIn(q, a); state.saved.push(x);
    const done = await keepSaved(x, copy(q, a), link, pen); b.disabled = false; if (!done) { state.saved = state.saved.filter(y => y !== x); return void toast('There is not enough space on this device to save this question.'); }
    draw(); b.focus(); toast('Saved for later. It is in Practice, under Saved questions.'); changed?.();
  };
  const drop = async () => { const x = findSaved(state.saved, q), work = await getSaved(x.id); await dropSaved([x.id]); draw(); b.focus(); changed?.();
    toast('No longer saved.', ['Undo', async () => { document.getElementById('toast').hidden = true; if (!isSaved(q)) { state.saved.push(x); await keepSaved(x, work.body || copy(q, a), '', work.pen); } draw(); changed?.(); }], 8000); };
  draw(); return box;
}
/** Keeps the saved copy up to date while its question is being worked on. It stops when the solution is opened. After "Start again", the earlier working stays until something new is written. */
export function follow(q, a, link, inked) {
  const x = findSaved(state.saved, q); if (!x || x.link !== link || a.open) return; const typed = typedIn(q, a); if (x.blank && !typed && !inked) return;
  delete x.blank; x.typed = typed; return keepSaved(x, copy(q, a), link);
}
// After an answer: "Remove from saved?" The question waits until the next page is on the screen.
const asked = []; let busy = false;
export function answered(q, a, score, inked) { const x = findSaved(state.saved, q); if (!x) return; asked.push(Promise.resolve(inked).then(ink => { if (!ink && !typedIn(q, a) && !Object.values(a.award).some(Boolean)) return null; x.tried = Date.now(); x.score = score; save(); return x; })); }
export async function askSaved() {
  if (busy || (session?.exam && session.mode === 'exam' && location.hash === '#/session')) return; busy = true; // never on top of a running mock
  while (asked.length) { const x = await asked.shift(); if (!x || !state.saved.includes(x)) continue; await new Promise(next => { const d = dialog('Remove from saved?', h('p', {}, `You have answered “${x.title}”. Keep it if you want to do it again later.`), [['Keep it'], ['Remove', async () => { await dropSaved([x.id]); document.dispatchEvent(new Event('saved-changed')); toast('Removed from your saved questions.'); }, 'primary']]); d.addEventListener('close', next); }); }
  busy = false;
}

let F = { subject: '', topic: '' }, shown = 20; const picked = new Set();
export const savedLine = () => (state.saved.length ? `${plural(state.saved.length, 'question')} to come back to` : 'Tap “Save for later” on any question');
const date = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), topicName = k => TOPICS[k]?.name || 'A topic that is no longer in the app';
export function savedPage(main) {
  const all = state.saved, draw = id => { savedPage(main); if (id) main.querySelector(`#${id}`)?.focus(); }, topics = [...new Set(all.filter(x => !F.subject || x.subject === F.subject).map(x => x.topic))].sort((a, b) => topicName(a).localeCompare(topicName(b))); if (F.topic && !topics.includes(F.topic)) F.topic = '';
  const list = pickSaved(all, F); for (const id of picked) if (!list.some(x => x.id === id)) picked.delete(id);
  const sel = (id, label, k, opts) => h('div', { class: 'field' }, h('label', { for: id }, label), h('select', { id, onchange: e => { F = { ...F, [k]: e.target.value }; shown = 20; draw(id); } }, opts.map(([v, l]) => h('option', { value: v, selected: v === F[k] }, l))));
  const open = async (xs, blank) => { const held = xs.filter(heldBy), n = await fromSaved(xs, blank), it = held.length === 1 ? 'question is' : 'questions are'; if (held.length) toast(`${n ? `${held.length} ${it} left out, because ${held.length === 1 ? 'it is' : 'they are'}` : xs.length === 1 ? 'This question is' : 'These questions are'} in a mock that you have not finished. Do ${held.length === 1 ? 'it' : 'them'} there, or finish the mock first.`); else if (!n) toast('This question can no longer be shown.'); };
  const startAgain = x => (x.typed || x.pen ? dialog('Start with a blank page?', h('p', {}, 'Your earlier answers and working for this question are kept until you write something new. Then they are replaced.'), [['Cancel'], ['Start again', () => open([x], true), 'primary']]) : open([x], true));
  const remove = x => dialog('Remove this question?', h('p', {}, x.typed || x.pen || x.note ? 'This also deletes the answers, pen working and note that were saved with it. Your marks and mistakes do not change.' : 'Your marks and mistakes do not change.'), [['Cancel'], ['Remove', async () => { await dropSaved([x.id]); draw(); toast('Removed.'); }, 'danger']]);
  const set = btn('', () => { const xs = list.filter(x => picked.has(x.id)), has = xs.some(x => x.typed || x.pen), n = plural(xs.length, 'question'); if (!has) return open(xs, false); dialog(`Do ${n} as one set`, h('p', {}, 'Some of them have answers or working.'), [['Cancel'], ['Blank pages', () => open(xs, true)], ['With my working', () => open(xs, false), 'primary']]); }, 'primary'), count = () => { set.textContent = picked.size ? `Do ${plural(picked.size, 'question')} as one set` : 'Do several as one set'; set.disabled = picked.size < 2; };
  const every = btn(list.length && picked.size === list.length ? 'Choose none' : `Choose all ${list.length}`, () => { const on = picked.size < list.length; picked.clear(); if (on) list.forEach(x => picked.add(x.id)); draw(); }, 'small'); count();
  const row = x => { const id = `pick-${x.id}`, work = [x.typed && 'your answers', x.pen && 'pen working'].filter(Boolean).join(' and ');
    return h('li', {}, h('label', { class: 'pickbox', for: id }, h('input', { type: 'checkbox', id, checked: picked.has(x.id), 'aria-label': `Choose ${x.title}`, onchange: e => { picked[e.target.checked ? 'add' : 'delete'](x.id); count(); every.textContent = picked.size === list.length ? 'Choose none' : `Choose all ${list.length}`; } })), h('div', { class: 'what' }, h('b', {}, x.title), h('span', { class: 'muted' }, `${SUBJECTS[x.subject].name}, ${topicName(x.topic)}. ${plural(x.marks, 'mark')}.`), h('span', { class: 'muted' }, `Saved ${date(x.at)}${work ? `, with ${work}` : ''}${x.tried ? `. Last answered ${date(x.tried)}: ${x.score}/${x.marks}` : ''}`), x.note ? h('span', { class: 'mynote' }, x.note) : null,
      h('div', { class: 'row' }, btn(work ? 'Carry on' : 'Start', () => open([x], false), 'small go'), work ? btn('Start again', () => startAgain(x), 'small') : null, btn(x.note ? 'Change the note' : 'Add a note', () => noteOf(x), 'link'), btn('Remove', () => remove(x), 'link')))); };
  const noteOf = x => { const i = h('input', { type: 'text', id: 'keep-note', maxLength: NOTE, autocomplete: 'off' }); i.value = x.note; dialog('Note', h('div', {}, h('label', { for: 'keep-note' }, 'Short note'), i), [['Cancel'], ['Save', async () => { x.note = i.value.trim(); await save(); draw(); }, 'primary']]); i.focus(); };
  main.replaceChildren(h('p', {}, h('a', { href: '#/practice' }, 'Practice')), h('h1', { tabIndex: -1 }, all.length ? `Saved questions (${all.length})` : 'Saved questions'),
    all.length ? h('form', { class: 'filters tight', onsubmit: e => e.preventDefault() }, sel('s-subject', 'Subject', 'subject', [['', 'All subjects'], ...Object.entries(SUBJECTS).map(([k, s]) => [k, s.name])]), sel('s-topic', 'Topic', 'topic', [['', 'All topics'], ...topics.map(k => [k, `${TOPICS[k]?.ref || ''} ${topicName(k)}`.trim()])])) : '',
    list.length > 1 ? h('div', { class: 'row setbar' }, set, every) : '',
    list.length ? h('ul', { class: 'plain savedlist' }, list.slice(0, shown).map(row)) : h('p', {}, all.length ? 'No saved questions match these filters.' : 'Nothing saved yet. Tap “Save for later” at the top of any question, and it waits here with your answers and working.'),
    list.length > shown ? btn(`Show ${Math.min(20, list.length - shown)} more`, () => { const at = shown; shown += 20; draw(); main.querySelectorAll('.savedlist .go')[at]?.focus(); }) : '');
}
/** The questions of some saved records, with the answers and pen working to begin with. */
export async function readSaved(xs, blank) { const out = []; for (const x of xs) { const { body, pen } = await getSaved(x.id), q = questionOf(x, body); if (q) out.push({ x, q, a: blank ? null : body?.a, pen: blank ? null : pen }); } return out; }
