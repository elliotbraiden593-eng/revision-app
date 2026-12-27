# C# practice (upgrade stage 4)

87 exercises on programming for AQA 7517 Paper 1, with an editor, a real C# compiler, tests, hints and solutions. Programs run on the student's own device. No server runs any of them.

## Files
| File | What it does |
|---|---|
| `js/code/kit.js`, `basics.js`, `arrays.js`, `objects.js`, `structures.js` | The exercises and one worked example for each area |
| `js/core/code.js` | Checking an exercise, marks, the saved record, choosing the next one |
| `js/core/csharp.js` | Compares output, explains compiler and run-time errors in plain words, tidies the lines |
| `js/ui/code.js` | The pages `#/code` and `#/exercise?id=...` (`id=scratch` is a free program) |
| `js/run/csharp.js` | Downloads the compiler once, starts the worker, stops it when it hangs |
| `js/run/worker.js`, `boot.js` | The worker that has the .NET runtime |
| `tools/csharp/` | The runner in C# (Roslyn compiler and guard). Build: `bash tools/csharp/build.sh`, needs the .NET 8 SDK with the workload `wasm-tools` |
| `tools/editor.js` | The parts of CodeMirror that are used. Build: see `vendor/codemirror/README.md` |

After a build, run `npm run build`.

## How a program runs
1. The page starts a worker, and the worker loads .NET as WebAssembly. Before the first program, the worker loses everything that could reach the network or storage (`fetch`, `WebSocket`, `indexedDB`, `caches` and more). Programs also get no reference to the network parts of .NET.
2. Roslyn compiles the program, in the same way as a new console project in Visual Studio (C# 12).
3. Before that, every statement gets a call that notes its line. That gives the line of a run-time error, and stops the program after 5 seconds, 300 MB, 200,000 printed characters, or calls that go too deep.
4. If the worker does not answer in time, the page ends it and starts a new one.
5. The files that a program writes are in memory only. They are put back before every run.
6. For input, the program is run again from the start with one more line each time. `new Random()` gets the same start value in all these runs, so nothing changes on the way.

## Exercises
Kinds: write a program (41), fill in the gaps (14), fix the bugs (12), predict the output (11), trace table (9). Areas: basics, algorithms, arrays and lists, searching and sorting, recursion, classes and objects, stacks and queues, linked lists, files, data structures, AQA-style challenges. Every exercise has a specification point, a difficulty, marks, three hints, a note and a solution.

- **Tests:** at least one that is shown (nearly always two) and at least one hidden. A hidden test says what kind of value it uses, but not the expected output.
- **The solution** opens after two checks or three hints, and asks first.
- **Marks:** solved without the solution gives full marks, counted once. Wrong tries cost nothing. After opening the solution, the best result so far counts. A predicted output or trace table counts with the first try.
- The result goes into `state.attempts` like any other answer (mode `code`, type `code:<id>`), so the dashboard, readiness and planner use it. Exercises are not part of the question bank, and are not counted in it.

## Saved record
`state.code[id] = { at, text, cells, tries, best, of, hints, sec, shown, done, log }`. It is in the backup file, and in the account as kind `code`. If two devices changed the same exercise, the newer program and the best result are kept.

## Limits
- The first program needs the internet once (8 MB). Reading exercises, predicted outputs and trace tables work without it.
- It needs a browser from about 2023 or later. An older one gets a message.
- Only console programs: no windows, threads, network or databases. `Console.ReadKey()` on its own does nothing, and otherwise it takes the first letter of a typed line. Colours, cursor positions and `Console.Clear()` are accepted but not shown.
- Money and dates are written as in the United Kingdom.
- The first start takes a few seconds, and longer on a slow phone.
- Programs run more slowly than in Visual Studio.

## Checks
- `node tests/code.mjs`: runs every solution, starting program and wrong version against the tests with the real compiler.
- `node --test tests/code.test.mjs`: comparing output, error messages, marks, records.
- `node tests/e2e-code.cjs`: the pages in a real browser: input, endless loops, memory, network, offline, updates, layout.
