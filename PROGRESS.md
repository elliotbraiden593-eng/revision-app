# Progress

**Now:** stage 1 is built and tested. Waiting for the owner's feedback before adding topics.

## Done
- Interview, official specs, 321-point checklist (SPEC.md)
- Stage 1: the whole app, with friction (Maths 8.6, plus part of 8.2), loci (Further Maths 2.7) and the binary number system (CS 4.5.4)
- `npm test` runs everything in parallel: 200 seeds for every variant, a second method in Python, C# compile and run, unit tests, browser tests, offline list, question count

## Next
1. Stop for feedback on stage 1. Ask which topics haven't been taught yet, and how the PDF and stylus behave on the Galaxy tablet with Goodnotes.
2. Put the app on GitHub Pages: public repository, Settings, Pages, deploy from branch `main`, folder `/ (root)`.
3. Stage 2: small batches, weakest first, testing and committing each one. Rotate Mechanics, Statistics, Core Pure, FM1, D1 and CS. Pure comes last. Maths 8.2 still needs level-ground, lift and connected-particle questions.

## Adding a topic
1. Write `js/topics/<name>.js`. Each type has `make` and an independent `verify`.
2. Add it to the imports and `TOPICS` in `js/core/registry.js`, and to its paper in `js/core/plan.js`.
3. Add a second method to `tests/check.py` that uses only the parameters.
4. Run `npm run build` and `npm test`, look at the diagrams, tick SPEC.md, update this file, commit.

## Useful to know
- In a new cloud session: `pip install sympy`, `apt-get install dotnet-sdk-8.0`.
- In `check.py`, use `big()` for sines and cosines. Exact SymPy surds for angles such as 35 degrees take seconds each.
- Changing a generator changes what an old seed produces, so a mistake waiting for review may come back with different numbers.
- Theory and C# questions show "Unreviewed" until approved in the app (Topics, Review questions).
- The stylus has only been tested with simulated pen events, not on a real tablet.
