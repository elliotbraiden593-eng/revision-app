// The C# exercises: the list, how one is checked, and what is kept about each. No page in here, so the tests use it too.
import { EXERCISES as A, EXAMPLES as A1 } from '../code/basics.js';
import { EXERCISES as B, EXAMPLES as B1 } from '../code/arrays.js';
import { EXERCISES as D, EXAMPLES as D1 } from '../code/objects.js';
import { EXERCISES as E, EXAMPLES as E1 } from '../code/structures.js';
import { harness, judge, printed, broken, compileError, missingText } from './csharp.js';

export const EXAMPLES = { ...A1, ...B1, ...D1, ...E1 };
export const KINDS = { write: 'Write a program', complete: 'Fill in the gaps', fix: 'Fix the bugs', predict: 'Predict the output', trace: 'Trace table' };
export const AREAS = { basics: 'Basics', algorithms: 'Algorithms', arrays: 'Arrays and lists', sorting: 'Searching and sorting', recursion: 'Recursion', classes: 'Classes and objects', stacks: 'Stacks and queues', linked: 'Linked lists', files: 'Files', structures: 'Data structures', challenges: 'AQA-style challenges' };
export const LEVELS = ['', 'Easy', 'Medium', 'Hard', 'A* challenge'];
const MARKS = [0, 3, 5, 8, 12], MINUTES = [0, 5, 10, 15, 25], order = Object.keys(AREAS);
/** Every exercise, with its topic ('cs:4.2.1.4'), marks and minutes. Easier ones come first inside each area. */
export const EXERCISES = [...A, ...B, ...D, ...E].map((x, i) => ({ ...x, topic: `cs:${x.topic}`, marks: x.kind === 'predict' ? Math.min(5, x.out.trim().split('\n').length + 1) : x.kind === 'trace' ? Math.min(6, x.rows.length - x.given + 1) : MARKS[x.level], minutes: x.kind === 'predict' || x.kind === 'trace' ? 3 + x.level : MINUTES[x.level], i })).sort((a, b) => order.indexOf(a.area) - order.indexOf(b.area) || a.level - b.level || a.i - b.i);
export const byId = Object.fromEntries(EXERCISES.map(x => [x.id, x]));
export const isProgram = ex => !['predict', 'trace'].includes(ex.kind);
export const typeId = ex => `code:${ex.id}`;

// Checking ----------
/** A big program with a menu goes on asking when a test has typed everything. Says so, and shows the start of the output, because the usual texts about endless loops would not help. */
const unfinished = r => (!r.error ? {} : { got: printed(r).replace(/\r/g, '').split('\n').slice(0, 60).join('\n').slice(0, 2500), ...(['time', 'output'].includes(r.error.type) ? { why: 'The program did not end after everything in this test was typed. Maybe a rule works differently from the task, or there is a loop that never ends. Press Run and type the same things to see what happens.' } : {}) });
/** Runs every test. go(what, message) starts the C# runner. Gives { rules, errors, warnings, missing, tests: [{ ok, why, hide, tip, name, in, got }] }. */
export async function check(ex, code, go) {
  const rules = broken(ex, code), c = await go('compile', { code, tests: harness(ex.tests) }), warnings = c.diags.filter(d => !d.error && d.file === 'code').map(compileError);
  if (!c.ok) { const all = c.diags.filter(d => d.error), own = all.filter(d => d.file === 'code'); return own.length ? { rules, warnings, errors: own.map(compileError), tests: [] } : { rules, warnings, errors: [], missing: missingText(all), tests: [] }; }
  const tests = [];
  for (const [i, t] of ex.tests.entries()) { const r = await go('run', { test: t.run ? i : -1, input: t.in || [], more: false, files: t.files || ex.files || {}, ms: 4000 }); tests.push({ ...judge(t, r), ...(ex.exam && !t.run ? unfinished(r) : {}), hide: !!t.hide, tip: t.tip || '', name: t.name || '', in: t.in }); }
  return { rules, errors: [], warnings, tests };
}
/** True if every test passed and no rule is broken. */
export const allRight = r => !r.rules.length && !r.errors.length && !r.missing && r.tests.length > 0 && r.tests.every(t => t.ok);
const flat = s => String(s ?? '').replace(/\r/g, '').split('\n').map(l => l.trimEnd()).join('\n').replace(/\n+$/, '');
/** Compares a predicted output line by line: [{ mine, want, ok }]. */
export function checkOutput(ex, text) { const a = flat(text).split('\n'), b = flat(ex.out).split('\n'); return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => ({ mine: a[i] ?? '', want: b[i] ?? '', ok: a[i] === b[i] })); }
const cell = s => String(s ?? '').trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').replace(/[−–]/g, '-').replace(/^(true|false)$/i, m => m.toLowerCase());
/** Compares a trace table. As in the exam, a cell may stay empty if the value is the same as in the row above. Gives a table of true and false. */
export function checkTrace(ex, cells) { return ex.rows.map((row, r) => row.map((want, c) => r < ex.given || c < (ex.label || 0) || cell(cells[r]?.[c]) === cell(want) || (r > 0 && !cell(cells[r]?.[c]) && cell(want) === cell(ex.rows[r - 1][c])))); }
/** How much of a trace table or of an output is right, from 0 to 1. Cells that were given do not count. */
export const share = (ex, checked) => { const all = ex.kind === 'trace' ? checked.flatMap((row, r) => (r < ex.given ? [] : row.slice(ex.label || 0))) : checked.map(x => x.ok); return all.length ? all.filter(Boolean).length / all.length : 0; };
/** The program of a trace table with a line that prints each row, to prove the answers. */
export const probed = ex => { const l = ex.code.split('\n'), i = l.findIndex(x => x.trim() === ex.probe[0].trim()); if (i < 0) throw new Error(`${ex.id}: the line of the probe is not there`); l.splice(i + 1, 0, ex.probe[1]); return l.join('\n'); };

// What is kept ----------
export const MAX = 40000;
const num = (n, max) => (Number.isFinite(n) ? Math.max(0, Math.min(max, Math.round(n))) : 0);
/** One saved record, with everything unexpected taken out. at: last change, text: the own program or answer, tries: checks, best of: tests passed, hints: how many were opened, shown: when the solution was opened, done: when it was solved, log: the result that went into the statistics. */
export function cleanRecord(x) {
  if (!x || typeof x !== 'object') return null; const T = 8.64e15, o = { at: num(x.at, T) };
  if (typeof x.text === 'string' && x.text.length <= MAX) o.text = x.text;
  if (Array.isArray(x.cells)) o.cells = x.cells.slice(0, 40).map(r => (Array.isArray(r) ? r.slice(0, 12).map(c => String(c ?? '').slice(0, 60)) : []));
  for (const k of ['tries', 'best', 'of', 'hints', 'sec']) if (num(x[k], 1e6)) o[k] = num(x[k], 1e6);
  for (const k of ['shown', 'done', 'log']) if (num(x[k], T)) o[k] = num(x[k], T);
  return o;
}
export function cleanCode(all) { const out = {}; if (all && typeof all === 'object') for (const [id, x] of Object.entries(all)) { const r = /^[a-z0-9]{1,40}$/.test(id) && cleanRecord(x); if (r) out[id] = r; } return out; }
const first = (a, b) => (a && b ? Math.min(a, b) : a || b || 0);
/** The same exercise done on two devices: the newer text, the best result, and the earliest time that it was solved. */
export function mergeRecord(a, b) {
  if (!a || !b) return a || b; const own = x => JSON.stringify([x.text, x.cells]), n = b.at > a.at || (b.at === a.at && own(b) > own(a)) ? b : a, o = { ...n };
  if ((b.best || 0) > (a.best || 0) || (b.best || 0) === (a.best || 0) && (b.of || 0) > (a.of || 0)) { o.best = b.best; o.of = b.of; } else { o.best = a.best; o.of = a.of; }
  for (const k of ['tries', 'hints', 'sec']) o[k] = Math.max(a[k] || 0, b[k] || 0); for (const k of ['shown', 'done', 'log']) o[k] = first(a[k], b[k]); return cleanRecord(o);
}
/** 'done', 'started' or 'new'. */
export const status = r => (r?.done ? 'done' : r && (r.tries || r.text || r.cells) ? 'started' : 'new');
/** The solution can be opened after two checks, or after every hint, or once it is solved. */
export const mayShow = (ex, r) => !!(r?.done || r?.shown || (r?.tries || 0) >= 2 || (r?.hints || 0) >= ex.hints.length);
/** The marks for the statistics: all of them for solving it, a part if the solution was opened first. */
export const score = (ex, r) => (r.done && (!r.shown || r.done <= r.shown) ? ex.marks : r.of ? Math.min(ex.marks - 1, Math.floor(ex.marks * (r.best || 0) / r.of)) : 0);
/** Numbers per area: [{ area, name, done, all }]. */
export const summary = code => Object.entries(AREAS).map(([area, name]) => { const l = EXERCISES.filter(x => x.area === area); return { area, name, all: l.length, done: l.filter(x => code[x.id]?.done).length }; });
/** What to do next: something started, or the easiest one that is new, from topics that were taught if possible. */
export function nextUp(code, taught = () => true, after) {
  const left = EXERCISES.filter(x => !code[x.id]?.done && !code[x.id]?.shown && x.id !== after), here = after && byId[after];
  if (here) { const same = left.filter(x => x.area === here.area && x.level >= here.level); if (same.length) return same[0]; }
  const begun = left.filter(x => code[x.id]?.tries).sort((a, b) => code[b.id].at - code[a.id].at)[0]; if (begun && !after) return begun;
  const pool = left.filter(x => taught(x.topic)), l = pool.length ? pool : left, low = Math.min(...l.map(x => x.level)); return l.find(x => x.level === low) || null;
}
