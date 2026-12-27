// Proves every C# exercise by running it with the real runner, the one that the app uses.
// Without arguments it starts itself four times, each with a part of the exercises.
import { spawn } from 'node:child_process'; import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
import * as K from '../js/core/code.js'; import { TOPICS } from '../js/core/registry.js'; import { printed, broken, format, runError } from '../js/core/csharp.js';
const arg = process.argv[2] || '', PARTS = 4, one = /^\d$/.test(arg), only = arg && !one ? arg.split(',') : null;
if (one) { const fails = await part(+arg); for (const f of fails) console.log('  ' + f); process.exit(fails.length ? 1 : 0); }
if (only) { const fails = await part(-1); fails.forEach(f => console.log('  ' + f)); console.log(fails.length ? `${fails.length} problems` : 'ok'); process.exit(fails.length ? 1 : 0); }
const fails = lists(), res = await Promise.all(Array.from({ length: PARTS }, (_, i) => new Promise(done => { const p = spawn('node', [fileURLToPath(import.meta.url), i]); let o = ''; p.stdout.on('data', d => (o += d)); p.stderr.on('data', d => (o += d)); p.on('close', c => done([c, o])); })));
for (const [c, o] of res) if (c) fails.push(...(o.trim().split('\n').map(x => x.trim())));
const n = k => K.EXERCISES.filter(k).length;
console.log(`C# exercises: ${K.EXERCISES.length} (${Object.keys(K.KINDS).map(k => `${n(x => x.kind === k)} ${k}`).join(', ')}), ${K.EXERCISES.reduce((a, x) => a + (x.tests?.length || 0), 0)} tests and ${Object.keys(K.EXAMPLES).length} worked examples run with the C# of the app: ${fails.length} problems`); for (const f of fails.slice(0, 40)) console.log('  ' + f); process.exit(fails.length ? 1 : 0);

/** The things that can be seen without running anything. */
function lists() {
  const bad = [], ids = new Set(), topics = new Set(Object.keys(TOPICS)), need = { write: ['start', 'sol', 'tests'], complete: ['start', 'sol', 'tests'], fix: ['start', 'sol', 'tests'], predict: ['code', 'out'], trace: ['code', 'cols', 'rows', 'probe'] };
  for (const x of K.EXERCISES) {
    const no = t => bad.push(`${x.id}: ${t}`); if (ids.has(x.id)) no('this id is there twice'); ids.add(x.id); if (!/^[a-z0-9]+$/.test(x.id)) no('bad id'); if (!topics.has(x.topic)) no(`no topic ${x.topic}`); if (!K.KINDS[x.kind] || !K.AREAS[x.area] || !K.LEVELS[x.level]) no('bad kind, area or level');
    for (const k of [...need[x.kind], 'title', 'task', 'note']) if (!x[k]) no(`no ${k}`); if (x.hints?.length !== 3) no('should have 3 hints');
    if (x.tests) { if (x.tests.filter(t => !t.hide).length < 1 || x.tests.filter(t => t.hide).length < 1) no('needs tests that are shown and tests that are hidden'); if (x.tests.some(t => t.hide && !t.tip)) no('a hidden test needs a tip'); if (format(x.sol) !== x.sol) no('the solution is not tidy'); if (format(x.start) !== x.start) no('the start is not tidy'); if (x.kind === 'complete' && !x.start.includes('____')) no('no gaps'); }
    if (x.code && format(x.code) !== x.code) no('the program is not tidy'); if (x.rows?.some(r => r.length !== x.cols.length)) no('a row has the wrong length');
  }
  for (const a of Object.keys(K.AREAS)) { if (!K.EXAMPLES[a]) bad.push(`no worked example for ${a}`); if (!K.EXERCISES.some(x => x.area === a)) bad.push(`no exercises for ${a}`); } return bad;
}
async function part(i) {
  const { boot } = await import('../js/run/boot.js'), P = await boot(async u => new Response(readFileSync(/^file:/.test(u) ? fileURLToPath(u) : u))), bad = [];
  const go = async (what, m) => JSON.parse(what === 'compile' ? P.Compile(m.code, m.tests || '') : P.Run(m.test ?? -1, JSON.stringify(m.input || []), false, JSON.stringify(m.files || {}), m.ms || 4000, m.seed || 1));
  const show = r => r.errors.length ? r.errors.map(e => `line ${e.line} ${e.id} ${e.text}`).join(' / ') : r.missing || [...r.rules, ...r.tests.filter(t => !t.ok).map((t, n) => `${t.name || JSON.stringify(t.in) || n}: ${t.why}`)].join(' / ');
  const output = async (id, code, input, want, files) => { const c = await go('compile', { code }); if (!c.ok) return bad.push(`${id}: does not compile: ${c.diags.filter(d => d.error).map(d => `${d.line} ${d.text}`).join(' / ')}`); if (c.diags.length) bad.push(`${id}: warning ${c.diags[0].id} ${c.diags[0].text}`); const r = await go('run', { input, files }); if (r.error) bad.push(`${id}: ${r.error.type} ${r.error.text} ${runError(r.error).text}`); const out = printed(r).replace(/\r/g, '').trimEnd(); if (want !== null && out !== want.trimEnd()) bad.push(`${id}: prints ${JSON.stringify(out)}, not ${JSON.stringify(want)}`); return out; };
  const mine = K.EXERCISES.filter((x, n) => (only ? only.includes(x.id) : n % PARTS === i));
  for (const x of mine) {
    if (x.kind === 'predict') await output(x.id, x.code, [], x.out);
    else if (x.kind === 'trace') { await output(x.id, x.code, [], null); const got = (await output(x.id, K.probed(x), [], null) || '').split('\n').filter(l => l.includes('|')).join('\n'), want = x.rows.map(r => r.join('|')).join('\n'); if (got !== want) bad.push(`${x.id}: the table is\n${got}\nnot\n${want}`); }
    else {
      const r = await K.check(x, x.sol, go); if (!K.allRight(r)) bad.push(`${x.id}: the solution fails: ${show(r)}`); if (r.warnings.length) bad.push(`${x.id}: the solution has a warning: ${r.warnings[0].id} ${r.warnings[0].text}`);
      const s = await K.check(x, x.start, (w, m) => go(w, { ...m, ms: 700 })); if (K.allRight(s)) bad.push(`${x.id}: the start already passes`); if (x.kind !== 'complete' && s.errors.length) bad.push(`${x.id}: the start does not compile: ${show(s)}`); if (x.kind === 'fix' && broken(x, x.start).some(m => !/Repair/.test(m)) && s.tests.every(t => t.ok)) bad.push(`${x.id}: only a rule fails`); if (process.env.SHOW) console.log(x.id, '|', show(s).slice(0, 600));
      if (s.tests.some(t => /undefined|System\.Object|TestFailed/.test(t.why))) bad.push(`${x.id}: strange text: ${show(s)}`);
    }
  }
  // The parts of a console program that a browser does not have: pausing, keys, colours, ending the program; and money and dates as in the UK.
  const own = [['pause', 'Console.WriteLine(1);\nConsole.ReadKey();', [], '1'], ['key', 'char k = Console.ReadKey().KeyChar;\nif (Console.ReadKey(true).Key == ConsoleKey.Y) Console.WriteLine(k);', ['q', 'y'], 'q'], ['colour', 'Console.ForegroundColor = ConsoleColor.Red;\nConsole.Clear();\nConsole.CursorLeft += 3;\nConsole.WriteLine(Console.CursorLeft);\nConsole.ResetColor();', [], '3'], ['exit', 'try { Console.WriteLine(1); Environment.Exit(1); }\ncatch (Exception) { Console.WriteLine(2); }\nConsole.WriteLine(3);', [], '1'], ['uk', 'Console.WriteLine($"{-3.5:C} {new DateTime(2027, 6, 9).ToShortDateString()} {0.5:P0} {1234567.891:N2}");', [], '-£3.50 09/06/2027 50% 1,234,567.89'], ['own class', 'Random r = new Random();\nConsole.WriteLine(r.Next());\n}\nclass Random { public int Next() { return 4; }', [], '4']];
  if (!only && i === 0) for (const [id, body, input, want] of own) await output(`console: ${id}`, `class Program\n{\nstatic void Main()\n{\n${body}\n}\n}\n`, input, want);
  if (!only) for (const [a, x] of Object.entries(K.EXAMPLES).filter((_, n) => n % PARTS === i)) await output(`example ${a}`, x.code, x.in, x.out);
  return bad;
}
