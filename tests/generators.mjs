// Runs every generator variant on 200 seeds. Usage: node tests/generators.mjs [shard] [shards] [outfile]
import { writeFileSync } from 'node:fs';
import katex from '../vendor/katex/katex.mjs';
import { TYPES, TOPICS, build } from '../js/core/registry.js';
import { mark } from '../js/core/marking.js';
const [shard = 0, shards = 1, out] = process.argv.slice(2), SEEDS = 200;
const jobs = TYPES.flatMap(t => t.variants.map(v => [t, v])).filter((_, i) => i % shards === +shard), fails = [], cases = [], rows = [];
const typed = a => ({ number: () => (a.exact ? (a.value < 0 ? '-' : '') + Math.abs(a.value).toPrecision(15) : String(Number(a.value.toPrecision(3)))), complex: () => a.values.map(z => `${z[0]}+(${z[1]})i`).join(', '), equation: () => a.value, ineq: () => `${a.variable} ${a.op} ${a.value}`, bits: () => a.value, choice: () => a.correct }[a.kind]?.());
const wrong = a => ({ number: () => String(Number((a.value * 1.07 + 0.31).toPrecision(4))), complex: () => a.values.map(z => `${z[0] + 1}+(${z[1]})i`).join(','), equation: () => a.value.split('=')[0] + '=' + `(${a.value.split('=')[1]})+1`, ineq: () => `${a.variable} ${a.op === '>' ? '<' : '>'} ${a.value}`, bits: () => a.value.replace(/.$/, c => 1 - c), choice: () => (a.correct + 1) % a.options.length }[a.kind]?.());
for (const [t, v] of jobs) {
  const bad = m => fails.push(`${t.id}/${v.id}: ${m}`), texts = new Set(), fixed = t.theory && t.variants.length && (v.contexts || t.contexts).length === 1; let worst = 0;
  for (let seed = 1; seed <= SEEDS; seed++) {
    const ctxs = v.contexts || t.contexts, cx = ctxs[seed % ctxs.length], q = build(t.id, v.id, cx, seed);
    if (!q) { bad(`seed ${seed}: no question passed its check`); continue; }
    worst = Math.max(worst, q.attempts); texts.add(q.stem + q.parts.map(p => p.prompt + (p.answer.options || []).slice().sort().join()).join() + (q.diagram || ''));
    if (JSON.stringify(q) !== JSON.stringify(build(t.id, v.id, cx, seed))) bad(`seed ${seed}: not repeatable`);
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
    const all = [q.stem, ...q.parts.flatMap(p => [p.prompt, ...(p.answer.options || []), p.answer.model || '']), ...q.hints, ...q.solution, ...q.markScheme.map(m => m.text), q.mistake].map(s => s.replace(/<svg[\s\S]*?<\/svg>/g, ''));
    for (const s of all) {
      const bits = s.split('$'); if (!/<pre/.test(s) && bits.length % 2 === 0) bad(`seed ${seed}: unmatched $ in "${s.slice(0, 90)}"`);
      if (!/<pre class="code"/.test(s)) bits.forEach((x, i) => { if (i % 2) { if (seed <= 40) try { katex.renderToString(x, { throwOnError: true, strict: 'error' }); } catch (e) { bad(`seed ${seed}: KaTeX "${x}" ${e.message.slice(0, 80)}`); } } });
      // Ugly numbers: long decimals in anything shown to the reader (exact binary fractions are allowed in CS)
      if (t.subject !== 'cs' && (s.match(/\d+\.\d+/g) || []).some(x => x.replace('.', '').replace(/^0+/, '').length > 4 && x.split('.')[1].length > 2)) bad(`seed ${seed}: ugly number in "${s.slice(0, 110)}"`);
      if (t.subject === 'cs' && !q.rawText && /\d\.\d{9,}/.test(s)) bad(`seed ${seed}: ugly number in "${s.slice(0, 110)}"`);
      if (/1\\pi|\b1[xyi]\b|\+ -|- -|\d e[-+]\d/.test(s.replace(/<[^>]+>/g, '')) && !/<pre/.test(s)) { const m = s.match(/(?<![\d}.])1\\pi|(?<![\d.])1[xyi]\b|\+ -|- -/); if (m) bad(`seed ${seed}: untidy "${m[0]}" in "${s.slice(0, 120)}"`); }
    }
    if (!t.theory) cases.push({ type: t.id, variant: v.id, seed, params: q.params, answers: q.parts.map(p => { const a = p.answer; return { kind: a.kind, value: a.value, values: a.values, op: a.op, choice: a.kind === 'choice' ? a.options[a.correct] : undefined }; }) });
  }
  if (!fixed && texts.size < 12) bad(`only ${texts.size} different questions from ${SEEDS} seeds`);
  rows.push(`${(t.id + '/' + v.id).padEnd(26)} ${SEEDS} seeds  ${String(texts.size).padStart(3)} different`);
}
if (out) writeFileSync(out, JSON.stringify({ cases, rows, fails, variants: jobs.length }));
else { console.log(rows.join('\n')); console.log([...new Set(fails)].slice(0, 40).join('\n')); console.log(`${jobs.length} variants, ${fails.length} failures`); }
process.exitCode = fails.length ? 1 : 0;
