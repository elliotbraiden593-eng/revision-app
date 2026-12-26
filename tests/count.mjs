// The real question count. Changing only the numbers never adds to any figure here.
import { TYPES, CATALOGUE, SUBJECTS, LEVELS, build } from '../js/core/registry.js';
const shape = s => s.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/[-+]?\d+(\.\d+)?/g, '#').replace(/\s+/g, ' ');
const by = Object.fromEntries(Object.keys(SUBJECTS).map(k => [k, { types: 0, variants: 0, distinct: 0, levels: [0, 0, 0, 0, 0] }])), seen = new Map(); let clash = 0;
for (const t of TYPES) { by[t.subject].types++; by[t.subject].variants += t.variants.length; }
for (const c of CATALOGUE) { const q = build(c.typeId, c.variantId, c.contextId, 5), k = q.solution.join('|').length && shape(q.stem + '|' + q.parts.map(p => p.prompt).join('|')) + c.typeId + c.variantId; if (seen.has(k)) { clash++; console.log('same wording:', c.typeId, c.variantId, c.contextId, seen.get(k)); } seen.set(k, c.contextId); by[c.subject].distinct++; by[c.subject].levels[c.level]++; }
const sum = k => Object.values(by).reduce((s, x) => s + x[k], 0), row = (n, x) => `${n.padEnd(18)}${String(x.types).padStart(7)}${String(x.variants).padStart(12)}${String(x.distinct).padStart(11)}   ${LEVELS.slice(1).map((l, i) => `${l} ${x.levels[i + 1]}`).join(', ')}`;
console.log(`${'Subject'.padEnd(18)}  Types  Structures   Distinct   Levels (distinct)`); for (const [k, x] of Object.entries(by)) console.log(row(SUBJECTS[k].name, x));
console.log(row('Total', { types: sum('types'), variants: sum('variants'), distinct: sum('distinct'), levels: [0, 1, 2, 3, 4].map(i => Object.values(by).reduce((s, x) => s + x.levels[i], 0)) }));
console.log('Types: different tasks. Structures: types x structural variants. Distinct: structures x contexts with different wording.'); process.exitCode = clash ? 1 : 0;
