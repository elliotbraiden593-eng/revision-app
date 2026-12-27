`auth.min.js` is `GoTrueClient` from `@supabase/auth-js` 2.121.0 (MIT licence, see `LICENSE`), made into one file with:

    echo 'export { GoTrueClient } from "@supabase/auth-js";' > a.js
    npx esbuild a.js --bundle --format=esm --minify --target=es2022 --outfile=auth.min.js

It is only loaded when someone opens an account form or is signed in.
