// Shows one question: answers, hints, marking, solution and mark scheme.
import { h, T, btn, tex, render, plural, dialog, toast } from './dom.js';
import { mark, preview } from '../core/marking.js';
import { LEVELS, SUBJECTS, TOPICS } from '../core/registry.js';
import { state, save } from './store.js';
import { REASONS, NOTE } from '../core/mistakes.js';
import { keysFor } from '../core/keypad.js';
import { mathBox, padMode, asMaths } from './mathbox.js';

export const newAnswer = q => ({ in: q.parts.map(() => ''), res: q.parts.map(() => null), missed: q.parts.map(() => false), hints: 0, open: false, award: {}, sec: 0 });
const rowsOf = (q, i) => q.markScheme.map((m, k) => ({ ...m, k })).filter(m => m.part === i);
/** Which mark-scheme rows the student may still tick: all for self-marked parts, all but the last for a wrong answer. */
// In Practice mode of a mock, an answer that was only written with the pen can get its last mark too.
const tickable = (q, a, i) => { const r = rowsOf(q, i); return q.parts[i].answer.kind === 'self' || (a.seen && !String(a.in[i] ?? '').trim()) ? r : a.res[i]?.ok ? [] : r.slice(0, -1); };
export function partScore(q, a, i) {
  if (q.parts[i].answer.kind !== 'self' && a.res[i]?.ok) return Math.max(0, q.parts[i].marks - (a.missed[i] ? 1 : 0));
  return tickable(q, a, i).filter(r => a.award[r.k]).length;
}
export const score = (q, a) => q.parts.reduce((s, _, i) => s + partScore(q, a, i), 0);
export const allRight = (q, a) => q.parts.every((p, i) => p.answer.kind !== 'self' && a.res[i]?.ok);

export function checkAll(q, a, final) {
  q.parts.forEach((p, i) => { if (p.answer.kind === 'self' || a.res[i]?.ok) return; const blank = String(a.in[i] ?? '').trim() === ''; const r = blank ? { ok: false, blank: true } : mark(p.answer, a.in[i]); a.res[i] = r; if (!r.ok && !r.error && !blank && !final) a.missed[i] = true; });
}
export const tags = q => h('div', { class: 'tags' },
  h('span', {}, `${SUBJECTS[q.subject].board.split(' ')[0]} ${SUBJECTS[q.subject].name}, ${q.ref} ${TOPICS[q.topic].name}`), q.also ? h('span', {}, `Also uses ${q.also.map(k => TOPICS[k].ref).join(', ')}`) : null, h('span', {}, LEVELS[q.level]), h('span', {}, `About ${q.minutes} min`), h('span', {}, q.calc ? 'Calculator allowed' : 'No calculator'),
  q.theory && !state.approved[q.typeId] ? h('span', { class: 'warn' }, 'Unreviewed') : null);

const KEYS = { bool: [['·', '·'], ['+', '+'], ['¬', '¬'], ['⊕', '⊕'], ['(', '('], [')', ')']], number: [['√', '√('], ['π', 'π'], ['^', '^'], ['/', '/'], ['(', '('], [')', ')']], complex: [['i', 'i'], ['√', '√('], ['/', '/'], ['(', '('], [')', ')'], [',', ', ']], equation: [['x', 'x'], ['y', 'y'], ['²', '^2'], ['√', '√('], ['=', '='], ['(', '('], [')', ')']], expr: [['x', 'x'], ['^', '^'], ['√', '√('], ['π', 'π'], ['e', 'e^('], ['ln', 'ln('], ['/', '/'], ['(', '('], [')', ')']], set: [[',', ', '], ['√', '√('], ['π', 'π'], ['±', '±'], ['/', '/'], ['(', '('], [')', ')']], list: [[',', ', '], [';', '; '], ['√', '√('], ['/', '/'], ['−', '-']], region: [['<', '<'], ['>', '>'], ['≤', '≤'], ['≥', '≥'], ['or', ' or '], ['√', '√('], ['/', '/']], ineq: [['<', '<'], ['>', '>'], ['≤', '≤'], ['≥', '≥'], ['/', '/']] };
const LABEL = { number: 'Answer', complex: 'Answer, such as 3 − 4i', equation: 'Equation', ineq: 'Inequality', bits: 'Bits', set: 'Answers, separated by commas', region: 'Inequality, such as 1 < x < 4 or x < 1 or x > 4', text: 'Answer', bool: 'Boolean expression, such as A·B + ¬C' };
/** again(i) draws the question again, with the cursor in part i, after a change between keypad and keyboard. */
function field(q, a, i, changed, again) {
  const p = q.parts[i], A = p.answer, lock = a.open || a.res[i]?.ok, id = `a${i}`;
  if (A.kind === 'choice') return h('fieldset', { class: 'choices', disabled: lock }, h('legend', { class: 'sr' }, 'Choose one'), A.options.map((o, k) => h('label', { class: 'choice' }, h('input', { type: 'radio', name: id, value: String(k), checked: a.in[i] !== '' && +a.in[i] === k, onchange: () => { a.in[i] = String(k); changed(); } }), T(o, 'span'))));
  if (A.kind === 'self') {
    if (a.in[i] === '' && A.code && !a.open) a.in[i] = q.code;
    const t = h('textarea', { id, rows: A.code ? 12 : 4, class: A.code ? 'codebox' : '', readOnly: lock, spellcheck: A.code ? 'false' : 'true', autocapitalize: A.code ? 'off' : 'sentences', oninput: e => { a.in[i] = e.target.value; changed(); } }); t.value = a.in[i];
    if (A.code) t.addEventListener('keydown', e => { if (e.key === 'Tab' && !e.shiftKey && !lock) { e.preventDefault(); t.setRangeText('    ', t.selectionStart, t.selectionEnd, 'end'); a.in[i] = t.value; changed(); } });
    return h('div', { class: 'field' }, h('label', { for: id }, A.code ? 'Your code' : 'Your answer (or write it in the working space)'), t);
  }
  const title = (A.kind === 'expr' ? (A.plusC ? 'Expression, with + c' : `Expression in ${A.vars.join(' and ')}`) : A.kind === 'list' ? (A.rows > 1 ? 'Matrix, row by row, such as 1, 2; 3, 4' : A.like ? `Numbers in order, such as ${A.like}` : 'Numbers in order, separated by commas') : A.kind === 'text' && A.like ? `Answer, such as ${A.like}` : LABEL[A.kind]) + (A.unit ? ` in ${A.unit}` : '');
  const pads = keysFor(q, i), onPad = pads && padMode(), swap = pads && again && !lock ? btn(onPad ? 'Use keyboard' : 'Use maths keypad', () => { state.settings.keys = onPad ? 'board' : 'pad'; save(); again(i); }, 'small swap') : null, head = name => h('div', { class: 'fieldhead' }, name, swap);
  const set = v => { a.in[i] = v; if (a.res[i] && !a.res[i].ok) { a.res[i] = null; box.closest('.part')?.querySelector('.verdict')?.remove(); } changed(); }; let box;
  if (onPad) {
    const bar = A.kind === 'bool' ? h('output', { class: 'preview' }) : null, over = () => { if (bar) bar.innerHTML = a.in[i] && preview(A, a.in[i]) ? tex(preview(A, a.in[i])) : ''; }; over();
    box = mathBox({ id, value: a.in[i], label: title, keys: pads, locked: lock, changed: v => { set(v); over(); } }); return h('div', { class: 'field' }, head(h('span', { class: 'muted' }, title)), box, bar);
  }
  const pre = h('output', { class: 'preview', for: id }), show = () => { const v = inp.value.trim(), s = A.kind === 'bits' || !v ? '' : preview(A, v); pre.innerHTML = s ? tex(s) : v && pads?.extra ? asMaths(v) : ''; };
  const inp = h('input', { id, type: 'text', class: A.kind === 'bits' ? 'mono' : '', inputmode: A.kind === 'bits' ? 'numeric' : 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', readOnly: lock, oninput: () => { set(inp.value); show(); } }); inp.value = a.in[i]; box = inp;
  const keys = !lock && KEYS[A.kind] ? h('div', { class: 'keys', role: 'group', 'aria-label': 'Symbols' }, KEYS[A.kind].map(([l, v]) => (A.kind === 'expr' && l === 'x' ? [A.vars[0], A.vars[0]] : [l, v])).map(([l, v]) => btn(l, () => { inp.focus(); inp.setRangeText(v, inp.selectionStart, inp.selectionEnd, 'end'); inp.dispatchEvent(new Event('input')); }, 'key', { onpointerdown: e => e.preventDefault() }))) : null;
  show(); return h('div', { class: 'field' }, head(h('label', { for: id }, title)), h('div', { class: 'inrow' }, inp, pre), keys);
}
function verdict(q, a, i) {
  const r = a.res[i]; if (!r || q.parts[i].answer.kind === 'self') return null;
  if (r.ok) return h('p', { class: 'verdict good' }, h('b', {}, '✓ Right. '), a.missed[i] ? 'You needed more than one try, so one mark is not counted.' : r.note || '');
  if (r.error) return h('p', { class: 'verdict warn' }, h('b', {}, 'Can’t read that. '), r.error);
  if (r.blank) return h('p', { class: 'verdict warn' }, a.open ? 'No answer given.' : 'Nothing entered for this part yet.');
  return h('p', { class: 'verdict bad' }, h('b', {}, '✗ Not right. '), r.note || (a.open ? '' : 'Check your working, or use a hint.'));
}
export const letters = 'abcdefghij';
/** The printed-paper part of a question. */
export function paperPart(q, i, extra) {
  const p = q.parts[i]; return h('div', { class: 'part' }, h('div', { class: 'ask' }, q.parts.length > 1 ? h('b', { class: 'letter' }, `(${letters[i]})`) : null, T(p.prompt, 'div', 'prompt'), h('span', { class: 'marks', 'aria-label': plural(p.marks, 'mark') }, `(${p.marks})`)), extra);
}
/** Every step on its own line, with the reason, and beside it the mark that it earns. */
function fullWorking(q) {
  const w = q.work, fig = i => [i === 0 && q.solutionDiagram, ...(w.fig || []).filter(x => x.part === i).map(x => x.svg)].filter(Boolean).map(x => T(x, 'div', 'figure'));
  return h('div', { class: 'full' }, h('p', { class: 'use' }, h('b', {}, 'Method: '), T(w.use, 'span')), q.parts.map((_, i) => { const l = w.steps.filter(x => x.part === i); return l.length ? h('div', { class: 'fpart' }, q.parts.length > 1 ? h('h3', {}, `(${letters[i]})`) : null, fig(i), h('ol', {}, l.map(x => h('li', {}, h('div', { class: 'say' }, T(x.text, 'div', 'what'), x.why ? T(x.why, 'div', 'why') : null), h('div', { class: 'earn' }, x.rows.map(k => h('b', { 'aria-label': `Earns ${q.markScheme[k].code}` }, q.markScheme[k].code))))))) : null; }));
}
export function solutionBlock(q, a, ticked, fixed) {
  return h('section', { class: 'solution', tabIndex: -1 }, h('h2', {}, 'Worked solution'), q.work ? fullWorking(q) : [q.solutionDiagram ? T(q.solutionDiagram, 'div', 'figure') : null, h('div', { class: 'steps' }, q.solution.map(s => T(s)))],
    h('h2', {}, 'Mark scheme'), a && !fixed && q.parts.some((_, i) => tickable(q, a, i).length) ? h('p', { class: 'muted' }, 'Compare your working and tick each mark you earned.') : null,
    q.parts.map((p, i) => { const can = a && !fixed ? tickable(q, a, i).map(r => r.k) : [], auto = a && a.res[i]?.ok;
      return h('div', { class: 'ms' }, q.parts.length > 1 ? h('h3', {}, `Part (${letters[i]})`) : null, rowsOf(q, i).map((r, n, all) => h('label', { class: 'msrow' }, a ? h('input', { type: 'checkbox', disabled: !can.includes(r.k), checked: auto ? !(a.missed[i] && n === all.length - 1) : !!a.award[r.k], onchange: e => { a.award[r.k] = e.target.checked; ticked(); } }) : null, h('span', { class: 'code' }, r.code), h('span', {}, T(r.text, 'span'), r.note ? T(r.note, 'span', 'mnote') : null))), q.work?.alt?.filter(x => x.part === i).map(x => h('p', { class: 'mnote' }, h('b', {}, 'Another way: '), T(x.text, 'span')))); }),
    h('div', { class: 'mistake' }, h('h3', {}, 'Common mistake'), T(q.mistake)));
}
/** Did this answer lose any marks? A second try costs one. */
export const lostMarks = (q, a) => score(q, a) < q.marks || a.missed.some(Boolean);
/** Five one-tap reasons and an optional note. x holds `reason` and `note`. Tapping the chosen reason again takes it back. */
export function reasonPanel(x, changed, title = 'Lost marks? Tap why') {
  const note = h('input', { type: 'text', id: 'why-note', maxLength: NOTE, autocomplete: 'off', oninput: () => { x.note = note.value; changed(); } }), box = h('div', { class: 'field', hidden: !x.note }, h('label', { for: 'why-note' }, 'Note'), note); note.value = x.note || '';
  const add = btn('Add a note', () => { box.hidden = false; add.hidden = true; note.focus(); }, 'link', { hidden: !!x.note }), chips = REASONS.map(([k, l]) => btn(l, () => { x.reason = x.reason === k ? '' : k; show(); changed(); }, 'small')), show = () => chips.forEach((c, i) => c.setAttribute('aria-pressed', String(x.reason === REASONS[i][0]))); show();
  return h('section', { class: 'reasons', 'aria-label': 'Why you lost marks' }, h('h3', {}, title), h('div', { class: 'seg' }, chips, add), box);
}
/** A finished question to look at only: the question with the answers that were given, the pen working and the worked solution. */
export function doneView(q, a, working, keep) {
  const none = i => q.parts[i].answer.kind !== 'choice' && !String(a.in[i] ?? '').trim();
  return h('article', { class: 'paper done' }, h('div', { class: 'qtop' }, tags(q), keep || ''), h('div', { class: 'qrow solo' }, h('div', { class: 'qbody' }, T(q.stem, 'div', 'stem'), q.diagram ? T(q.diagram, 'div', 'figure') : null, q.parts.map((_, i) => paperPart(q, i, h('div', {}, none(i) ? h('p', { class: 'muted' }, 'Nothing typed.') : field(q, a, i, () => {}), none(i) ? null : verdict(q, a, i)))))),
    h('div', { class: 'sidebyside' }, h('section', { class: 'mywork' }, h('h2', {}, 'Your working'), working), solutionBlock(q, a, null, true)));
}
/** Interactive question. mode: 'learn' (hints and checking) or 'exam' (answers only). working: the pen area, shown under the question. */
export function questionView(q, a, number, mode, on, working) {
  const box = h('article', { class: 'paper' });
  const draw = focus => {
    const programOpen = box.querySelector('.skel')?.open;
    const hints = h('div', { class: 'hints', 'aria-live': 'polite' }, q.hints.slice(0, a.hints).map((t, k) => h('div', { class: 'hint' }, h('b', {}, `Hint ${k + 1}. `), T(t, 'span'))));
    const selfOnly = q.parts.every(p => p.answer.kind === 'self'), done = allRight(q, a), shown = a.open && (mode !== 'exam' || a.shown);
    // Practice mode of a mock: the solution can be opened, after a question, and closed again.
    const hide = () => { a.shown = false; on.peek(false); draw('.row.peek .btn'); }, peek = () => { if (!a.open) { on.opening?.(); checkAll(q, a, true); } a.open = a.seen = a.shown = true; on.peek(true); draw('.solution'); };
    const controls = mode === 'exam' ? (!on.peek ? null : a.open ? h('div', { class: 'row peek' }, h('p', { class: 'muted' }, 'You opened the solution, so your typed answer is locked.'), a.shown ? btn('Hide the solution', hide) : btn('Show the solution again', peek)) : h('div', { class: 'row peek' }, btn('Show solution', () => dialog('Show the solution?', h('p', {}, 'Your typed answer is then locked, and you mark what you had done. The clock stops while the solution is open.'), [['Not now'], ['Show solution', peek, 'primary']])))) : a.open ? null : h('div', { class: 'row' },
      selfOnly ? btn('Show mark scheme', reveal, 'primary') : done ? null : btn('Check', () => { checkAll(q, a); a.res.every((r, i) => r?.ok || q.parts[i].answer.kind === 'self') ? reveal() : (on.changed(), draw('.verdict.bad, .verdict.warn')); }, 'primary'),
      a.hints < 3 ? btn(`Hint ${a.hints + 1} of 3`, () => { a.hints++; on.changed(); draw('.hint:last-child'); }) : null,
      selfOnly ? null : btn('Show solution', reveal));
    const extra = h('div', { class: 'more' }), why = shown ? reasonPanel(a, on.changed) : '', total = h('p', { class: 'total' }, `(Total for Question ${number} is ${plural(q.marks, 'mark')})`), got = h('p', { class: 'got', 'aria-live': 'polite' }), tally = () => { got.replaceChildren(h('b', {}, `${score(q, a)} out of ${q.marks}`), ' marks for this question'); why.hidden = !lostMarks(q, a); extra.replaceChildren(on.more?.(q, a) || ''); on.changed(); };
    box.replaceChildren(...[h('div', { class: 'qtop' }, tags(q), on.keep || ''), h('div', { class: 'qrow' }, h('b', { class: 'qnum' }, `${number}.`), h('div', { class: 'qbody' }, T(q.stem, 'div', 'stem'), q.diagram ? T(q.diagram, 'div', 'figure') : null, q.parts.map((_, i) => paperPart(q, i, h('div', {}, field(q, a, i, on.changed, again), verdict(q, a, i)))), total)), working || '', hints, controls || '', shown ? solutionBlock(q, a, tally) : '', shown ? [got, why, extra, mode === 'exam' ? h('div', { class: 'row' }, btn('Hide the solution and carry on', hide)) : ''] : '',
      h('div', { class: 'foot' }, btn('Report this question', () => report(q), 'link'))].flat()); if (programOpen) box.querySelector('.skel').open = true; if (shown) tally();
    if (focus) { const f = box.querySelector(focus); if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); f.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } }
  };
  const again = i => { draw(); const f = box.querySelector(`#a${i}`), pad = f?.closest('.mathwrap'); if (pad) pad.openPad(); else f?.focus(); };
  function reveal() { on.opening?.(); checkAll(q, a, true); a.open = true; on.changed(); draw('.solution'); on.opened?.(); }
  draw(); return box;
}
export function report(q, after) {
  const card = q.typeId === 'card', why = h('select', { id: 'why' }, ['The answer is wrong', ...(card ? [] : ['My right answer was not accepted']), 'The wording is unclear', ...(card ? [] : ['The diagram is wrong']), 'Not on my specification', 'Something else'].map(x => h('option', {}, x))), note = h('textarea', { id: 'note', rows: 3 });
  dialog(card ? 'Report this card' : 'Report this question', h('div', {}, h('p', {}, card ? 'This card will not be shown again until the report is cleared in Settings.' : 'This kind of question will not be shown again until the report is cleared in Settings.'), h('label', { for: 'why' }, 'What is wrong?'), why, h('label', { for: 'note' }, 'Details (optional)'), note), [['Cancel'], ['Report', async () => { state.reports.push({ typeId: q.typeId, variantId: q.variantId, contextId: q.contextId, seed: q.seed, title: q.title, why: why.value, note: note.value.slice(0, 1000), at: Date.now(), resolved: false }); await save(); toast('Reported. You can see it in Settings.'); after?.(); }, 'primary']]);
}
export { render };
