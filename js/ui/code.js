// C# practice: the list of exercises (#/code) and one exercise with its editor, console, tests, hints and solution (#/exercise?id=...).
import { h, btn, mins, plural, dialog, toast } from './dom.js';
import { state, save as saveState, examLog, saveExam } from './store.js';
import { examTask, nextTask, examCard, kindOf } from './exam.js';
import { TOPICS } from '../core/registry.js';
import * as K from '../core/code.js';
import { codeDone } from '../core/planner.js';
import { compileError, runError, format } from '../core/csharp.js';
import { main as program } from '../code/kit.js';
import * as R from '../run/csharp.js';

const SCRATCH = { id: 'scratch', kind: 'own', title: 'Your own program', task: 'Write and run any C# program here. It is saved on its own, and nothing is marked.', start: program('Console.Write("What is your name? ");\nstring name = Console.ReadLine();\nConsole.WriteLine("Hello " + name + "!");') };
const href = ex => `#/exercise?id=${ex.id}`, bag = ex => (ex.exam ? examLog.tasks : state.code), saved = ex => bag(ex)[ex.id] || null, pre = (s, cls = '') => h('pre', { class: cls, tabIndex: 0 }, s), html = (s, cls, tag = 'div') => h(tag, { class: cls, html: s });
const FAIL = { old: 'This browser is too old to run C#. Update it, or use another browser.', offline: 'C# is not on this device yet, and it could not be downloaded. Connect to the internet and try again.', changed: 'A newer version of the app is ready. Close the app, open it again, and choose Update.', start: 'C# could not start. Close some other tabs and try again.' };
const solved = () => K.EXERCISES.filter(x => saved(x)?.done).length;
/** One line for the cards on other pages. */
export const codeLine = topic => { const l = topic ? K.EXERCISES.filter(x => x.topic === topic) : K.EXERCISES, n = l.filter(x => saved(x)?.done).length; return topic ? `${plural(l.length, 'exercise')} on this topic, ${n} solved` : n ? `${n} of ${l.length} exercises solved` : `${l.length} exercises: write, complete and fix programs, and trace tables`; };
export const codeCard = topic => { const t = topic && K.EXERCISES.some(x => x.topic === topic) ? topic : ''; return h('a', { class: 'card booklink', href: `#/code${t ? `?topic=${encodeURIComponent(t)}` : ''}` }, h('b', {}, 'C# programming'), h('span', { class: 'muted' }, codeLine(t))); };
const areaBars = () => h('ul', { class: 'plain areabars' }, K.summary(state.code).map(a => h('li', {}, h('a', { href: `#/code?area=${a.area}` }, a.name), h('progress', { max: a.all, value: a.done, 'aria-hidden': 'true' }), h('span', { class: 'muted' }, `${a.done} of ${a.all}`))));
/** The part on the Progress page. */
export function codeSection(subject) { if ((subject && subject !== 'cs') || !Object.keys(state.code).some(k => k !== 'scratch')) return ''; return h('section', {}, h('h2', {}, 'C# exercises'), h('p', {}, `${solved()} of ${K.EXERCISES.length} solved.`), areaBars()); }

/** The changes of a solution. In a changed part, + is a new line and - is a line that goes. */
const changesOf = ex => { const signs = c => /^[+-]/m.test(c) && c.split('\n').every(l => /^([ +-]|$)/.test(l)), any = ex.show.some(([, c]) => signs(c)); return [any ? h('p', { class: 'muted' }, 'Lines with + are new. Lines with − are taken out. The others are there to show you the place.') : null, ex.show.map(([say, c]) => [html(say), signs(c) ? h('pre', { class: 'code diff', tabIndex: 0 }, c.split('\n').map(l => h('span', { class: l[0] === '+' ? 'new' : l[0] === '-' ? 'old' : '' }, `${l.replace(/^-/, '−')}\n`))) : pre(c, 'code')])]; };

// The list ----------
let F = { area: '', kind: '', level: 0, show: '', topic: '' };
export function codePage(main, query = new URLSearchParams()) {
  if (query.get('topic') || query.get('area')) F = { area: K.AREAS[query.get('area')] ? query.get('area') : '', kind: '', level: 0, show: '', topic: TOPICS[query.get('topic')] ? query.get('topic') : '' };
  const listBox = h('div', { class: 'exgroups' }), count = h('p', { 'aria-live': 'polite' }), off = new Set(state.notTaught), next = K.nextUp(state.code, t => !off.has(t)), n = solved();
  const sel = (id, label, opts, key) => h('div', { class: 'field' }, h('label', { for: id }, label), h('select', { id, onchange: e => { F[key] = key === 'level' ? +e.target.value : e.target.value; draw(); } }, opts.map(([v, l]) => h('option', { value: String(v), selected: String(v) === String(F[key]) }, l))));
  const row = ex => { const r = saved(ex), s = K.status(r); return h('li', {}, h('a', { href: href(ex) }, h('span', { class: 'what' }, h('b', {}, ex.title), h('span', { class: 'muted' }, `${K.KINDS[ex.kind]}, ${K.LEVELS[ex.level].replace(/^E|^M|^H/, c => c.toLowerCase())}, about ${ex.minutes} min`)), h('span', { class: `end ${s}` }, s === 'done' ? '✓ Solved' : r?.shown ? 'Solution seen' : s === 'started' ? (r.of ? `${r.best || 0} of ${r.of} right` : 'Started') : ''))); };
  const draw = () => {
    const l = K.EXERCISES.filter(x => (!F.area || x.area === F.area) && (!F.kind || x.kind === F.kind) && (!F.level || x.level === F.level) && (!F.topic || x.topic === F.topic) && (!F.show || (F.show === 'done') === !!saved(x)?.done)); count.textContent = l.length ? `${plural(l.length, 'exercise')}.` : 'No exercise matches. Try other choices.';
    listBox.replaceChildren(...Object.entries(K.AREAS).map(([k, name]) => [name, l.filter(x => x.area === k)]).filter(x => x[1].length).map(([name, xs]) => h('section', {}, h('h2', {}, name), h('ul', { class: 'plain exlist' }, xs.map(row)))));
  };
  const topics = [...new Set(K.EXERCISES.map(x => x.topic))].filter(t => TOPICS[t]).sort((a, b) => TOPICS[a].ref.localeCompare(TOPICS[b].ref, 'en', { numeric: true }));
  draw(); main.replaceChildren(h('h1', { tabIndex: -1 }, 'C# programming'), h('p', { class: 'lead' }, 'Write real C# programs, run them, and check them with tests. Everything runs on this device.'),
    h('section', { class: 'card' }, h('div', { class: 'row between' }, h('h2', {}, 'Your exercises'), h('span', {}, h('b', {}, `${n} of ${K.EXERCISES.length}`), ' solved')), h('progress', { max: K.EXERCISES.length, value: n, 'aria-label': 'Exercises solved' }),
      h('div', { class: 'row' }, next ? h('a', { class: 'btn primary', href: href(next) }, `${K.status(saved(next)) === 'started' ? 'Continue' : 'Next'}: ${next.title}`) : h('p', {}, 'You have finished every exercise.'), h('a', { class: 'btn', href: href(SCRATCH) }, 'Write your own program')), offlineBox()), examCard(),
    h('div', { class: 'filters tight five' }, sel('c-area', 'Topic', [['', 'All topics'], ...Object.entries(K.AREAS)], 'area'), sel('c-kind', 'Type', [['', 'All types'], ...Object.entries(K.KINDS)], 'kind'), sel('c-level', 'Difficulty', [[0, 'Any'], ...K.LEVELS.slice(1).map((l, i) => [i + 1, l])], 'level'), sel('c-show', 'Show', [['', 'All'], ['left', 'Not solved'], ['done', 'Solved']], 'show'), sel('c-topic', 'AQA point', [['', 'All points'], ...topics.map(t => [t, `${TOPICS[t].ref} ${TOPICS[t].name}`])], 'topic')), count, listBox);
}
/** Is C# on this device, and a button to download it. */
function offlineBox() {
  const box = h('div', { class: 'offline', 'aria-live': 'polite' }), draw = async () => { const on = await R.onDevice(); box.replaceChildren(...(on ? [h('p', { class: 'muted' }, '✓ C# is on this device, so programs also run without internet.')] : [h('p', { class: 'muted' }, `To run programs, the app needs the C# compiler (about ${R.MB} MB). It is downloaded once, the first time you run a program. Reading exercises, predicting output and trace tables work without it.`), get])); };
  const get = btn('Download C# now', async () => { get.disabled = true; try { const kept = await R.download(x => (get.textContent = `Downloading: ${Math.round(x * 100)}%`)); toast(kept ? 'C# is on this device now. It works without internet.' : 'There is no space to keep C# on this device, so it only works online.'); } catch (e) { toast(FAIL[e.message] || FAIL.offline); } get.disabled = false; get.textContent = 'Download C# now'; draw(); }, 'small');
  draw(); return box;
}

// One exercise ----------
let page = null;
/** Leaves the open exercise: keeps the text and stops what is running. */
export function leaveCode() { page?.(); page = null; }
const SYMBOLS = ['{', '}', '(', ')', '[', ']', ';', '"', '=', '<', '>', '+', '-', '!', '&', '|', '_', ':'];
export function exercisePage(main, query) {
  const ex = query.get('id') === 'scratch' ? SCRATCH : K.byId[query.get('id')] || examTask(query.get('id')); if (!ex) return codePage(main);
  const own = ex === SCRATCH, code = own || K.isProgram(ex); let since = Date.now(), closed = false, ed = null, timer = 0, halt = () => {};
  const save = () => { if (ex.exam) saveExam(); return saveState(); };
  const rec = () => (bag(ex)[ex.id] ||= { at: Date.now() }), touch = x => Object.assign(rec(), x, { at: Date.now() }), time = () => { if (own) return; if (!saved(ex)) return; const s = Math.round(Math.min(900, (Date.now() - since) / 1000)); if (!s) return; since = Date.now(); rec().sec = (rec().sec || 0) + s; };
  const help = h('div', { class: 'exhelp' }), work = h('div', { class: 'exwork' }), result = h('div', { class: 'exresult', 'aria-live': 'polite' });
  const tag = (x, cls) => h('span', { class: cls }, x);
  const task = h('div', { class: 'extask' }, h('a', { href: ex.exam ? '#/exam' : '#/code' }, ex.exam ? '← Skeleton Program' : '← All exercises'), h('h1', { tabIndex: -1 }, ex.title), own ? null : h('div', { class: 'tags' }, tag(ex.exam ? kindOf(ex) : K.KINDS[ex.kind], 'tag'), ex.exam ? null : tag(K.AREAS[ex.area]), tag(K.LEVELS[ex.level]), tag(plural(ex.marks, 'mark')), tag(`about ${mins(ex.minutes)}`), tag(`${TOPICS[ex.topic].ref} ${TOPICS[ex.topic].name}`)), html(ex.task, 'stem'),
    ex.exam ? null : Object.entries(ex.files || {}).map(([f, s]) => h('div', {}, h('p', { class: 'muted' }, `The file ${f}:`), pre(s))), code && !own ? examples() : null);
  main.replaceChildren(h('div', { class: 'ex' }, task, work, help));

  // Results and marks
  const log = share => { const r = rec(); if (r.log) return; const now = Date.now(), got = share === null ? K.score(ex, r) : share >= 1 ? ex.marks : Math.min(ex.marks - 1, Math.floor(ex.marks * share)); r.log = now; state.attempts.push({ at: now, topic: ex.topic, typeId: K.typeId(ex), variantId: 'c', contextId: 'plain', level: ex.level, marks: ex.marks, score: got, hints: r.hints || 0, sec: r.sec || 0, mode: 'code' }); codeDone(state.planner, { marks: ex.marks, score: got, sec: r.sec || 0 }, now); };
  const done = () => { const off = new Set(state.notTaught), n = ex.exam ? nextTask(ex.id) : K.nextUp(state.code, t => !off.has(t), ex.id); return h('div', { class: 'solvednote' }, html(ex.note), h('div', { class: 'row' }, n ? h('a', { class: 'btn primary', href: href(n) }, `Next: ${n.title}`) : null, h('a', { class: 'btn', href: ex.exam ? '#/exam' : '#/code' }, ex.exam ? 'All tasks' : 'All exercises'))); };
  const answer = (cls, bold, text = '') => h('p', { class: `verdict ${cls}` }, h('b', {}, bold), text ? ` ${text}` : '');

  // Hints, worked example and solution
  let example = false, solution = false;
  const drawHelp = focus => {
    if (own) return; const r = saved(ex), n = r?.hints || 0, e = K.EXAMPLES[ex.area], ok = K.mayShow(ex, r);
    help.replaceChildren(...[h('h2', {}, 'Help'), h('div', { class: 'hints', 'aria-live': 'polite' }, ex.hints.slice(0, n).map((t, k) => h('div', { class: 'hint', tabIndex: -1 }, h('b', {}, `Hint ${k + 1}. `), html(t, '', 'span')))),
      h('div', { class: 'row' }, n < 3 ? btn(`Hint ${n + 1} of 3`, () => { touch({ hints: n + 1 }); save(); drawHelp('.hint:last-child'); }) : null, !e ? null : btn(example ? 'Hide the worked example' : 'Worked example', () => { example = !example; drawHelp('[data-b=example]'); }, '', { 'aria-expanded': String(example), 'data-b': 'example' }),
        btn(solution ? 'Hide the solution' : 'Solution', () => { if (solution || r?.done || r?.shown) { solution = !solution; return drawHelp('[data-b=solution]'); } openSolution(); }, '', { 'aria-expanded': String(solution), 'data-b': 'solution', disabled: !ok })),
      ok ? null : h('p', { class: 'muted' }, 'The solution opens after you have checked your answer twice, or after all three hints.'),
      example ? h('section', { class: 'card worked' }, h('h3', {}, `Worked example: ${e.title}`), html(e.text), pre(e.code, 'code'), h('p', { class: 'muted' }, e.in.length ? `It prints this when you type ${e.in.join(', ')}:` : 'It prints:'), pre(e.out.trimEnd())) : null, solution ? showSolution() : null].filter(Boolean));
    if (focus) help.querySelector(focus)?.focus({ preventScroll: focus.startsWith('[') });
  };
  const openSolution = () => { const r = rec(), part = r.of ? ` Right now that is ${r.best || 0} of ${r.of}.` : ''; dialog('Open the solution?', h('p', {}, `You have not solved this yet. If you open the solution, this exercise counts with your best result so far.${part} You can still go on with it afterwards.`), [['Keep trying'], ['Open it', () => { touch({ shown: Date.now() }); time(); log(null); save(); solution = true; drawHelp('.solutionbox'); }, 'primary']]); };
  const showSolution = () => h('section', { class: 'card worked solutionbox', tabIndex: -1 }, h('h3', {}, ex.kind === 'predict' ? 'What it prints' : ex.kind === 'trace' ? 'The finished table' : 'One possible solution'), ex.kind === 'predict' ? pre(ex.out.trimEnd()) : ex.kind === 'trace' ? h('div', { class: 'scroller' }, h('table', { class: 'grid mono' }, h('thead', {}, h('tr', {}, ex.cols.map(c => h('th', {}, c)))), h('tbody', {}, ex.rows.map(r => h('tr', {}, r.map(c => h('td', {}, c))))))) : ex.show ? changesOf(ex) : pre(ex.sol, 'code'), html(ex.note), code ? h('p', { class: 'muted' }, 'There are often several good programs. Yours is right if it passes all tests.') : null);

  // Saving
  const keep = () => { clearTimeout(timer); timer = 0; if (ed) { const text = ed.text, r = saved(ex); if (text !== (r?.text ?? ex.start)) { if (text.length > K.MAX) return toast('This program is too long to be saved.'); touch({ text }); if (text === ex.start) delete rec().text; } } time(); return save(); };
  const later = () => { clearTimeout(timer); timer = setTimeout(keep, 1200); };
  const hidden = () => document.visibilityState === 'hidden' && timer && keep(); document.addEventListener('visibilitychange', hidden);
  page = () => { closed = true; document.removeEventListener('visibilitychange', hidden); if (timer) keep(); halt(); ed?.destroy(); };
  drawHelp(); if (code) editorPart(); else if (ex.kind === 'predict') predictPart(); else tracePart();

  /** What the tests do, before anything is checked. Hidden ones are only counted. */
  function examples() {
    const seen = ex.tests.filter(t => !t.hide), rest = ex.tests.length - seen.length, io = seen.filter(t => !t.run);
    return h('div', { class: 'examples' }, h('h2', {}, io.length ? 'Examples' : 'Tests'), io.length ? h('div', { class: 'scroller' }, h('table', { class: 'data' }, h('thead', {}, h('tr', {}, h('th', {}, 'You type'), h('th', {}, 'It should print'))), h('tbody', {}, io.map(t => h('tr', {}, h('td', {}, h('pre', {}, [...Object.entries(t.files || {}).map(([f, s]) => `${f} holds:\n${s.trimEnd() || '(nothing)'}`), ...((t.in || []).length > 6 ? [`${Object.keys(t.files || {}).length ? '\nYou type: ' : ''}${t.in.map(x => x || '(an empty line)').join(', ')}`] : (t.in || []).map(x => x || '(an empty line)'))].join('\n') || '(nothing)')), h('td', {}, h('pre', {}, want(t)))))))) : null,
      seen.some(t => t.run) ? h('ul', {}, seen.filter(t => t.run).map(t => h('li', {}, t.want ? [h('code', {}, t.name), ' gives ', h('code', {}, t.want)] : t.name))) : null, h('p', { class: 'muted' }, `Your program is also checked with ${plural(rest, 'hidden test')}, for example with unusual values.${io.some(t => t.has) ? ' You may add your own words to the output.' : ''}`));
  }
  function want(t) { return t.out !== undefined ? t.out.trimEnd() || '(nothing)' : [...(t.has || []), ...Object.entries(t.left || {}).map(([f, s]) => `${f} then holds:\n${s.trimEnd() || '(nothing)'}`)].join('\n') || '(nothing)'; }

  // Programs
  function editorPart() {
    const host = h('div', { class: 'editor' }, h('p', { class: 'muted' }, 'Opening the editor…')), out = h('div', { class: 'console', hidden: true }), problems = h('div', { class: 'problems', 'aria-live': 'polite' }), status = h('p', { class: 'muted', role: 'status' }); let busy = false, run = 0; halt = () => { if (busy) R.stop(); };
    const runB = btn('▶ Run', () => start(), own ? 'primary' : ''), checkB = own ? null : btn('Check my program', () => test(), 'primary'), stopB = btn('Stop', () => { run++; R.stop(); }, '', { hidden: true }), tidy = btn('Tidy', () => { const t = format(ed.text); if (t !== ed.text) ed.text = t; toast('The lines are at the right depth now.'); }), reset = btn('Reset', () => dialog('Start again?', h('p', {}, 'This takes your program away and puts the first version back.'), [['Cancel'], ['Start again', () => { ed.text = ex.start; ed.marks([]); problems.replaceChildren(); out.hidden = true; result.replaceChildren(); keep(); }, 'danger']]));
    const keyRow = h('div', { class: 'symbols', role: 'group', 'aria-label': 'Symbols' }, [['Tab', () => ed.insert('    ')], ...SYMBOLS.map(s => [s, () => ed.insert(s)]), ['Undo', () => ed.undo()], ['Redo', () => ed.redo()]].map(([l, f]) => btn(l, () => ed && f(), 'small', { onpointerdown: e => e.preventDefault(), onmousedown: e => e.preventDefault() })));
    work.replaceChildren(h('h2', { class: 'sr' }, 'Your program'), host, keyRow, h('div', { class: 'row tools' }, checkB, runB, stopB, tidy, reset), status, problems, out, result); for (const b of [runB, checkB, tidy, reset]) if (b) b.disabled = true;
    import('../../vendor/codemirror/editor.min.js').then(({ makeEditor }) => { if (closed) return; host.replaceChildren(); ed = makeEditor(host, { text: saved(ex)?.text ?? ex.start, label: `C# program: ${ex.title}`, onChange: later, onRun: () => start() }); setBusy(false); }).catch(() => host.replaceChildren(h('p', {}, 'The editor could not be opened. Load this page again.')));
    const setBusy = on => { busy = on; for (const b of [runB, checkB, tidy, reset]) if (b) b.disabled = on; stopB.hidden = !on; };
    const line = (n, col) => btn(`Line ${n}`, () => ed.goTo(n, col), 'small');
    const list = (title, l, cls) => (l.length ? h('div', { class: `problem ${cls}` }, h('b', {}, title), h('ul', { class: 'plain' }, l.map(e => h('li', {}, e.line ? line(e.line, e.col) : null, h('span', {}, e.text))))) : null);
    /** Gets C# ready and does one thing with it. Returns undefined if it was stopped or could not start. */
    const using = async f => {
      const my = ++run; setBusy(true); keep(); ed.marks([]); problems.replaceChildren(); result.replaceChildren(); status.textContent = 'Getting C# ready…';
      try { await R.start(x => { if (my === run && x < 1) status.textContent = `Downloading C#, only this once: ${Math.round(x * 100)}%`; }); if (closed || my !== run) return; status.textContent = 'Working…'; const r = await f(() => my === run && !closed); if (my === run) status.textContent = ''; return r; }
      catch (e) { if (closed) return; status.textContent = e.message === 'stopped' ? 'Stopped.' : FAIL[e.message] || FAIL.start; } finally { if (!closed && (my === run || !stopB.hidden)) setBusy(false); }
    };
    const showProblems = (errors, warnings) => { ed.marks([...errors, ...warnings]); problems.replaceChildren(...[errors.length ? list(errors.length === 1 ? 'One error stops the program' : `${errors.length} errors stop the program`, errors.slice(0, 8), 'bad') : null, list(warnings.length === 1 ? 'A warning' : 'Warnings', warnings.slice(0, 5), 'warn')].filter(Boolean)); };
    async function start() {
      if (busy || !ed) return; const text = ed.text, input = [], seed = (Math.random() * 2 ** 31) | 0; out.hidden = true;
      const step = () => using(async mine => {
        const c = input.length ? null : await R.go('compile', { code: text }); if (!mine()) return; if (c) { const all = c.diags.map(compileError); showProblems(all.filter(d => d.error), all.filter(d => !d.error)); if (!c.ok) return; }
        const r = await R.go('run', { input, more: true, files: ex.files || {}, seed, ms: 5000 }); if (mine()) show(r); });
      const show = r => {
        const screen = h('pre', { class: 'screen', tabIndex: 0 }, r.out.map(x => (typeof x === 'string' ? x : h('b', {}, `${x[0]}\n`)))), field = h('input', { type: 'text', 'aria-label': 'Type a line for the program', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
        const changed = Object.entries(r.files || {}).filter(([f, s]) => (ex.files || {})[f] !== s), e = r.error && runError(r.error);
        out.replaceChildren(h('h3', {}, 'Console'), screen.childNodes.length ? screen : h('p', { class: 'muted' }, r.need || e ? '' : 'The program printed nothing.'), ...(r.need ? [h('form', { class: 'ask', onsubmit: ev => { ev.preventDefault(); if (busy) return; input.push(field.value); step(); } }, field, h('button', { type: 'submit', class: 'btn' }, 'Enter')), h('p', { class: 'muted' }, 'The program is waiting for you to type something.')] : []),
          e ? h('div', { class: 'problem bad' }, h('b', {}, e.name ? `The program stopped: ${e.name}` : 'The program was stopped'), h('div', { class: 'row' }, e.line ? line(e.line) : null, h('span', {}, e.text))) : r.need ? '' : h('p', { class: 'muted' }, 'The program has finished.'), ...changed.map(([f, s]) => h('div', {}, h('p', { class: 'muted' }, `The file ${f} now holds:`), pre(s.trimEnd() || '(nothing)'))));
        out.hidden = false; if (e?.line) ed.marks([{ line: e.line, col: 1, endLine: e.line, endCol: 999, error: true, text: e.text }]); if (r.need) field.focus(); else screen.scrollTop = screen.scrollHeight;
      };
      return step();
    }
    async function test() {
      if (busy || !ed) return; out.hidden = true; const text = ed.text, was = saved(ex)?.done, r = await using(mine => K.check(ex, text, async (w, m) => { if (!mine()) throw new Error('stopped'); return R.go(w, m); })); if (!r || closed) return;
      showProblems(r.errors, r.warnings); const right = K.allRight(r), ok = r.tests.filter(t => t.ok).length;
      if (r.tests.length || r.missing) { const o = rec(), n = ex.tests.length, best = r.rules.length ? Math.min(ok, n - 1) : ok; touch({ tries: (o.tries || 0) + 1, best: Math.max(o.best || 0, best), of: n, ...(right && !o.done ? { done: Date.now() } : {}) }); time(); if (right) log(null); await save(); }
      result.replaceChildren(right ? answer('good', `✓ All ${r.tests.length} tests passed.`, was ? '' : 'Solved!') : r.errors.length ? answer('bad', 'The program does not compile yet.', 'Correct the errors above, then check again.') : r.missing ? answer('bad', 'The tests could not start.', r.missing) : r.tests.every(t => t.ok) ? answer('warn', 'The tests pass, but the task asks for something else:') : answer('bad', `${ok} of ${r.tests.length} tests passed.`),
        r.rules.length ? h('ul', {}, r.rules.map(x => h('li', {}, x))) : '', r.tests.length ? h('ul', { class: 'plain tests' }, r.tests.map((t, i) => h('li', { class: t.ok ? 'ok' : 'no' }, h('b', {}, t.ok ? '✓' : '✗', h('span', { class: 'sr' }, t.ok ? ' Passed: ' : ' Failed: ')), h('div', {}, h('span', {}, t.hide ? `Hidden test${t.ok ? '' : `: ${t.tip}`}` : t.name || (t.in?.length ? `Input: ${t.in.map(x => x || '(an empty line)').join(', ')}` : 'The output')), t.ok ? null : h('p', {}, t.hide ? hiddenWhy(t, ex.tests[i].run) : t.why), t.ok || t.hide || !t.got?.trim() ? null : [h('p', { class: 'muted' }, 'Your program printed:'), pre(t.got.trimEnd())], !t.ok && t.line ? line(t.line) : null)))) : '', right ? done() : '');
      drawHelp(); result.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    /** A hidden test says what kind of value it used, but not the expected output. */
    const hiddenWhy = (t, call) => (/^The program (stopped with an error|asked for more input)/.test(t.why) ? t.why : `The ${call ? 'result' : 'output'} is not right for this.`);
  }

  // Predicting output
  function predictPart() {
    const area = h('textarea', { id: 'x-out', class: 'mono', rows: Math.min(8, ex.out.trim().split('\n').length + 1), autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', oninput: () => { touch({ text: area.value.slice(0, K.MAX) }); later(); } }); area.value = saved(ex)?.text || '';
    work.replaceChildren(numbered(ex.code), h('div', { class: 'field' }, h('label', { for: 'x-out' }, 'What does it print? Write each line on its own line.'), area), h('div', { class: 'row' }, btn('Check', async () => {
      if (!area.value.trim()) return toast('Write what the program prints.'); const l = K.checkOutput(ex, area.value), good = l.filter(x => x.ok).length, right = good === l.length, r = rec(); touch({ text: area.value, tries: (r.tries || 0) + 1, best: Math.max(r.best || 0, Math.min(good, l.length)), of: ex.out.trim().split('\n').length, ...(right && !r.done ? { done: Date.now() } : {}) }); time(); log(K.share(ex, l)); await save();
      const mine = area.value.replace(/\n+$/, '').split('\n').length, all = ex.out.trim().split('\n').length;
      result.replaceChildren(right ? answer('good', '✓ That is exactly what it prints.') : answer('bad', `${good} of ${plural(all, 'line')} ${good === 1 ? 'is' : 'are'} right.`, mine !== all ? `The program prints ${plural(all, 'line')}, and you wrote ${mine}.` : ''), right ? '' : h('ul', { class: 'plain tests' }, l.filter((_, i) => i < mine).map((x, i) => h('li', { class: x.ok ? 'ok' : 'no' }, h('b', {}, x.ok ? '✓' : '✗', h('span', { class: 'sr' }, x.ok ? ' Right: ' : ' Wrong: ')), h('div', {}, h('span', {}, `Line ${i + 1}: `, h('code', {}, x.mine || '(empty)')))))), right ? done() : ''); drawHelp();
    }, 'primary')), result);
  }
  // Trace tables
  function tracePart() {
    const label = ex.label || 0, cells = ex.rows.map((row, r) => row.map((v, c) => (r < ex.given || c < label ? null : saved(ex)?.cells?.[r]?.[c] || ''))), fields = [];
    const box = (r, c) => { const e = h('input', { type: 'text', value: cells[r][c], maxlength: '60', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': `${ex.cols[c]}, row ${r + 1}`,
      oninput: () => { cells[r][c] = e.value; e.removeAttribute('aria-invalid'); e.className = ''; touch({ cells: cells.map(x => x.map(y => y || '')) }); later(); },
      onkeydown: k => { if (k.key !== 'Enter') return; k.preventDefault(); const all = fields.flat().filter(Boolean); (all[all.indexOf(e) + 1] || work.querySelector('.btn.primary')).focus(); } }); (fields[r] ||= [])[c] = e; return e; };
    const table = h('table', { class: 'grid mono trace' }, h('thead', {}, h('tr', {}, ex.cols.map(c => h('th', { scope: 'col' }, c)))), h('tbody', {}, ex.rows.map((row, r) => h('tr', {}, row.map((v, c) => h('td', {}, cells[r][c] === null ? v : box(r, c)))))));
    work.replaceChildren(numbered(ex.code), h('div', { class: 'scroller' }, table), h('p', { class: 'muted' }, 'You can leave a box empty if the value is the same as in the row above.'), h('div', { class: 'row' }, btn('Check', async () => {
      if (!cells.flat().some(x => x?.trim())) return toast('Fill in the table first.'); const ok = K.checkTrace(ex, cells), all = fields.flat().filter(Boolean).length, good = fields.flatMap((l, r) => l.map((f, c) => f && ok[r][c])).filter(Boolean).length, right = good === all, o = rec(); fields.forEach((l, r) => l.forEach((f, c) => { if (!f) return; f.className = ok[r][c] ? 'ok' : 'no'; if (ok[r][c]) f.removeAttribute('aria-invalid'); else f.setAttribute('aria-invalid', 'true'); }));
      touch({ cells: cells.map(x => x.map(y => y || '')), tries: (o.tries || 0) + 1, best: Math.max(o.best || 0, good), of: all, ...(right && !o.done ? { done: Date.now() } : {}) }); time(); log(K.share(ex, ok)); await save(); result.replaceChildren(right ? answer('good', '✓ The table is right.') : answer('bad', `${good} of ${all} boxes are right.`, 'The others have a red frame.'), right ? done() : ''); drawHelp();
    }, 'primary')), result);
  }
  function numbered(s) { return h('pre', { class: 'code numbered', tabIndex: 0 }, s.trimEnd().split('\n').map(l => h('span', {}, `${l}\n`))); }
}
