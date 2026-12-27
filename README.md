# Revision

A-level practice for Maths (Edexcel 9MA0), Further Maths (Edexcel 9FM0 with FM1 and D1) and Computer Science (AQA 7517, C#). It runs in the browser, works offline, needs no login and keeps all progress on your device.

- **Run it here:** `npm run serve`, then open http://localhost:8080
- **Test it:** `npm test` (needs Node 22, Python with SymPy, the .NET 8 SDK and Playwright with Chromium)
- **Count the questions:** `npm run count`
- **After changing any app file:** `npm run build` refreshes the offline list in `sw.js`

`SPEC.md` holds the design and the topic checklist. `PROGRESS.md` says what is done and what comes next.

`docs/` says how the app is built, how accounts work, and how C# programs run.

All questions and exercises are original. `vendor/` has KaTeX, CodeMirror, supabase-js, and .NET with the Roslyn compiler (all MIT), and the Atkinson Hyperlegible fonts (OFL), with their licences.
