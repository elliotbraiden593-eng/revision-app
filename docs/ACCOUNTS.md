# Accounts and sync (upgrade stage 3)

The app works without an account and without internet. An account copies the progress to a Supabase database, so that it is the same on every device.

## How it works
- **The device comes first.** Every answer is saved in IndexedDB as before. A few seconds later `js/ui/cloud.js` sends what is new. Without internet it waits and tries again.
- **Pieces.** `js/core/sync.js` cuts the progress into small pieces (one answer, one repeat, one flashcard, one day of the plan ...). The same piece has the same name on every device, so nothing is ever counted twice, also after importing the same backup on two devices.
- **One round** (`js/core/engine.js`): first read everything new from the account, then send everything new from here.
- **Two devices changed the same piece:** the newer change counts. For a day of the plan, everything that was done, moved or added on either device stays. A deletion only counts if it is newer than the last change.
- **Old devices cannot replace newer data.** With every change a device says which version it knew. If the account has a newer one, the change is refused, and the device reads that first.
- **Backups and old tabs.** After importing a backup, nothing that is missing counts as deleted. Everything is compared again from the start.
- **Before the first sync** the device keeps a copy of its progress ("Download the progress from before the first sync" on the Account page).
- **Two people on one device:** the second account gets its own database in the browser. Progress is only added to an account after its owner says so.
- **What is not synced:** the open session with its pen working, unfinished rounds of flashcards and "Pick the method", keypad or keyboard, and the date of the last backup.
- **Mastery and statistics are not stored.** They are worked out from the answers on each device, so they are always the same as the answers.

## Database
`supabase/migrations/` (all files are applied to the real project, except `20261231200000_past_papers.sql`, which must be applied before the past papers go live):

| Table | What it holds | Who can use it |
|---|---|---|
| `public.items` | one row for each piece of progress, with a change number | its owner can read; changes only through `sync_push` |
| `public.profiles` | the name that a person chose | its owner can read; changes only through `save_profile` |
| `private.heads` | last change number and space used | nobody from outside |

Functions: `sync_pull`, `sync_push`, `save_profile`, `delete_account` (needs the password typed in the last ten minutes). Row Level Security is on for every table. Limits for each account: 150,000 pieces, 100 MB, and 2 MB for one piece.

Email addresses and passwords are kept by Supabase Auth, not by this app. There is no secret key in the app. The two values in `js/config.js` are made to be public.

## Settings of the real project (in the Supabase dashboard)
1. **Authentication, URL Configuration:** Site URL `https://elliotbraiden593-eng.github.io/revision-app/`, and the same address under Redirect URLs. Without this, the links in emails go to the wrong place.
2. **Authentication, Providers, Email:** "Confirm email" on, minimum password length 8.
3. **Emails.** The built-in email service only sends to members of the Supabase team, and only a few emails each hour. Before other people can make an account, set up your own email service under Authentication, Emails, SMTP Settings.

## Tests
- `tests/sync.test.mjs`: the rules for putting devices together, with 40 random stories of three devices. No network needed.
- `supabase/tests/security.sql`: 44 checks of the database rules. Everything is undone at the end.
- `tests/cloud.cjs`: the real app in a browser against a real Supabase on this computer. It needs Docker:

      npx supabase start -x studio,realtime,storage-api,imgproxy,edge-runtime,logflare,vector,postgres-meta,supavisor
      psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -v ON_ERROR_STOP=1 -f supabase/tests/security.sql
      node tests/cloud.cjs

  `node tests/run.mjs` includes it, and says "NOT CHECKED" if there is no local Supabase.

## Good to know
- After an account is deleted, other devices are told "Sign in again" at their next sync. Their progress stays on them.
- Removing the progress from a device while signing out only happens after a last sync that worked.
- Supabase's own check of the project gives two warnings about `rls_auto_enable()`. Supabase made that function itself. It only works as a trigger inside the database, and calling it from outside gives an error.
