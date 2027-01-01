# How the app is built

Written before the platform upgrade (December 2026), and updated after each stage. The version from before the upgrade is on the branch `backup/before-upgrade-2026-12-27`.

## In short
- A static website: plain JavaScript modules, no framework and no build step apart from `npm run build`. GitHub Pages serves the branch `main`.
- Everything runs on the device. Nothing is sent anywhere.
- `index.html` loads `js/app.js`, which reads the saved progress and shows the page for the part of the address after `#/`.

## Folders
| Folder | What it has |
|---|---|
| `js/core/` | Logic without a page: question types, choosing questions, marking, repeats, mistakes, flashcards, the planner |
| `js/topics/` | The question bank: 4,721 questions in 3,208 types, made from code with new numbers each time |
| `js/cards/`, `js/methods/` | Flashcards, and the data for "Pick the method" |
| `js/ui/` | The pages |
| `js/learn/` | The texts of the 157 "Learn it" pages. The format is described in `js/core/learn.js` |
| `js/code/` | The C# exercises |
| `js/run/` | Runs C# programs: the page side, the worker, and the list of the compiler's files |
| `tools/` | The sources of the C# runner and of the editor, with the commands that build them into `vendor/` |
| `vendor/` | KaTeX, the fonts, the sign-in code, the editor and the C# compiler, stored here so that they work offline |
| `tests/` | All checks. `npm test` runs them |

## Questions
- `js/core/registry.js` collects every type. A question is known by `typeId | variantId | contextId`, and by a `seed` for its numbers. `build()` makes it, and checks the answer by a second method before it is shown.
- `js/core/topics.js` has the specification points of 9MA0, 9FM0 and 7517. `js/core/plan.js` chooses questions and builds mocks.
- **Protection:** `tests/bank.json` holds every id with a fingerprint of its wording, numbers, answers and marks. `node tests/bank.mjs` fails if one is missing or has changed. New questions are added with `--add`, which never changes an old entry.

## Storage
IndexedDB, database `revision`, version 1, with two stores: `kv` and `ink` (pen working of open sessions).

| Key in `kv` | What it is |
|---|---|
| `state` | All progress, as one object (below) |
| `session` | The open session. A session that waits is in its `back` |
| `m:<id>`, `p:<id>` | A mistake: the question with its answers, and the pen working |
| `s:<id>`, `t:<id>` | A saved question, and its pen working |
| `x:<id>`, `y:<id>:<k>` | A past mock, and the pen working of question k |

`state` has: `attempts` (one entry for each answered question), `reviews` (the repeats after 1, 3, 7 and 21 days), `notTaught` and `known` (topics), `mistakes`, `saved`, `mocks`, `cards`, `methods`, `planner`, `code`, `papers`, `scores`, `reports`, `approved`, `settings`, `lastBackup`. A part that is missing in older progress gets an empty start value in `fresh()` in `js/ui/store.js`, so old progress always loads.

## How progress moves
1. `record()` in `js/ui/session.js` runs once for each finished question. It adds the attempt, updates the repeats, and adds a mistake if marks were lost.
2. Everything else is worked out from that: weakest topics, the level of the next question, the 20-minute session and the planner. There is no second set of statistics.

## Offline
`sw.js` is made by `npm run build`. It stores every file of the app when it is installed, and answers all requests from that store. Its name has a hash of all files, so each change makes a new version. The app shows "A new version is ready" and changes only when that is accepted.

The C# compiler (8 MB) is not in that store. It has its own (`csharp-<hash>`), which is filled the first time a program runs or with the button on the C# page. An update of the app fetches a new compiler only if there is one and the device already had the old one.

## Pages
`js/app.js` has the list. Main tabs: Today, Plan, Practice, Mocks, Progress, Topics. The others are inside one of these.

## Backup file
`backup()` and `readBackup()` in `js/ui/store.js`. Version 2. Every part is checked when it is read, and a part that an older file does not have leaves the one on the device alone.

## Planner (upgrade stage 1)
- **Code:** `js/core/planner.js` (rules), `js/ui/planner.js` (pages), `tests/planner.test.mjs` and `tests/e2e-plan.cjs` (checks).
- **Data:** `state.planner` has `prefs`, `tasks`, `off` and `made`. The parts are explained at the top of the core file. Every session has an `id` that never changes and an `at` with the time of its last change, and a deleted session keeps a record for 60 days. This is for the synchronisation in stage 3.
- **Choosing topics:** `needs()` gives each topic a score from the real results: share of marks (recent ones count more, and a few marks count little), days since the last question, mistakes that are not fixed, marks lost in mocks, the level compared with the target grade, and the next exam. The reasons that the page shows are the largest parts of that score.
- **Exam value:** `worth()` in `js/core/pastpapers.js` gives the share of the marks that each topic has in all the real papers of its subject (only the main topic of each question part). It adds up to 0.35 to the score, so topics with many exam marks come first, and every topic still gets its first session in time.
- **Updating:** `refresh()` runs once a day, for today up to the end of next week. It only replaces sessions that the app chose and nobody touched.
- **Doing a session:** it is a normal session with `plan: <id>`. `record()` counts it like any other, and `toPlan()` tells the planner. A finished round of flashcards and a finished mock tick off their session for today too. A session that is ticked off by hand adds no results.

## C# practice (upgrade stage 4)
See `docs/CSHARP.md`.
- **Every topic before its exam:** a topic that is switched on and was never tried gets a first session (`first: true`) at least two weeks before its next exam, or within 12 weeks if there is no exam date. First sessions take at least half of the topic time, and up to 85% if time is tight. If the topic has a "Learn it" page, the session is of the kind `learn` and opens that page. Switched-off topics are never planned or switched on: the planner page only says how many there are. `outlook()` gives the numbers for that card.
- **Weekly paper:** `prefs.paper` is the weekday (0 is Monday, -1 is never). `nextPast()` picks a real paper with at least 70% of its marks on topics that are switched on. The papers take turns, and the two newest years are kept for the last seven weeks. The session has the kind `past` and `from`, the id in `pastpapers.js`. It can take longer than the time of that day.
- **Exam dates:** `SUMMER` has the summer 2027 dates from Pearson and AQA. They are only used when the owner presses the button.

## Real past papers

- **Grade boundaries:** `js/core/boundaries.js` has the official boundaries of each paper, from the PDFs of Pearson and AQA. The specimen papers have none, and Pearson gave no A* for single papers in 2019 and 2020. A grade is shown only when all the marks are typed in.
- **Practise these now:** `lostItems()` in the planner core makes a session of about 30 minutes from the five topics with the most lost marks that are switched on.
- **Timer:** `js/core/paperclock.js` and the page `#/paperclock`. `state.paperClock` is only on this device, not in the backup or the account. The end is worked out from the start, so the clock goes on when the app is closed. A break of more than a minute means that the paper does not count as done in exam time.
`js/core/papers.js` (rules) and `js/ui/papers.js` (pages `#/papers` and `#/paper?id=`). One paper has a row for each question: number, topic, marks available, marks won and the reason for lost marks. Only finished rows count. `evidence()` in `js/core/plan.js` adds them to the answers from the app, so they count for the strength of a topic, mastery, the plan (reason "x of y marks lost in real papers") and, for a whole paper in exam time, readiness. The app does not contain any real exam questions, only links to the exam boards.

**The list of all public papers** is `js/core/pastpapers.js`: 66 papers with 2,036 question parts, and 146 links to the PDFs of Pearson and AQA. It has the number, marks and main topic of each part and no text from the papers, because the exam boards own that. "Enter my marks" starts a normal paper with those rows (`pastRows`) and with `from`, the id in the list. Such a paper shows short rows where only the marks are typed in. "Change" opens all fields of a row.
- **Where the data is from:** numbers and marks were read from the question papers and checked against the total of each paper. The topics were chosen by reading each question. A teacher has not checked them.
- **Not in the list:** summer 2026 (only for teachers for now), and AQA 2017 to 2019 (no longer public). The specimen papers of Pearson are not in it.
- **To add a paper:** add a line to `LIST` and run the unit tests. They check the marks, the topics, the question numbers and that the links go to the exam boards. The tests do not open the links. They were all opened on 31 December 2026.

## Large data set
`js/topics/lds.js`: 9 kinds of question, 11 with their versions, on the weather data of Maths Paper 3, in the topics 1.1, 2.2, 2.3 and 2.4. They start from the card on the Practice page and also come up like all others. The facts are from Pearson's file (read on 1 January 2027). The numbers are made up in the style of the data, and the questions say so. The data itself is Crown copyright and is not in the app.

## Private exam file
Practice for a real Skeleton Program, which must not be public. See `docs/EXAM-FILE.md`.

## Learn it pages
One page for each of the 157 topics that start switched off (`#/learn`, `#/lesson?topic=`). Each has the key idea, a common mistake, an example made by a question generator, and three easy questions. 31 examples from Computer Science also have steps that were written by hand. They belong to one version of the example: the topic line in `js/learn/` ends with a mark of that version, and a test fails if the generator changes. The three questions count like all others, but a topic is only turned on by the user.

## Accounts and sync (upgrade stage 3)
See `docs/ACCOUNTS.md`. Without an account none of it runs.

## Progress dashboard (upgrade stage 2)
- **Code:** `js/core/stats.js` (numbers), `js/ui/dash.js` (charts and cards), `tests/stats.test.mjs` and `tests/e2e-dash.cjs` (checks). The sections that were on the page before are still there, below the dashboard.
- **Data:** everything is worked out from `state.attempts` each time the page opens. Nothing new is counted or stored, except `state.scores`: the short record of every finished mock. The mocks themselves are still only kept for the last 10. Older progress gets this list from the mocks that it still has.
- **Time filter:** 7, 30 or 90 days with today included, or all time. It changes the totals, the charts, the comparison and the mocks. Mastery and readiness always use all results.
- **Mastery (0 to 100) of a topic** = share of marks × enough marks tried × even results × recent.
  - Share of marks: a level counts 0.6, 0.8, 1 or 1.2, and a result counts half after 90 days. Three hints take off a fifth, as in the rest of the app.
  - Enough: `1 - e^(-marks/20)`. Even: 0.85 to 1, from the last six questions. Recent: full for 14 days, then down to 0.7 after 120 days.
  - Foundation questions alone reach 55 at most, and Standard ones 75.
  - Groups: Learning, Developing from 40, Strong from 65, Mastered from 85. Mastered also needs 8 questions, 3 of them Exam-style or harder, on 2 different days.
- **Readiness (0 to 100) of a subject** = 60% average mastery of all its topics (0 if not started), 15% share of topics practised, 25% average of the last three mocks in Exam mode (0 if there are none). A* mocks (`top: true`) do not count here. It appears after 20 questions. The page says that it is not a grade and not a prediction.
- **Colours:** the three subject colours and the four steps of mastery were checked for colour blindness and contrast in both themes. Every chart also has a table.
