// Protects the question bank. tests/bank.json holds the id of every question and a fingerprint of what it asks, how it is
// marked and what the right answer is, for three sets of numbers. This check fails if a question is missing or has changed.
//   node tests/bank.mjs         compare the app with the record
//   node tests/bank.mjs --add   add new questions to the record. It never changes or removes an old one.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { cpus } from 'node:os';
import { CATALOGUE, TYPES, TOPICS, build } from '../js/core/registry.js';
import { PART } from '../js/core/split.js';

const FILE = new URL('./bank.json', import.meta.url), SEEDS = [1, 2, 3];
// The wording of a worked solution may be improved, so it is not part of the fingerprint. The marks are.
const LOOSE = new Set(['solution', 'markScheme', 'work', 'env', 'at', 'solutionDiagram', 'solutionSvg', 'sd', 'attempts']);
// Questions that moved to a topic of their own when a specification point was split (js/core/split.js). Their fingerprints were made with the older topic, so they are compared with it: only the topic may differ.
const WAS = { 'pu7_3-inflect': 'pure:7.3', 'stats-w-approxok': 'stats:4.3', 'as-error': 'stats:4.3', 'rf4_3-conditions': 'stats:4.3', 'ra2_9-series': 'further:2.9' }, home = c => (Object.hasOwn(PART, c.typeId) ? WAS[c.typeId] || PART[c.typeId].slice(0, -1) : c.topic);
const key = c => `${c.typeId}|${c.variantId}|${c.contextId}`;
function print(c) {
  const h = createHash('sha256').update(`${home(c)}|${c.subject}|${c.level}|${c.marks}|${c.theory}|`), proof = c.typeId.includes('-w-');
  for (const seed of SEEDS) {
    const q = build(c.typeId, c.variantId, c.contextId, seed); if (q && home(c) !== c.topic) { q.topic = home(c); q.ref = TOPICS[q.topic].ref; }
    // The model answer of a written proof is made from its mark scheme.
    h.update(q ? JSON.stringify(q, (k, v) => (LOOSE.has(k) || (proof && k === 'model') ? undefined : typeof v === 'function' ? String(v) : v)) + q.markScheme.map(m => `${m.part}${m.code}`).join(' ') : 'none');
  }
  return h.digest('hex').slice(0, 12);
}

if (!isMainThread) {
  const { i, n } = workerData;
  parentPort.postMessage(CATALOGUE.filter((_, k) => k % n === i).map(c => [key(c), print(c)]));
} else {
  const n = Math.max(2, Math.min(4, cpus().length));
  const parts = await Promise.all(Array.from({ length: n }, (_, i) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: { i, n } }).on('message', ok).on('error', no))));
  const now = new Map(parts.flat()), add = process.argv.includes('--add');
  const old = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')).questions : {};
  const gone = Object.keys(old).filter(k => !now.has(k)), changed = Object.keys(old).filter(k => now.has(k) && now.get(k) !== old[k]), fresh = [...now.keys()].filter(k => !Object.hasOwn(old, k));
  const twice = CATALOGUE.length - now.size;
  console.log(`Question bank: ${now.size} questions in ${TYPES.length} types. Record: ${Object.keys(old).length}. Missing ${gone.length}, changed ${changed.length}, new ${fresh.length}, ids used twice ${twice}.`);
  for (const [name, list] of [['missing', gone], ['changed', changed]]) for (const k of list.slice(0, 20)) console.log(`  ${name}: ${k}`);
  if (add && fresh.length) {
    const all = { ...old, ...Object.fromEntries(fresh.map(k => [k, now.get(k)])) };
    writeFileSync(FILE, `{"questions":{\n${Object.keys(all).sort().map(k => `${JSON.stringify(k)}:"${all[k]}"`).join(',\n')}\n}}\n`); console.log(`  added ${fresh.length} to the record`);
  } else if (fresh.length) console.log('  New questions are not in the record yet: run "node tests/bank.mjs --add".');
  if (gone.length || changed.length || twice || (fresh.length && !add)) process.exitCode = 1;
}
