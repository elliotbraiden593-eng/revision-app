# Private exam file

AQA gives the Skeleton Program of an exam only to candidates and their teachers. So it must **never** be in this public repository or in the public app. The same is true for questions, solutions or notes that show what is in it.

The app can load such practice from a private file instead: `#/exam` (linked from Mocks and from C# programming). The repository has only the reader, the pages, and a made-up sample for the tests (`tests/exam-sample.mjs`).

## What is in the file
JSON with `app: "revision-exam"` and `version: 1`:

- `title`, `about`, `program` (C#), `files` (data files)
- `guide`: `[{ title, text }]`
- `asks`: written questions that the user marks with a mark scheme: `{ id, topic, level, group, title, ask, code, marks: [points], need, model }`. `need` is the most marks if there are more points than marks.
- `tasks`: the same kinds as the C# exercises: `write`, `fix`, `predict`, `trace`. `start` is the program if it is left out. `show` is the solution as `[[text, code]]`. In the code, lines with `+` are new and lines with `-` go.

Ids have only small letters and digits. They must not be the same as an id in `js/code/`. Topics are written like `4.1.2.3`.

## Rules
- `js/core/exam.js` checks everything when a file is loaded. Texts are plain text with a little markup (`rich`), so a file cannot bring in page elements or scripts.
- The file is stored under `exam` and the answers under `exam-log` in the database on the device. They are not in the backup and are never sent to the account. The page says so.
- The results go into `state.attempts` like all others, with the type `code:<id>`. They have no text in them.
- To check a file before it is given to someone, run every solution with the compiler of the app, and make sure that the unchanged program fails each task (`check` in `js/core/code.js`).
