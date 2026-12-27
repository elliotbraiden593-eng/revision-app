`editor.min.js` is made from `tools/editor.js` and these packages (all MIT, see `LICENSE`): @codemirror/state 6.7.6, view 6.44.5, commands 6.11.2, language 6.13.1, legacy-modes 6.5.5, autocomplete 6.20.4, lint 6.9.8 and @lezer/highlight 1.2.5.

    npm i <the packages above> esbuild
    npx esbuild editor.js --bundle --format=esm --minify --target=es2022 --legal-comments=none --outfile=editor.min.js
