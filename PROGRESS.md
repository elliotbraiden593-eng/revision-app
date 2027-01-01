# Progress

**Now:** the owner asked for a large upgrade in five stages (27 December 2026). Work on the branch `platform-upgrade`, never on `main`, because `main` is the live app. Finish and test each stage before the next one.

| Stage | What | State |
|---|---|---|
| Before | Backup branch `backup/before-upgrade-2026-12-27`, record of the question bank (`tests/bank.json`), `docs/ARCHITECTURE.md` | Done |
| 1 | Revision planner | Done, see `docs/ARCHITECTURE.md` |
| 2 | Progress dashboard: statistics, mastery, charts, readiness | Done, see `docs/ARCHITECTURE.md` |
| 3 | Accounts, database, synchronisation (Supabase). | Built, and tested on a local Supabase and on the real project. See `docs/ACCOUNTS.md`. Live since 27 December 2026. Still to be confirmed by the owner: signing up with a real email |
| 4 | C# programming practice in the browser: 87 exercises, editor, compiler, tests | Done, see `docs/CSHARP.md`. Live since 27 December 2026. The real database accepts the kind `code` (migration `20261227152002_code_exercises.sql`) |
| 5 | Final checks and report | Not started |

Rules for all stages: no question may be lost or changed (`node tests/bank.mjs`), everything that works offline must keep working offline, an account is never needed, progress is never reset, and no made-up statistics.

**Work on it now:** on 1 January 2027 the owner chose five more improvements: topic scores that only fade with new answers on the same topic, a planner that puts topics with many exam marks first, a big Today button that starts the next planned session, practice from the marks lost in a real paper, and questions on the large data set. Built on the branch `claude/project-thread-qu7s5x`, **not live yet**: it waits for the owner's yes. No database change is needed.

**Before that:** the owner asked on 1 January 2027 for a planner that reaches every topic before its exam, with "learn this" sessions and a weekly real paper, then grade boundaries and a timer for real papers. Topics that are switched off are off on purpose (not learnt yet), so nothing may plan or switch them on. Live since 1 January 2027. Not yet tried by the owner on the real tablet. No database change is needed.

**Before that:** the owner asked on 1 January 2027 for a choice between a normal mock and a mock with only A* questions. This is live. After that the owner wanted normal mocks that are closer to a real paper: `MIX` in `js/core/plan.js` has the split of the levels. It is live since 1 January 2027, and scores of normal mocks from before that are from harder papers. A* questions are still missing for the sections B and C of Computer Science Paper 1 (none), and there are few for D.

**Before that:** the owner asked for practice on the real Skeleton Program for 2027. AQA gives it only to candidates and teachers, so it is **not** here: the app can load a private file (`docs/EXAM-FILE.md`), and the owner has that file. The page is live since 1 January 2027. Not yet tried by the owner on the real tablet.

**Before that:** the owner asked on 31 December 2026 for every past paper. The app now lists all 66 public papers of the courses with links, questions, marks and topics (`js/core/pastpapers.js`, see `docs/ARCHITECTURE.md`). Live since 31 December 2026. Not yet tried by the owner on the real tablet.

**Just before that:** the owner asked for a log of real past papers and for "Learn it" pages. Both are done and live since 31 December 2026 (see `docs/ARCHITECTURE.md`). The real database accepts the kind `paper` (migration `20261231223955_past_papers.sql`). Not yet tried by the owner on the real tablet.

**Before that:** The owner asked at the end of December 2026 to split combined topics and to check that all of Further Maths is there: done, see "Split topics". Full working is finished for Maths and Further Maths. Stage 5, the final audit, waits for the owner. **Paused:** adding questions towards 5,000.

The three things from before the upgrade:
1. Save a question for later: done (see "Saved questions").
2. Solutions in mocks, and past mocks: done (see "Mock modes and past mocks").
3. Full working in the Maths and Further Maths solutions: done and live. Questions, numbers, answers, marks and difficulty did not change.

Adding questions is paused at 4,710 of 5,000 (batch 56, and then 286 for the split topics).
- The owner has tested everything on the real tablet, with the pen button, and says that it works.
- **Go back to adding questions only when the owner says so.**

How to add them, towards 5,000 distinct ones (the target in SPEC.md). Every topic had 8 separate structures at the start (3,676 distinct questions).
- Add new structures, not only new stories or numbers. A new story counts as distinct, but use it only where the real exam also uses contexts.
- Plan for the 1,324 that were missing: Pure about 330, Core Pure 245, Computer Science 520, Statistics and Mechanics 135, FM1 and Decision 110.
- Files: `js/topics/*-plus-*.js`. The table under "Stage 3 batches" shows what is done, from batch 43.

Three features were added before this, and all are finished:
1. Mistake book and "Why I lost marks": done, and the owner said OK.
2. Pick the method: done, and the owner said OK.
3. Flashcards: done.

The earlier work on question depth is finished: every topic has at least 8 separate structures.

## Done
- Interview, official specs, topic checklist (SPEC.md)
- Stage 1: the whole app, with friction (Maths 8.6), loci (Further Maths 2.7) and binary (CS 4.5.4)
- Stage 2: all other topics: Statistics, Mechanics, Core Pure, FM1, D1, Computer Science 4.1 to 4.13 (with C# tasks) and Pure
- Topics that the owner has not been taught are switched off at first (third element `1` in `js/core/topics.js`). They can be switched on in Topics.

## Stage 3 batches
| Batch | What was added | Distinct questions after it |
|---|---|---|
| Before | | 1,809 |
| 1 | 29 long Maths questions of 10 to 14 marks (15 Pure, 6 Statistics, 8 Mechanics). Mocks now start with several long questions | 1,865 |
| 2 | 33 long Further Maths questions of 11 to 14 marks (17 Core Pure, 8 Mechanics, 8 Decision). 13 of the Core Pure ones need only taught topics | 1,925 |
| 3 | 26 long Computer Science question types (33 distinct) of 9 to 12 marks: 16 with linked parts, 10 extended writing. Both papers now start with four long questions, with at most two essays | 1,958 |
| 4 | Three C# skeleton programs (Orchard Robot, Parcel Depot, Cave Explorer) with 41 questions: 23 on tracing and explaining, 18 on changing the program. Paper 1 mocks now have four sections: theory 40, programming 12, skeleton questions 14, changes 34 | 1,999 |
| 5 | A* challenge: 23 Statistics and 16 Mechanics question types (105 distinct). Every topic there now has at least 2, except 1.1, 6.1 and 7.1, where the level makes no sense | 2,104 |
| 6 | A* challenge: 77 Core Pure question types. Every Core Pure topic now has at least 2 | 2,206 |
| 7 | A* challenge: 9 Further Mechanics and 25 Decision question types. Every topic there now has at least 2, except 5.4, where one of them is new | 2,303 |
| 8 | A* challenge: 30 Pure question types for sections 1 to 3 (proof, algebra, functions, coordinate geometry). Every topic there now has at least 2 | 2,345 |
| 9 | A* challenge: 39 Pure question types for sections 4 to 6 (sequences, trigonometry, exponentials and logarithms) | 2,402 |
| 10 | A* challenge: 40 Pure question types for sections 7 to 10 (calculus, numerical methods, vectors). Every Maths and Further Maths topic where A* makes sense now has at least 2 | 2,461 |
| 11 | A* challenge: 24 question types for the CS sections already taught: computer systems (4.6), networking (4.9) and databases (4.10) | 2,504 |
| 12 | A* challenge: 21 question types for data representation (4.5) | 2,525 |
| 13 | A* challenge: 32 question types for theory of computation (4.4) and the processor (4.7) | 2,557 |
| 14 | A* challenge: 28 question types for programming (4.1), functional programming (4.12) and one each for 4.8, 4.11 and 4.13 | 2,585 |
| 15 | A* challenge: 30 question types for data structures (4.2) and algorithms (4.3). A* is now finished in every topic where it makes sense | 2,615 |
| 16 | More question forms, part 1: 50 new types for the ten thin topics of 4.4 (abstraction, decomposition, comparing algorithms, computability). Each of them now has at least 8 distinct questions | 2,665 |
| 17 | More question forms, part 2: 35 new types for number sets (4.5.1) and units (4.5.3.2) | 2,700 |
| 18 | More question forms, part 3: 35 new types for characters (4.5.5) and images and sound (4.5.6) | 2,735 |
| 19 | More question forms, part 4: 40 new types for the eight thin networking topics (4.9) | 2,775 |
| 20 | More question forms, part 5: 40 new types for hardware and software (4.6.1) and the processor (4.7) | 2,815 |
| 21 | More question forms, part 6: 55 new types for returning values, local and global variables, paradigms, files, functions (4.12.1) and systems development (4.13.1) | 2,870 |
| 22 | More question forms, part 7: 25 new types for nine topics of Pure 4 to 6 (sigma notation, trigonometry, exponentials, logarithms) | 2,897 |
| 23 | More question forms, part 8: 39 new types (41 distinct) for thirteen topics of Pure 7 to 10. Every Pure topic that had 3 now has at least 8 | 2,938 |
| 24 | 38 new types (46 distinct) for 19 Pure topics that had 6 or 7, Statistics 3.1 and Mechanics 6.1 | 2,984 |
| 25 | 28 new types (30 distinct) for Core Pure 1.1 and the complex number topics | 3,014 |
| 26 | 41 new types (45 distinct) for Core Pure sections 3 and 4: matrices, roots of polynomials, series | 3,059 |
| 27 | 35 new types (39 distinct) for Core Pure sections 6 to 8 and Decision: planes from two parameters or a mirror, direction angles, splitting a vector, polar distances, spirals and areas, hyperbolic tangents, volumes and limits, degree lists, crossing arcs, slack, surplus and artificial variables | 3,098 |
| 28 | 21 new types for the taught Computer Science topics: languages and translators, reading a serial signal, skew, hidden wireless devices, the cost of RTS/CTS, stateful firewalls, sockets, protocols in a log, subnet masks and NAT tables | 3,119 |
| 29 | 42 new types (54 distinct) for topics not taught yet: harder volumes, improper integrals, mean values, partial fractions, inverse trigonometric functions, first and second order differential equations and damping; conditional probability tables; 2D vector calculus; connected particles on slopes; oblique impacts | 3,171 |
| 30 | 37 new types (39 distinct) for Computer Science topics not taught yet: data types, relational and Boolean operators, constants, random numbers, parameters, stack frames, structured programming, data structures, arrays, vectors, analysis and testing | 3,210 |
| 31 | 30 new types (32 distinct) for Computer Science topics not taught yet: tree traversal, Reverse Polish notation, searching, merge sort, shortest paths, automation, finite state machines, sets, regular expressions, BNF, complexity, intractable problems, the Halting problem and Turing machines | 3,242 |
| 32 | 26 new types for Computer Science topics not taught yet: ordinal numbers, number bases, bits, normalisation, overflow, check digits, analogue and digital signals, bitmaps, sound, compression, encryption, partial application, composition and lists | 3,268 |
| 33 | 19 new types for the last Computer Science topics that had fewer than 8: buses and memory, the fetch-execute cycle, instruction sets, interrupts, performance, input and output devices, legal and ethical questions | 3,287 |
| 34 | Separate structures 1: Pure 2.2 to 5.9 (surd pairs, false solutions, tangents from a point, cycloid, belt, clock hands) | 3,315 |
| 35 | Separate structures 2: Pure 6.2 to 10.5 (dating, wrong value on a log graph, cylinder in a cone, mixing tanks, interest rates by Newton-Raphson, rhombus in space) | 3,350 |
| 36 | Separate structures 3: Statistics and Mechanics taught in Year 1 (random numbers, three-set Venn diagrams, reading tables of probabilities, guessing, acceleration-time graphs, parachute, coaches) | 3,408 |
| 37 | Separate structures 4: Core Pure, Further Mechanics and Computer Science that are taught (series with cosines, volumes about two axes, polar circles and spirals, keys and data models, timestamp ordering) | 3,433 |
| 38 | Separate structures 5: Decision Mathematics (one-way start, new roads, reading Floyd tables, schedules that break a rule, idle workers, calendars, objective lines) | 3,523 |
| 39 | Separate structures 6: Year 2 Statistics and Mechanics (log graphs, comparing models, setting a machine, p-values, sample size, vectors, projectiles that hit a target, hinges) | 3,580 |
| 40 | Separate structures 7: Core Pure 2 and FM1 that are not taught yet (mean velocity, draining tanks, resonance, connected tanks, pendulum, springs on slopes, catapult) | 3,615 |
| 41 | Separate structures 8: Computer Science topics that are not taught yet (robot paths, bridge puzzle, regular languages, test data at borders, assembly with shifts and masks, instruction sets, lists in C#) | 3,663 |
| 42 | Separate structures 9: replacements in seven topics where two or three of the first 8 were nearly the same (halving an angle, two springs, a corner, wrong bit in a sum, all numbers of a small format, dependencies in a table) | 3,676 |
| 43 | Beyond 8, part 1: 49 new types (57 distinct) for Pure 1 to 3: arrows between statements, a wrong line in a proof, missing numbers in identities, reflections, heights of a triangle, circles that touch, domain and range after a transformation | 3,737 |
| 44 | Pure 4 to 6: products of expansions, unknown limits of a sum, squares inside squares, identities with an unknown number, waves, logarithmic scales, choosing the axes for a straight-line graph. Also fixed: about 1 in 500 Computer Science Paper 1 mocks came out without its last section | 3,788 |
| 45 | Pure 7 and 8: the meaning of a derivative, common tangents, $x^x$, areas next to the y-axis, integrals that come back, choosing a method, growth like a square root | 3,825 |
| 46 | Pure 9 and 10: counting roots with a sketch, how fast an iteration converges, Newton-Raphson for turning points, bounds for the length of a sum, diagonals of a cuboid | 3,851 |
| 47 | Core Pure 1 to 3: induction for recurrence relations and inequalities, moving triangles with complex numbers, a cubic with cos 3θ, counting routes with a matrix, fixed points, planes through a line | 3,882 |
| 48 | Core Pure 4 to 9: products that collapse, which powers a series has, volumes that never end, closest approach, inverse hyperbolic functions for large x, passing through zero, swings that get smaller | 3,915 |
| 49 | Computer Science 4.6, 4.9 and 4.10 (taught topics): new part or new program, waiting processors, gate delays, two clocks, lost segments, edges of a network, JSON and XML, a query without its condition, locking a table or a record | 3,980 |
| 50 | Computer Science 4.5 and 4.7: counters, totals that overflow, more bits for the same number, the worst-case error, a list of bytes, eight switches in one byte, converters, settings of a recording, clock cycles, what an assembly program does, the cost of interrupts | 4,051 |
| 51 | Computer Science 4.1 to 4.3: the smallest type, prices in steps, going round in a circle, codes from words, repeated recursive calls, one list with different classes, waiting in a queue, undo and redo, how something spreads, binary search for the smallest number that is enough, where to meet | 4,109 |
| 52 | Statistics and Mechanics, one new structure for each topic: from the sample back to the population, percentages of two groups, new marks with a given mean, a system with a reserve, how sure an alarm is, significance at three levels, skidding, two slopes from the same height, what a stop costs, distances from a video, a row of boxes, two angles for one target, measuring friction, a counterweight | 4,211 |
| 53 | Further Mechanics 1 and Decision Mathematics 1, one new structure for each topic: the force of a stream, a hit from the side, pumping water, two strings side by side, where a jumper is fastest, walls that do not meet at a right angle, always the largest first, full bins, two separate groups, who can be reached in time, the cost of a route, a project from daily life, a delay, sharing a machine, what one more unit is worth, how large M must be | 4,292 |
| 54 | Computer Science 4.4, 4.11, 4.12 and 4.13: who has what, a simulation step by step, a machine from daily life, all possible pairs, how many orders, comparing everything with everything, a quick choice and the best choice, Turing machines that change bits, data that arrives, a function with one value fixed, which function comes first, counting with map and fold, planning a file, how many tests, is it fast enough | 4,343 |
| 55 | Pure Mathematics, a second round with problems from real life: a pattern in a table of numbers, lengths with surds, from a story to a quadratic, comparing offers, small changes with the binomial expansion, catching up as a series, measuring what you cannot reach, the area that something can reach, the best place to look from, a hanging chain, the largest rectangle under a curve, an angle that changes, from a cross-section to a volume, light under water, when a straight thing bends, following a ray of light | 4,391 |
| 56 | Computer Science 4.6, 4.9 and 4.10, a second round: which job should be first, a small virtual machine, a circuit that chooses an input, a rule that is too long, will the film stop, a DNS server that remembers, how many keys, which line of the routing table fits, equivalent SQL conditions, repairing a query, a query without its link | 4,424 |

## Split topics
Some specification points hold two or three separate skills, for example 8.5 with substitution and parts. 27 new topics were made from 25 such points: 13 in Pure, 3 in Statistics, 1 in Mechanics, 7 in Core Pure, 1 in Further Mechanics 1, 2 in Decision.
- `js/core/split.js` says which older questions belong to which part. No question was changed. Old results, mistakes and saved questions get the topic that their question has now, also when an older device sends them.
- A new part starts switched on or off like the point it comes from.
- 177 new question types (286 distinct questions) in `js/topics/part-*.js`, all with full working, so that every topic has at least 8 separate structures again.
- Practice groups the topics by chapter, and says how many topics are switched off. Several Further Maths names now say what the topic is about.
- Further Maths was compared with the specification: every numbered point of Core Pure, Further Mechanics 1 and Decision 1 is there. Some were easy to miss, because they are switched off (not taught yet) or had unclear names.

## Pen and eraser
- **Code:** `js/core/eraser.js` has the maths of cutting a stroke, `js/core/penbutton.js` decides when the button was pressed, and `js/ui/ink.js` is the working space.
- **Eraser:** the path between two pen events is a rounded shape, so fast rubbing leaves no gaps. Strokes are cut and never changed, so Undo keeps the whole list from before each step (200 steps). One rub is one step, and so is Clear. Only the part of the page that changed is drawn again, once for each frame. The size is in `state.settings.eraser` (`s`, `m` or `l`).
- **What Chrome on Android tells a page about the S Pen button:** nothing while the pen touches the screen (`buttons` is always 1). While the pen hovers, `buttons` goes from 0 to 1 on a `pointermove`. After a tap with the button held there is only a `contextmenu` event with an empty `pointerType`. Read about in the notes of NoteComplete (MIT) and FineNotes (GPL v3, older parts MIT). Only the facts were used, and no code was copied.
- **So:** pressing once while hovering switches between pen and eraser, and a label next to the pen says which is on. Two reports within 400 ms count as one press. Holding is not reliable in Chrome, but it does erase in browsers that report the button on contact.
- **Test page:** `#/pentest`, `js/ui/pentest.js`, from Settings. It lists what the tablet sends, for hovering and for writing, with a Copy button. Nothing is sent anywhere.

## Practice sets
- **Code:** `js/core/sets.js` chooses the questions, `js/ui/pages.js` has the page, and `js/ui/session.js` runs the set. The choice is in `state.settings.practice`.
- **Order:** different questions first, then new numbers for the same ones. Two questions with the same words and numbers are never in one set, or in the sets that "Keep going" adds. If the number cannot be reached, the app says how many there are.
- **Saving the place:** the open set is saved after every step. Starting something else keeps an unfinished set in `back` of the new session, and it comes back afterwards. `openSet()` finds it for the "Carry on with your set" card.
- **By time** works as before, but it fills the time better and is never longer than it.

## Answer boxes
- **Code:** `js/core/editor.js` is the answer as a small tree of fractions, powers and roots, `js/core/keypad.js` decides which keys a question needs, and `js/ui/mathbox.js` draws the box and the keypad.
- **The answer is still plain text**, such as `(x+1)/2`. Marking, saving, backups and the Mistake book did not change. `fromText` checks that the maths means the same as the text, and shows the plain characters if not.
- **Keypad or keyboard:** the keypad on a touch screen, the keyboard on a laptop. The button above the box switches. The choice is in `state.settings.keys` and is left out of backups, because it belongs to the device. S Pen handwriting needs the keyboard mode, which is a normal text box. Answers in words always use the keyboard.
- **Position:** the keypad is part of the page, right under its box, so it cannot cover anything. The page scrolls just enough to show the box and all keys.
- **Reading answers** (`js/core/expr.js`, `js/core/marking.js`): also `sin⁻¹ x` as arcsin, `X` for `x`, `1.23 × 10^5` where rounding is allowed, and `1 000`. Two numbers next to each other, such as `2 1/3`, give a message and cost no mark. Very small answers are now compared by their size: before, 1.24 × 10^-7 was accepted for 1.23 × 10^-7.
- **Checked:** the stored expressions, equations and inequalities of all question types can be typed with the keys that the question shows, and are marked right (`tests/unit.mjs`).
- **Browser tests** for all four changes are in `tests/e2e-tools.cjs`. Run some of them with `node tests/e2e.cjs "eraser:|keypad"`.

## Saved questions
- `js/core/saved.js` has the records, the filters and the checks on imported files. `js/ui/saved.js` has the button, the page (`#/saved`, inside Practice) and the "Remove from saved?" question.
- Short records are in `state.saved`. The question with its typed answers is in `kv` under `s:<id>`, the pen working under `t:<id>`. Saving never touches attempts, reviews or mistakes.
- The saved copy follows the work: `link` is the place in a session (`<session id>:<question>`), and `follow` updates the copy a moment after a change, until the solution is opened. After "Start again", the old working stays until something new is written (`blank`).
- "Carry on", "Start again" and "Do several as one set" use `fromSaved` in `js/ui/session.js`. The session that was open waits in `back`. A question in an unfinished mock cannot be opened from the saved page (`heldBy`), because its solution would then be available.
- A saved question that is skipped has no attempt. In a mock, it counts as unanswered as before.

## Mock modes and past mocks
- `js/ui/mocks.js` has the Mocks page, the choice of mode, past mocks and the list on the Progress page. A session has `practice: true` in Practice mode. Its attempts have the mode `mockp`, a real mock has `mock`.
- Opening a solution sets `open`, `seen` and `shown` on the answer. `shown` goes off again when it is hidden. While it is on, `pausedAt` holds the time the clock stopped, also when the app is closed. `resume` moves `endsAt` on and adds to `paused`.
- If nothing was typed for a part, all its marks can be ticked after the solution was opened, because the answer may be in the pen working.
- In both modes, no solutions can go in the PDF until the mock is finished.
- `keepPast` stores a mock when its marking is finished, or when it is left while marking. Short records are in `state.mocks` (the last 10), all questions and answers in `kv` under `x:<id>`, pen working under `y:<id>:<question>`. A mock that is ended before "Finish paper" is not kept.
- Backups have all of this in `keep`. The version stays 2. A backup without these parts leaves the ones on the device alone.
- Browser checks: `tests/e2e-saved.cjs`.

## Full working
The owner's rules: one line for the method and why, every step on its own line, no skipped algebra, a reason beside steps that are not obvious, (a) (b) (c) labels, diagrams where they help, exact values until the end. Each mark is beside the step that earns it, and the mark scheme below shows the working for each mark, follow through and other valid methods. Questions, numbers, answers, marks and difficulty never change. Do not pad.

- Write it in `s:` as an object. The format is at the top of `js/core/working.js`. `js/topics/pure-3.js` (`parts`, `partial`) is a good example. In a mark, ` || ` separates the working from what is also accepted.
- The marks given to the steps must add up to the mark scheme of each part, or the question does not build.
- `env` gives the true values of the letters. Take them from a second method where possible, not from the steps. `node tests/steps.mjs` works out both sides of every line for 60 sets of numbers and fails if one is wrong or cannot be read. It is part of the full run.
- A solution has too few steps if it has fewer lines than marks. `node tests/steps.mjs --list` lists these by topic. At the start there were 1,662 (Pure 625, Core Pure 502, Mechanics 169, Decision 154, Statistics 130, Further Mechanics 82). Types that are not on the list can still need better reasons and mark schemes, so go through every topic.

- What the check can read is in `tests/steps.mjs`, `tests/latex.mjs` and `tests/prob.mjs`. For probability: `ev` (events, `P(A \cap B)`), `rv` (`X` binomial, normal or a table), `sumx`, `EX`, `VarX`, `p1`, `mu1`. `fn: { F }` is for a function with a bracket. `env` gets the number of the part as its second argument. Something that is only true under a condition must be written in words.
- Helpers in `js/core/kit.js`: `r3` (adds "(3 s.f.)" if the value is rounded), `cut` (a fraction and its simplest form), `bpd`, `bcd`, `ncd`, `invn` (what to enter on the calculator). Diagrams in `js/core/draw.js`: `normal`, `ptree`, `venn`, `venn3`. Give the diagram as `sd` in the solution.
- `js/core/working.js` also has: `full` (for topics that do not use `pack`), `S3` (adds "(3 s.f.)" after a value from `sf`), `S4` (a value in the middle of the working, 4 significant figures), `G2` (the note that 2 significant figures are accepted because of $g = 9.8$) and `BAL`. For answers with a name, unit and rounding: `an` (for `sf`), `dn` (for `D`), `ag` (the whole A1 row of an answer that uses $g$). For numbers in the working: `br` (negative in brackets), `sub` (a polynomial with the number written in), `cf` (a coefficient without 1). `MOVE` and `SWAP` are sentences that come up often.
- A written proof (`t.w`) can have full working too: give it as `{ s: { use, a, env } }` in the last argument. `UN(a, b)` in `working.js` adds "Use the unrounded value." to a reason if one of the values was rounded.
- The check can also read vectors (`env.vec`), derivatives in $t$ (`t: t => t` in `env`) and equations that are only true at certain values (`env.roots`). Well-known formulas such as $v^2 = u^2 + 2as$ may be quoted as they are. Where friction is called $F$, write "resultant force = $ma$".
- For Core Pure the check reads complex numbers (`[re, im]` in `env`, `z^*`, `\arg`), sums over the roots (`env.sym` holds all the roots, for `\sum\alpha\beta`), derivatives `f'` as functions in `fn`, `d2y` and `d3y`, and matrices (`env.mat`, see `tests/matrix.mjs`). A product of matrices with every entry written out is too wide for a phone, so write it one row at a time (`mW` in `core-pure-1.js`).
- `js/core/solve.js` writes steps that many solutions share: `sim2` (two equations with two letters), `normal2` (a normal to two vectors), `dotw` and `lenw` (a scalar product and a length with the numbers in). The check reads vectors (`env.vec`), scalar products of them, and integrals with $d\theta$.

| Batch | Rewritten | Short ones left |
|---|---|---|
| Examples | `fr-angled` push and pull, `stats-ztest`, `pu8_5-parts`, `cp-ind-series`, `pu8_7-partial` | 1,662 |
| Statistics | Every question type in the ten Statistics sections (theory questions have model answers and are left out) | 1,532 |
| Mechanics, part 1 | Everything in `mechanics.js` and `friction.js` | 1,446 |
| Mechanics, part 2 | Everything else in Maths Mechanics: `astar-mech.js`, `mech-plus-1.js`, the Mechanics types in `more-applied-1.js`, `more-applied-2.js`, `more-applied-3.js`, `more-pure-3.js` and `long-applied.js` | 1,363 |
| Further Mechanics 1 | Every FM1 question type: `further-mechanics.js`, `fm-plus-1.js`, and the FM1 types in `astar-further.js`, `long-further.js`, `more-core-5.js`, `more-core-6.js`, `more-extra.js` and `more-applied-1.js` | 1,281 |
| Core Pure, part 1 | Everything in `core-pure-1.js`: proof by induction, complex numbers, matrices, roots of polynomials, series (2.7 is in `loci.js`, see part 4) | 1,200 |
| Core Pure, part 2 | Everything in `core-pure-2.js`: volumes, improper integrals, mean values, inverse trig functions, vectors, polar coordinates | 1,148 |
| Core Pure, part 3 | Everything in `core-pure-3.js`: hyperbolic functions, first and second order differential equations, simple harmonic motion, damping, pairs of equations. Four new graphs in solutions | 1,103 |
| Core Pure, part 4 | The Argand loci in `loci.js` (2.7). The four written proofs there were already complete | 1,079 |
| Core Pure, part 5 | Sections 1.1 to 2.11 of `astar-core-1.js`: 18 kinds, with new Argand diagrams | 1,063 |
| Core Pure, part 6 | Sections 3.1 to 4.6 of `astar-core-1.js`: 18 kinds, so this file is finished. One number question can have two right answers (`also` in the answer), and both are now marked right | 1,045 |
| Core Pure, part 7 | Everything in `astar-core-2.js`, sections 5.1 to 9.7: 43 kinds, from volumes and mean values to differential equations and simple harmonic motion | 1,002 |
| Core Pure, part 8 | Everything in `core-plus-1.js` and `core-plus-2.js`: 54 kinds, from induction, complex numbers and matrices to polar curves, hyperbolic functions and differential equations | 950 |
| Core Pure, part 9 | Everything in `more-core-1.js` and `more-core-2.js`: 69 kinds, from induction, complex numbers and Argand diagrams to matrices, planes, roots of polynomials, sums and Maclaurin series | 881 |
| Core Pure, part 10 | Everything in `more-core-3.js` and `more-core-4.js`: 54 kinds, from planes, polar curves and hyperbolic functions to further calculus and differential equations | 827 |
| Core Pure, part 11 | Everything in `more-core-5.js` and `more-core-6.js`: 31 kinds, from complex numbers, matrices, vectors and polar curves to mean values, differential equations and oscillations | 796 |
| Core Pure, part 12 | Everything in `long-core.js`: the 17 long exam questions. The Further Maths core is complete | 779 |
| Decision, part 1 | Everything in `decision.js`: 59 kinds, from algorithms, graphs and networks to critical path analysis, linear programming and the simplex method | 720 |
| Decision, part 2 | Everything in `d1-plus-1.js`, `more-d1-1.js` and `more-d1-2.js`: 65 kinds, on all the Decision topics | 658 |
| Decision, part 3 | The long exam questions and the challenge questions in `long-further.js` and `astar-further.js`: 33 kinds | 625 |
| Pure, part 1 | All the questions in `pure-1.js`: proof, algebra, functions, coordinate geometry and parametric equations (63 kinds) | 562 |
| Pure, part 2 | All the questions in `pure-2.js`: sequences and series, trigonometry, exponentials and logarithms (67 kinds) | 495 |
| Pure, part 3 | All the questions in `pure-3.js`: differentiation, integration, numerical methods, vectors (92 kinds) | 421 |
| Pure, more questions part 1 | proof, algebra, functions, coordinate geometry: `pure-plus-1.js` (49 kinds) | 373 |
| Pure, more questions part 2 | sequences and series, trigonometry, exponentials and logarithms: `pure-plus-2.js` (40 kinds) | 334 |
| Pure, more questions part 3 | differentiation and integration: `pure-plus-3.js` (26 kinds) | 308 |
| Pure, more questions part 4 | numerical methods and vectors: `pure-plus-4.js` (19 kinds) | 290 |
| Pure, more questions part 5 | questions from everyday life: `pure-plus-5.js` (16 kinds) | 274 |
| Pure, thin topics parts 1 and 2 | Sections 4 to 10 of `more-pure-1.js` and `more-pure-2.js`, with new pictures. "(3 s.f.)" is no longer written after exact values such as 7.625, and the checker looks for this in every solution | 210 |
| Pure, thin topics parts 3 to 5, and the long exam questions | `more-pure-3.js` (34 kinds), `more-pure-4.js` (28 kinds), `more-pure-5.js` (23 kinds), `long-pure.js` (15 kinds) and one in `more-extra.js` | 109 |
| Pure, challenge questions | All the challenge questions in `astar-pure-1.js`, `astar-pure-2.js` and `astar-pure-3.js`: 109 kinds. Every calculation question in Maths and Further Maths now has full working | 0 |

After each batch also run the generator test for the changed ids (`node tests/generators.mjs 0 1 out.json <id-start>`, then read `fails` in the results file: nothing is printed on the screen). It finds long decimals in the solutions, which `steps.mjs` does not.

## Practise more like this
Asked for by the owner after batch 23. No question was changed.
- **Where:** a button after lost marks (a small link after full marks), once the solution is open and on the results page. In a mock it only shows on the results page, when all the marking is done. It is not shown inside a set.
- **Code:** `js/core/more.js` chooses the questions, `js/ui/more.js` has the button, the choices and the end page, and `js/ui/session.js` starts a set and goes back.
- **What counts as new:** `textOf` compares the question, the drawing and the right answer. The wrong choices and their order do not count. `numbersOf` keeps the original numbers out. Questions whose numbers never change, such as many in Computer Science, change their words or drawing instead.
- **Fixed written questions:** 360 of the 2,169 structures give the same words for every seed. They use other questions on the topic, closest difficulty first. A reported question does the same. 27 other structures have fewer than 10 versions, and the app says so instead of repeating.
- **Going back:** a set is a normal session that holds the earlier one in `back`. `setSession` keeps the pen working of every session in that chain and clears the rest, in the same step as the save.
- **Marks:** attempts have the mode `more` and count in progress. `reviewsAfterMore` in `js/core/schedule.js` makes sure that a set never moves, removes or replaces the original mistake. A wrong answer on another question is added as its own mistake.
- **Starting something else during a set:** the question it came from is marked as it stands, so its mistake is still recorded.

## Mistake book
Feature stage 1. No question was changed.
- **Where:** inside Progress (`#/mistakes`, one mistake at `#/mistake?id=`). There are still 5 main tabs.
- **Code:** `js/core/mistakes.js` has the rules (reasons, filters, advice, copies, pen packing, checks on imported files), `js/ui/book.js` the pages, `js/ui/store.js` the saving. `record()` in `js/ui/session.js` adds a mistake each time marks are lost, in practice, mocks, retries and "Practise more like this" sets.
- **Exact question:** a full copy is saved with the answers. If the generator still gives the same question it is built again, or else the copy is shown. So a mistake never changes, even if a generator does.
- **Storage:** the short records are in `state.mistakes`. The copy is under `m:<id>` and the pen working under `p:<id>` in the `kv` store. The database version is still 1, so updating cannot be blocked by another open tab. A page of pen working is packed to whole numbers without losing anything.
- **Reasons:** optional. They are kept in the answer until the marks are saved. Advice needs 10 mistakes with a reason, for all subjects together or for the chosen subject.
- **Fixed:** only sets a date on the mistake, and on older entries for the same question. `state.reviews` (1, 3, 7 and 21 days) is never touched.
- **Try it again:** the session holds the unfinished one in `back`. The attempt has the mode `retry` and counts in progress. A right answer moves a repeat on only if it is due and it is this exact question.
- **Leaving a question with an open solution** (End session, or starting something new) now saves its marks if it was tried. Before, a mistake could be lost this way.
- **Backup:** version 2, with `book` for the copies and the pen working. A version 1 backup still imports and leaves the Mistake book on the device alone. Questions in a file with anything like a script are refused and built again from the seed.
- **Space:** Settings shows it. Warnings start at 80% used, or with less than 30 MB left. If there is no room for a copy, the marks are still saved and the app says so.
- Mistakes from before this version are not in the book, because their answers and pen working were not kept. Their repeats are not affected.

## Pick the method
Feature stage 2. No question was changed. 339 question structures (193 Maths, 146 Further Maths) in 127 topics. None of them counts twice because of new numbers.
- **Where:** inside Practice (`#/method`). The results are also a card in Progress. There are still 5 main tabs.
- **Data:** `js/methods/names.js` has one name for each method, so that mix-ups can be counted. `js/methods/pure.js`, `applied.js` and `further.js` have one line for each structure: the right method, three others, and one or two sentences on what in the question points to it. The options are explained at the top of `pure.js`.
- **The question** is a real one from the app, made again from its seed. Words that give the method away ("Use the substitution...") are cut out for this mode only. `when` gives another answer to another wording, and a wording without an entry is not used.
- **Two methods that both work:** the second one is marked `also` and is accepted, or it is not offered.
- **Code:** `js/core/methods.js` makes the rounds and the scores, and `js/ui/methods.js` has the pages. A round takes ten different structures from ten topics if it can, unseen ones first. The topic is hidden until the answer.
- **Scores:** `state.methods.log`, separate from `state.attempts`. They never change the exam marks, the levels, the repeats or the Mistake book. The open round is in `state.methods.round`, so it is still there after closing the app.
- **Do the full question:** a normal session that holds the unfinished one in `back`. Its marks count as normal practice.
- **Backup:** still version 2. A backup from before this feature leaves the method scores on the device alone.
- **Adding one:** add a line to one of the three files, and run `npm run build` and `npm test`. The tests check the names, the choices, the length of the reason, giveaways in the text and the maths. They cannot check that the method is right: read it next to the question.

## Flashcards
Feature stage 3. No question was changed. 871 cards: Maths 293 (245 to learn, 48 in the booklet), Further Maths 214 (182 to learn, 32 in the booklet), Computer Science 364.
- **Where:** inside Practice (`#/cards`), with `#/mycards` for the owner's own cards and `#/checkcards` for approving definitions. Progress has a small section. Today has its own line for flashcards, separate from "mistakes due". There are still 5 main tabs.
- **Booklet:** the labels come from Pearson's own PDF, "Mathematical Formulae and Statistical Tables", Issue 1, July 2017, for 9MA0 and 9FM0 ([PDF](https://qualifications.pearson.com/content/dam/pdf/A%20Level/Mathematics/2017/specification-and-sample-assesment/pearson-edexcel-a-level-gce-in-mathematics-formulae-book.pdf)). It has nothing for Decision 1 or Further Mechanics 1, so those cards are all "Learn this". `BOOK` in `tests/cards.mjs` lists what is on each page, and the test compares every label with it. AQA has no formulae booklet for Computer Science.
- **Data:** `js/cards/pure.js`, `applied.js`, `further.js` and `cs.js`. A line `# topic`, then one card on each line: `id ¦ label ¦ front ¦ back`. `L` is "Learn this", and `B6` is "In the booklet, page 6". A `?` after the label means that no second method can check it, so the card shows "Unreviewed". Never change an id: the owner's progress is saved under it.
- **Checking:** `tests/cards.mjs` reads the formula that is on the card and works it out in a second way (numbers, simulation, or trying every case). 403 cards are checked like this, and 8 definitions are compared with Pearson's own list. The other 460 are unreviewed: 80 Maths, 74 Further Maths, 306 Computer Science. As a test of the test, 1986 mistakes were put into a copy of the cards, and 1875 were noticed. Nearly all the others did not change the meaning.
- **Coming back:** `answer` in `js/core/cards.js`. "Not yet" goes to the end of the round, and comes back the next day. "Got it" comes back after 1, 3, 7 and 21 days. After the repeat at 21 days the card is learned, and it is not due again. Every card is due at most once a day: a card that is not due yet keeps its date after "Got it".
- **A round:** 10, 20 or 30 cards. Due cards first, then new ones. Cards to learn come before cards in the booklet. Switched-off topics and reported cards are left out.
- **Saved:** `state.cards` has `seen` (stage, date due, last answer), `own` and the open `round`. Approvals are in `state.approved` as `card:<id>`. Nothing here changes marks, levels, repeats or the Mistake book. The pen working is only for the card on the screen, and is cleared with the next card.
- **Own cards:** typed text is never read as HTML. Maths goes between two `$` signs and is drawn by KaTeX.
- **Backup:** still version 2. A backup from before this feature leaves the flashcards on the device alone.
- **No cards yet:** the seven topics about modelling and context (Pure 2.11, 3.4, 4.6, 5.9, 8.8 and 9.5, Statistics 3.3) have no formula or definition of their own.

## Next
1. The owner wants at least 8 distinct questions in every topic, taught topics first, with new structures and not new numbers. Use files `js/topics/more-*.js`.
   - Taught, still below 8: none.
   - Not taught yet, still below 8: none.
   - "8" now means 8 separate structures. The same structure in another situation (a ferry in place of a bakery) does not count again. The owner asked for this. At the start of this work, 112 of the 329 topics had only 3 to 7.
2. Feedback from the owner on the stylus, on PDFs in Goodnotes, and on any wrong or unclear questions.
3. The owner approves the written questions in the app (Topics, Review questions).

## Long questions and mocks
- Long means 8 marks or more (`LONG` in `js/core/plan.js`). `long` in each paper section says how many a mock tries to use, on different topics.
- `also: ['pure:7.3']` lists the other topics that a question needs. It stays hidden until all of them are switched on, so include long questions that need only taught topics.
- They are in `js/topics/long-*.js`.

## Skeleton programs
- `js/topics/skeleton-*.js` holds one program each. `skeleton-kit.js` explains `task` (change the program), `ask` (written) and `trace` (generated).
- Each `task` lists its changes as `swap`, `add` or `line`. The kit applies them to the program, and `tests/csharp.mjs` compiles the whole changed program in its own namespace and runs its tests.
- `section` on a type puts it in Section B, C or D of Paper 1. A mock uses one program for C and D.

## Adding question types
Most topics use the short form in `js/core/kit.js`. Look at any file in `js/topics/` for examples.

```js
import { pack, N, EX, PICK } from '../core/kit.js';
const [t, list] = pack('maths', 'pure', {}, 'pu*'); export default list;
t('8.5', 'parts', 2, 'Integration by parts', r => ({
  q: 'The question', p: [['Part (a)', EX(4), 'M1 Method', 'A1 Answer']],
  h: ['hint 1', 'hint 2', 'hint 3'], s: ['worked solution'], m: 'the common mistake',
  ok: ([a]) => true // find or test the answers in a different way
}));
```

1. `r` is a seeded random generator. Return `null` to reject a set of numbers.
2. `ok` receives the answers and must notice a wrong value in every part. The tests check this.
3. `t.w` is a fixed written question, and it shows "Unreviewed". A third argument to `pack` sets defaults, and the list of contexts comes last in `t(...)`.
4. A new file must be added to `js/topics/index.js`.
5. Run `npm run build` and `npm test`, look at the diagrams, update this file, commit.

C# tasks are in `js/topics/csharp.js` and `js/topics/cs-tasks.js`. `tests/csharp.mjs` compiles every solution and every traced program and runs them.

## Useful to know
- In a new cloud session: `pip install sympy`, `apt-get install dotnet-sdk-8.0`.
- The second method for stage 1 topics is Python with SymPy (`tests/check.py`). For all other topics it is inside each question (`ok`): numerical differentiation and integration, brute force, simulation, or substitution. It runs again on the device before a question is shown.
- The app has a strict security policy, so `eval` and `Function()` do not work. Use `F()` from `js/core/numeric.js`.
- Changing a generator changes what an old seed produces, so a mistake waiting for review may come back with different numbers.
- The pen, its button and handwriting into the answer box can only be tested with simulated events here. The owner tested them on the real tablet, and they work.
- Playwright's own `waitForFunction` does not wait for an async function. `tests/e2e.cjs` replaces it with a version that does.
