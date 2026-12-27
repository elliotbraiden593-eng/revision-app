// Runs every generator variant on 200 seeds. Usage: node tests/generators.mjs [shard] [shards] [outfile]
import { writeFileSync } from 'node:fs';
import katex from '../vendor/katex/katex.js';
import { TYPES, TOPICS, build } from '../js/core/registry.js';
import { mark } from '../js/core/marking.js';
// The app's security policy blocks code made from strings, so the tests block it too.
globalThis.Function = globalThis.eval = () => { throw new Error('code made from a string is blocked in the app'); };
const [shard = 0, shards = 1, out, only = ''] = process.argv.slice(2), SEEDS = 200;
const jobs = TYPES.filter(t => t.id.startsWith(only)).flatMap(t => t.variants.map(v => [t, v])).filter((_, i) => i % shards === +shard), fails = [], cases = [], rows = [];
const one = (a, v) => (a.exact ? v.toPrecision(15) : String(Number(v.toPrecision(Math.max(3, a.sf?.[0] || 3))))).replace(/e([-+]\d+)/, '*10^($1)').replace('^(+', '^(');
const typed = a => ({ number: () => (a.exact ? ((a.value < 0 ? '-' : '') + Math.abs(a.value).toPrecision(15)).replace(/e\+?(-?\d+)/, '*10^($1)') : String(Number(a.value.toPrecision(Math.max(3, a.sf?.[0] || 3))))), complex: () => a.values.map(z => `${z[0]}+(${z[1]})i`).join(', '), equation: () => a.value, ineq: () => `${a.variable} ${a.op} ${a.value}`, bits: () => a.value, choice: () => a.correct, expr: () => a.value + (a.plusC ? ' + c' : ''), set: () => a.values.map(v => one(a, v)).join(', '), list: () => a.values.map(v => one(a, v)).join(', '), region: () => a.value, text: () => a.value, bool: () => a.value }[a.kind]?.());
// A clearly wrong value, never close to the right one
const off = v => { const w = v * 1.07 + 0.31; return Math.abs(w - v) < 0.03 * Math.abs(v) ? w + 1 : w; };
const wrong = a => ({ number: () => String(Number(off(a.value).toPrecision(4))), complex: () => a.values.map(z => `${z[0] + 1}+(${z[1]})i`).join(','), equation: () => a.value.split('=')[0] + '=' + `(${a.value.split('=')[1]})+1`, ineq: () => `${a.variable} ${a.op === '>' ? '<' : '>'} ${a.value}`, bits: () => a.value.replace(/.$/, c => 1 - c), choice: () => (a.correct + 1) % a.options.length, expr: () => `(${a.value})*1.1+${a.vars[0]}/7` + (a.plusC ? ' + c' : ''), set: () => a.values.map(v => one(a, v * 1.13 + 0.37)).join(', '), list: () => a.values.map(v => one(a, v * 1.13 + 0.37)).join(', '), region: () => `${a.variable} > ${a.ends[0] + 0.5}`, text: () => a.value + 'Z', bool: () => `!(${a.value})` }[a.kind]?.());
// SQL in questions is run on a real SQLite database. setup builds the tables; query must give rows.
import { DatabaseSync } from 'node:sqlite';
const sqlCheck = ({ setup, query, rows, then }) => { const db = new DatabaseSync(':memory:'); try { db.exec(setup); let got; if (then) { db.exec(query); got = db.prepare(then).all(); } else got = db.prepare(query).all(); got = got.map(r => Object.values(r)); return JSON.stringify(got) === JSON.stringify(rows) ? '' : `SQL gave ${JSON.stringify(got).slice(0, 120)}, expected ${JSON.stringify(rows).slice(0, 120)}`; } catch (e) { return 'SQL error: ' + e.message; } finally { db.close(); } };
let sqlRuns = 0;
const corrupt = a => ({ number: () => ({ ...a, value: off(a.value) }), complex: () => ({ ...a, values: a.values.map((z, i) => (i ? z : [z[0] + 1, z[1]])) }), equation: () => ({ ...a, value: `${a.value} + 1.7` }), expr: () => ({ ...a, value: `(${a.value})*1.1+${a.vars[0]}/7` }), set: () => ({ ...a, values: a.values.map((v, i) => (i ? v : v * 1.13 + 0.37)) }), list: () => ({ ...a, values: a.values.map((v, i) => (i === a.values.length - 1 ? v * 1.13 + 0.37 : v)) }), region: () => ({ ...a, value: `${a.variable} > ${a.ends[0] + 0.5}` }), text: () => ({ ...a, value: a.value + 'Z' }), bool: () => ({ ...a, value: `!(${a.value})` }), bits: () => ({ ...a, value: a.value.replace(/.$/, c => 1 - c) }), choice: () => ({ ...a, correct: (a.correct + 1) % a.options.length }) }[a.kind]?.());
const drawn = new Set(); // formulas that KaTeX has already drawn without an error
for (const [t, v] of jobs) {
  const bad = m => fails.push(`${t.id}/${v.id}: ${m}`), texts = new Set(), fixed = t.theory && t.variants.length && (v.contexts || t.contexts).length === 1; let worst = 0;
  for (let seed = 1; seed <= (t.fixed ? 1 : SEEDS); seed++) {
    const ctxs = v.contexts || t.contexts, cx = ctxs[seed % ctxs.length]; let q; try { q = build(t.id, v.id, cx, seed); } catch (e) { bad(`seed ${seed}: crashed, ${e.message} ${(e.stack.match(/topics\/[^)]*/) || [''])[0]}`); continue; }
    if (!q) { bad(`seed ${seed}: no question passed its check`); continue; }
    worst = Math.max(worst, q.attempts); texts.add(q.stem + JSON.stringify(q.parts.map(p => p.answer.value ?? p.answer.values ?? '')) + q.parts.map(p => p.prompt + (p.answer.options || []).slice().sort().join()).join() + (q.diagram || ''));
    if (JSON.stringify(q) !== JSON.stringify(build(t.id, v.id, cx, seed))) bad(`seed ${seed}: not repeatable`);
    // Corrupt each answer in turn: the second method must notice every one.
    if (q.check && !t.theory && seed <= 25) q.parts.forEach((p, i) => { const m = corrupt(p.answer); if (!m) return; const c = { ...q, parts: q.parts.map((x, j) => (j === i ? { ...x, answer: m } : x)) }; let ok; try { ok = t.verify(c); } catch { ok = false; } if (ok) bad(`part ${i}: the second method does not notice a wrong answer`); });
    if (!t.theory && !t.verify) bad('has no second method'); if (t.theory && !q.parts.some(p => p.answer.kind === 'self')) bad('marked as written but has nothing to self-mark');
    if (q.sql) for (const x of [].concat(q.sql)) { const e = sqlCheck(x); if (e) bad(`seed ${seed}: ${e}`); sqlRuns++; }
    if (q.marks !== v.marks) bad(`seed ${seed}: ${q.marks} marks but declared ${v.marks}`);
    if (q.hints.length !== 3) bad('needs 3 hints'); if (!q.mistake || !q.solution.length || !TOPICS[q.topic] || !q.minutes) bad('missing field');
    q.parts.forEach((p, i) => {
      if (q.markScheme.filter(m => m.part === i).length !== p.marks) bad(`part ${i}: mark scheme does not add up`);
      const a = p.answer; if (a.kind === 'self') return;
      if (a.kind === 'choice' && (a.correct < 0 || new Set(a.options).size !== a.options.length)) bad(`seed ${seed}: bad options`);
      if (a.kind === 'number' && !Number.isFinite(a.value)) bad(`seed ${seed}: impossible value`);
      const r = mark(a, typed(a)); if (!r.ok) bad(`seed ${seed}: right answer "${typed(a)}" marked wrong ${JSON.stringify(a)} ${r.error || r.note || ''}`);
      if (mark(a, wrong(a)).ok) bad(`seed ${seed}: wrong answer "${wrong(a)}" marked right ${JSON.stringify(a)}`);
    });
    const all = [q.stem, ...q.parts.flatMap(p => [p.prompt, ...(p.answer.options || []), p.answer.model || '']), ...q.hints, ...q.solution, ...q.markScheme.flatMap(m => (m.note ? [m.text, m.note] : [m.text])), q.mistake].map(s => s.replace(/<svg[\s\S]*?<\/svg>/g, ''));
    for (const s of all) {
      const bits = s.split('$'); if (!/<pre/.test(s) && bits.length % 2 === 0) bad(`seed ${seed}: unmatched $ in "${s.slice(0, 90)}"`);
      if (!/<pre class="code"/.test(s)) bits.forEach((x, i) => { if (i % 2) { if (seed <= 40 && !drawn.has(x)) try { katex.renderToString(x, { throwOnError: true, strict: 'error' }); drawn.add(x); } catch (e) { bad(`seed ${seed}: KaTeX "${x}" ${e.message.slice(0, 80)}`); } } });
      // Ugly numbers: long decimals in anything shown to the reader (exact binary fractions are allowed in CS)
      if (t.subject !== 'cs' && (s.match(/\d+\.\d+/g) || []).some(x => x.replace('.', '').replace(/^0+/, '').length > 4 && x.split('.')[1].length > 2)) bad(`seed ${seed}: ugly number in "${s.slice(0, 110)}"`);
      if (t.subject === 'cs' && !q.rawText && /\d\.\d{9,}/.test(s)) bad(`seed ${seed}: ugly number in "${s.slice(0, 110)}"`);
      if (/1\\pi|\b1[xyi]\b|\+ -|- -|\d e[-+]\d/.test(s.replace(/<[^>]+>/g, '')) && !/<pre/.test(s)) { const m = s.match(/(?<![\d}.])1\\pi|(?<![\d.])1[xyi]\b|\+ -|- -/); if (m) bad(`seed ${seed}: untidy "${m[0]}" in "${s.slice(0, 120)}"`); }
    }
    if (!t.theory && !q.check) cases.push({ type: t.id, variant: v.id, seed, params: q.params, answers: q.parts.map(p => { const a = p.answer; return { kind: a.kind, value: a.value, values: a.values, op: a.op, choice: a.kind === 'choice' ? a.options[a.correct] : undefined }; }) });
  }
  if (!fixed && !t.fixed && texts.size < (t.few || 12)) bad(`only ${texts.size} different questions from ${SEEDS} seeds`);
  rows.push(`${(t.id + '/' + v.id).padEnd(26)} ${t.fixed ? 1 : SEEDS} seeds  ${String(texts.size).padStart(3)} different`);
}
if (out) writeFileSync(out, JSON.stringify({ cases, rows, fails, variants: jobs.length, sqlRuns, built: jobs.reduce((n, [t]) => n + (t.fixed ? 1 : SEEDS), 0) }));
else { console.log(rows.join('\n')); const few = {}; console.log([...new Set(fails)].filter(f => (few[f.split(':')[0]] = (few[f.split(':')[0]] || 0) + 1) <= 2).slice(0, 80).join('\n')); console.log(`${jobs.length} variants, ${fails.length} failures`); }
process.exitCode = fails.length ? 1 : 0;
