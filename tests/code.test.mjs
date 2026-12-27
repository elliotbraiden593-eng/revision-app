import test from 'node:test'; import assert from 'node:assert/strict';
import * as K from '../js/core/code.js'; import { TOPICS } from '../js/core/registry.js';
import { judge, printed, format, bare, broken, compileError, runError, missingText, harness } from '../js/core/csharp.js';
const ran = (out, x = {}) => ({ out: [out], error: null, ended: false, files: {}, ...x }), ok = (t, out, x) => judge(t, ran(out, x)).ok;

test('C#: comparing output', () => {
  const t = { out: '1\n2\n' }; for (const s of ['1\n2\n', '1\r\n2', '1  \n2\n\n\n']) assert.ok(ok(t, s), JSON.stringify(s)); for (const s of ['1\n', '1\n2\n3', '', '12', '2\n1', '1\n\n2']) assert.ok(!ok(t, s), JSON.stringify(s));
  assert.match(judge(t, ran('1\n3')).why, /Line 2 is “3”, but it should be “2”/); assert.match(judge(t, ran('')).why, /Nothing was printed/); assert.match(judge(t, ran('1')).why, /Line 2 is missing/);
});
test('C#: looking for words in the output', () => {
  const t = { has: ['25'] }; for (const s of ['25', 'The answer is 25.', 'x=25', '25 cm', '£25']) assert.ok(ok(t, s), s); for (const s of ['125', '256', '2.5', '25.5', '-25', '0.25', '']) assert.ok(!ok(t, s), s);
  assert.ok(ok({ has: ['Even'] }, 'even number')); assert.ok(!ok({ has: ['Yes'], not: ['No'] }, 'Yes No')); assert.ok(ok({ has: ['Yes'], not: ['No'] }, 'Yes, that is not now')); assert.ok(ok({ has: ['3', '1'] }, '3 then 1')); assert.ok(!ok({ has: ['3', '1'] }, '1 then 3'));
  assert.equal(printed({ out: ['Name: ', ['5'], 'Hello'] }), 'Name: Hello', 'typed lines do not count as output'); assert.ok(!judge({ has: ['5'] }, { out: ['Number: ', ['5']], error: null, files: {} }).ok);
});
test('C#: files after the program', () => { const t = { left: { 'a.txt': 'x\ny\n' } }; assert.ok(ok(t, '', { files: { 'a.txt': 'x\r\ny' } })); assert.match(judge(t, ran('')).why, /should make the file a\.txt/); assert.match(judge(t, ran('', { files: { 'a.txt': 'x' } })).why, /holds “x”/); });
test('C#: errors in plain words', () => {
  assert.match(judge({ out: '1' }, ran('', { error: { type: 'IndexOutOfRangeException', text: '', line: 7 } })).why, /position/); assert.equal(judge({ run: 'x' }, ran('', { error: { type: 'TestFailed', text: 'F(1) gave 2' } })).why, 'F(1) gave 2'); assert.ok(judge({ run: 'x' }, ran('')).ok);
  const d = (id, text) => compileError({ id, text, line: 3, col: 5, endLine: 3, endCol: 9, error: true, file: 'code' }); assert.match(d('CS1002', '; expected').text, /semicolon/); assert.match(d('CS0103', "The name 'numbr' does not exist in the current context").text, /“numbr”/); assert.match(d('CS0103', "The name '____' does not exist in the current context").text, /gap is still open/); assert.match(d('CS0029', "Cannot implicitly convert type 'string' to 'int'").text, /int\.Parse/); assert.equal(d('CS9999', 'Odd thing').text, 'Odd thing.'); assert.deepEqual([d('CS1002', '').line, d('CS1002', '').endCol], [3, 9]);
  for (const t of ['time', 'stack', 'memory', 'output', 'crash', 'NullReferenceException']) assert.ok(runError({ type: t, text: '', line: 1 }).text.length > 20, t); assert.match(runError({ type: 'MyException', text: 'boom', line: 1 }).text, /MyException: boom/); assert.match(missingText([{ file: 'tests', id: 'CS0246', text: "The type or namespace name 'Account' could not be found" }]), /“Account”/);
});
test('C#: rules look at the code, not at comments and texts', () => { const ex = { must: [['\\bfor\\b', 'loop']], not: [['Array\\.Sort', 'sort']] }; assert.deepEqual(broken(ex, '// for\nstring s = "Array.Sort for";'), ['loop']); assert.deepEqual(broken(ex, 'for (;;) { } /* Array.Sort */'), []); assert.deepEqual(broken(ex, 'for (;;) Array.Sort(a);'), ['sort']); assert.ok(!/x/.test(bare("'x' + \"x\" + @\"x\"\"x\""))); });
test('C#: tidying keeps the program and gives the right depth', () => {
  assert.equal(format('class A\n{\nstatic void Main()\n{\nif (true)\nx = 1;\nelse\n{\ny = "}";\n}\nz();\n}\n}'), 'class A\n{\n    static void Main()\n    {\n        if (true)\n            x = 1;\n        else\n        {\n            y = "}";\n        }\n        z();\n    }\n}\n');
  for (const x of K.EXERCISES.filter(K.isProgram)) { const flat = x.sol.split('\n').map(l => l.trim()).join('\n'); assert.equal(format(flat), x.sol, x.id); }
});
test('C#: predicted output and trace tables', () => {
  const p = K.byId.stackops, l = K.checkOutput(p, '4 1\r\n2 3  \n4 2\n\n'); assert.ok(l.every(x => x.ok)); assert.equal(K.share(p, l), 1); assert.deepEqual(K.checkOutput(p, '4 1\nx').map(x => x.ok), [true, false, false]); assert.deepEqual(K.checkOutput(p, 'a\nb\nc\nd').map(x => x.ok), [false, false, false, false]);
  const t = K.byId.shift, full = t.rows.map(r => [...r]); assert.equal(K.share(t, K.checkTrace(t, full)), 1); const lazy = t.rows.map((r, i) => r.map((v, c) => (i > t.given - 1 && i > 0 && v === t.rows[i - 1][c] ? '' : v))); assert.ok(lazy.flat().includes('')); assert.equal(K.share(t, K.checkTrace(t, lazy)), 1, 'an empty box means: no change'); full[1][0] = '9'; assert.ok(K.share(t, K.checkTrace(t, full)) < 1); assert.ok(K.share(t, K.checkTrace(t, [])) < 1);
  const f = K.byId.recursiontrace; assert.equal(K.checkTrace(f, [['20', '', '4']])[0][1], false, 'the first row has nothing above it'); const g = K.byId.binarytrace; assert.equal(K.checkTrace(g, [[], [' 4 ', '7', '5', '"24"']])[1].every(Boolean), true);
});
test('C#: marks, the solution and what comes next', () => {
  const x = K.byId.unique; assert.equal(x.marks, 5); assert.equal(K.score(x, { done: 5, best: 5, of: 5 }), 5); assert.equal(K.score(x, { shown: 4, done: 5, best: 5, of: 5 }), 4, 'solved after reading the solution'); assert.equal(K.score(x, { shown: 4, best: 2, of: 5 }), 2); assert.equal(K.score(x, { shown: 4 }), 0);
  assert.equal(K.mayShow(x, null), false); assert.equal(K.mayShow(x, { tries: 1, hints: 2 }), false); assert.ok(K.mayShow(x, { tries: 2 })); assert.ok(K.mayShow(x, { hints: 3 })); assert.ok(K.mayShow(x, { done: 1 }));
  const first = K.nextUp({}); assert.equal(first.level, 1); assert.equal(K.nextUp({}, t => t === 'cs:4.2.6.1').id, 'hashtable'); assert.equal(K.nextUp({}, () => false).level, 1, 'nothing taught: still something'); assert.equal(K.nextUp({ gcd: { at: 5, tries: 1 } }).id, 'gcd'); assert.notEqual(K.nextUp({}, undefined, 'greet').id, 'greet'); assert.equal(K.nextUp(Object.fromEntries(K.EXERCISES.map(e => [e.id, { done: 1 }]))), null);
  assert.ok(K.EXERCISES.every(e => e.marks >= 2 && e.marks <= 12 && e.minutes > 0 && TOPICS[e.topic])); assert.equal(K.summary({ greet: { done: 1 } })[0].done, 1); assert.equal(K.summary({}).reduce((n, a) => n + a.all, 0), K.EXERCISES.length);
});
test('C#: saved records are checked, and two devices are put together', () => {
  assert.deepEqual(K.cleanCode({ greet: { at: 5, text: 'x', tries: 2, best: '9', done: -4, odd: 1 }, 'BAD id': { at: 1 }, swap: null, __proto__: { at: 1 } }), { greet: { at: 5, text: 'x', tries: 2 } }); assert.deepEqual(K.cleanCode([1]), {}); assert.deepEqual(K.cleanCode(null), {}); assert.equal(K.cleanRecord({ at: 1, text: 'x'.repeat(K.MAX + 1) }).text, undefined);
  const a = { at: 10, text: 'old', tries: 3, best: 4, of: 5, hints: 1, sec: 50 }, b = { at: 20, text: 'new', tries: 1, best: 5, of: 5, done: 20, log: 20, sec: 10 }, m = { at: 20, text: 'new', tries: 3, best: 5, of: 5, hints: 1, sec: 50, done: 20, log: 20 };
  assert.deepEqual(K.mergeRecord(a, b), m); assert.deepEqual(K.mergeRecord(b, a), m); assert.deepEqual(K.mergeRecord(m, a), m, 'doing it again changes nothing'); assert.equal(K.mergeRecord({ at: 9, text: 'x' }, { at: 9, text: 'y' }).text, K.mergeRecord({ at: 9, text: 'y' }, { at: 9, text: 'x' }).text, 'the same time: both devices choose the same');
});
test('C#: the tests of an exercise become one C# file', () => { assert.equal(harness([{ out: '1' }]), ''); const s = harness([{ out: '1' }, { run: 'T.Is(1, 1, "x");' }]); assert.ok(s.includes('case 1:') && !s.includes('case 0:')); });
