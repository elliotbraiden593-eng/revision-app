// The account: signing in, and when to sync. The app works without all of this. The sign-in code is only loaded when it is needed.
import { CLOUD } from '../config.js';
import { run } from '../core/engine.js';
import { codes, freshMeta, pieces, stamp } from '../core/sync.js';
import { dbName, getBefore, hasProgress, keepBefore, MAIN, meta, readMeta, setMeta, state, syncStore, useDb, wipe } from './store.js';

const KEY = 'revision-auth', DBS = 'revision-dbs', LOCK = 'revision-sync', EVERY = 5 * 60000, WAIT = [10000, 30000, 60000, 300000];
const read = k => { try { return localStorage.getItem(k); } catch { return null; } }, write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* not allowed here */ } };
export const signedIn = () => !!read(KEY);
/** off: no account. choose: signed in, but this device is not connected yet. sync, ok, wait (no internet), error, login (sign in again), full. */
export let status = { is: 'off', at: 0, left: 0 };
const tell = (is, more = {}) => { status = { ...status, left: 0, ...more, is }; document.dispatchEvent(new Event('sync-status')); };

// Signing in ----------
let client = null;
async function auth() {
  if (!client) { const { GoTrueClient } = await import('../../vendor/supabase/auth.min.js'); client = new GoTrueClient({ url: `${CLOUD.url}/auth/v1`, headers: { apikey: CLOUD.key }, storageKey: KEY, storage: localStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, flowType: 'implicit' }); client.onAuthStateChange(e => { if (e === 'SIGNED_OUT' && !['off', 'login'].includes(status.is)) tell('login'); }); }
  return client;
}
const TEXT = {
  invalid_credentials: 'The email address or the password is not right.', email_not_confirmed: 'Confirm your email address first. Use the link in the email that we sent.', user_already_exists: 'There is already an account with this email address. Sign in instead.', email_exists: 'There is already an account with this email address. Sign in instead.',
  weak_password: 'Choose a stronger password: at least 8 characters, and not a common one.', same_password: 'The new password must be different from the old one.', over_email_send_rate_limit: 'Too many emails were asked for. Wait an hour, then try again.', over_request_rate_limit: 'Too many tries. Wait a few minutes, then try again.',
  email_address_not_authorized: 'New accounts are not open for this email address yet.', email_address_invalid: 'That does not look like an email address.', validation_failed: 'That does not look like an email address.', signup_disabled: 'New accounts are closed at the moment.', otp_expired: 'That link is no longer valid. Links work once, for one hour. Ask for a new one.', access_denied: 'That link is no longer valid. Ask for a new one.', user_not_found: 'This account no longer exists.', session_not_found: 'Sign in again.', refresh_token_not_found: 'Sign in again.'
};
export const problem = e => TEXT[e?.code] || (e?.name === 'AuthRetryableFetchError' || e instanceof TypeError || e?.name === 'TimeoutError' ? (navigator.onLine === false ? 'There is no internet connection.' : 'The account server cannot be reached. Try again later.') : 'Something went wrong. Try again later.');
const need = ({ data, error }) => { if (error) throw error; return data; };
const home = () => location.href.split('#')[0].split('?')[0];
export const user = async () => { const { data: { session } } = await (await auth()).getSession(); return session?.user || null; };
export async function signIn(email, password) { const { user: u } = need(await (await auth()).signInWithPassword({ email, password })); await arrive(u); }
/** Returns true if the account can be used at once, or false if the email address must be confirmed first. */
export async function signUp(email, password) { const { user: u, session } = need(await (await auth()).signUp({ email, password, options: { emailRedirectTo: home() } })); if (!session) return false; await arrive(u); return true; }
export const sendAgain = async email => need(await (await auth()).resend({ type: 'signup', email, options: { emailRedirectTo: home() } }));
export const forgot = async email => need(await (await auth()).resetPasswordForEmail(email, { redirectTo: home() }));
export const newPassword = async password => need(await (await auth()).updateUser({ password }));
/** Is this the password of the account? Also starts a fresh sign-in, which deleting an account needs. */
export const checkPassword = async password => { const u = await user(); need(await (await auth()).signInWithPassword({ email: u.email, password })); };

/** A link from an email brings the sign-in with it, or a reason why it does not work. Returns null for a normal address. */
export async function landing(hash) {
  const p = new URLSearchParams(hash.replace(/^#/, '')); if (!p.has('access_token') && !p.has('error_code') && !p.has('error_description')) return null;
  history.replaceState(null, '', `${home()}#/account`); if (!p.has('access_token')) return { error: TEXT[p.get('error_code')] || TEXT.access_denied };
  try { const { user: u } = need(await (await auth()).setSession({ access_token: p.get('access_token'), refresh_token: p.get('refresh_token') || '' })); await arrive(u); return { type: p.get('type') === 'recovery' ? 'recovery' : 'signup' }; } catch (e) { return { error: problem(e) }; }
}

// Which progress belongs to which account ----------
const dbs = () => { try { return JSON.parse(read(DBS)) || {}; } catch { return {}; } };
/** After signing in. Progress that is already here is only added to the account when its owner says so (status `choose`). */
const arrive = async u => { if (await settle(u)) await sync(0); };
/** True if this device is now connected to the account. */
async function settle(u) {
  await readMeta(); if (meta?.uid === u.id) return true;
  const own = dbs()[u.id]; if (own && own !== dbName()) { useDb(own); return false; }
  if (meta || hasProgress()) { tell('choose', { other: !!meta }); return false; } await join(u); return true;
}
const join = u => { write(DBS, JSON.stringify({ ...Object.fromEntries(Object.entries(dbs()).filter(([, name]) => name !== dbName())), [u.id]: dbName() })); return setMeta(freshMeta(u.id)); };
const openNew = uid => { const name = `${MAIN}-${uid}`; write(DBS, JSON.stringify({ ...dbs(), [uid]: name })); useDb(name); };
/** Adds the progress on this device to the account. */
export async function connect() { const u = await user(); if (!u) return tell('login'); await join(u); await sync(0); }
/** Leaves the progress on this device alone, and starts with only what is in the account. */
export async function separate() { const u = await user(); if (!u) return tell('login'); openNew(u.id); }
/** `remove`: also take the progress off this device. Only after a last sync that really worked, so that nothing is lost. */
export async function signOut(remove) {
  if (remove) { await busy; await sync(); if (status.is !== 'ok') return false; }
  const uid = meta?.uid; clearTimeout(timer); try { await (await auth()).signOut({ scope: 'local' }); } catch { /* signed out here in any case */ } write(KEY, null); tell('off');
  if (!remove) return true; const { [uid]: _, ...rest } = dbs(); write(DBS, JSON.stringify(rest)); await wipe(); useDb(MAIN); return true;
}
/** Deletes the account and everything in it. The progress on this device stays. */
export async function deleteAccount(password) { await checkPassword(password); await rpc('delete_account', {}); const uid = meta?.uid; await setMeta(null); const { [uid]: _, ...rest } = dbs(); write(DBS, JSON.stringify(rest)); try { await (await auth()).signOut({ scope: 'local' }); } catch { /* the account is gone */ } write(KEY, null); clearTimeout(timer); tell('off'); }

// The server ----------
async function call(path, options = {}) {
  const { data: { session } } = await (await auth()).getSession(); if (!session) throw Object.assign(new Error('login'), { login: true });
  const r = await fetch(`${CLOUD.url}/rest/v1/${path}`, { ...options, signal: AbortSignal.timeout(60000), headers: { apikey: CLOUD.key, Authorization: `Bearer ${session.access_token}`, 'Content-Type': 'application/json' } });
  if (r.status === 401 || r.status === 403) throw Object.assign(new Error('login'), { login: r.status === 401 }); if (!r.ok) throw Object.assign(new Error(`server ${r.status}`), { status: r.status }); const t = await r.text(); return t ? JSON.parse(t) : null;
}
const rpc = (name, args) => call(`rpc/${name}`, { method: 'POST', body: typeof args === 'string' ? args : JSON.stringify(args) });
export const getName = async () => (await call('profiles?select=username'))?.[0]?.username || '';
export const setName = username => rpc('save_profile', { p_username: username });
/** Everything that the account holds, as plain data. */
export async function everything() { const u = await user(), items = []; let after = 0; for (;;) { const page = await rpc('sync_pull', { p_after: after }); for (const { k, i, d, c } of page.items) if (d !== null) items.push({ kind: k, id: i, changed: new Date(c).toISOString(), data: d }); if (!page.more) break; after = page.items.at(-1).r; } return { app: 'revision-app', account: { email: u.email, created: u.created_at, username: await getName() }, downloaded: new Date().toISOString(), items }; }
export { getBefore };

// When to sync ----------
let timer = 0, busy = null, again = false, tries = 0, noted = 0;
const io = Object.create(syncStore, { pull: { value: after => rpc('sync_pull', { p_after: after }) }, push: { value: text => rpc('sync_push', `{"p_items":${text}}`) }, left: { value: n => { if (status.is === 'sync') tell('sync', { left: n }); } } });
async function round() {
  if (navigator.onLine === false) return tell('wait'); const u = await user(); if (!u) return tell(signedIn() ? 'wait' : 'login');
  await (navigator.locks ? navigator.locks.request(LOCK, () => once(u)) : once(u));
}
async function once(u) {
  if (!(await settle(u))) return;
  tell('sync'); if (!meta.first) { await keepBefore(); meta.first = Date.now(); } const { full } = await run(io); meta.ok = Date.now(); await setMeta(meta); tries = 0; tell(full ? 'full' : 'ok', { at: meta.ok, left: full });
}
/** Syncs now, or after a short time. Only one round runs at once. */
export function sync(ms = 0) {
  clearTimeout(timer); if (!signedIn()) return Promise.resolve(); if (ms) { timer = setTimeout(() => sync(), ms); return Promise.resolve(); } if (busy) { again = true; return busy; }
  busy = round().catch(e => { if (e.login) return tell('login'); if (e.message === 'space') return tell('error', { why: 'There is not enough free space on this device for everything in your account.' }); const off = navigator.onLine === false || e instanceof TypeError || e.name === 'TimeoutError' || e.name === 'AuthRetryableFetchError'; tell(off ? 'wait' : 'error', { why: off ? '' : 'The account server had a problem. Your progress is safe on this device, and the app tries again.' }); timer = setTimeout(() => sync(), WAIT[Math.min(tries++, WAIT.length - 1)]); })
    .finally(() => { busy = null; if (again) { again = false; sync(1000); } else if (status.is === 'ok') timer = setTimeout(() => sync(), EVERY); });
  return busy;
}
/** Starts when the app opens. Without an account it does nothing. */
export async function startCloud() {
  addEventListener('online', () => sync(0)); addEventListener('offline', () => { if (signedIn() && status.is !== 'choose') tell('wait'); });
  document.addEventListener('visibilitychange', () => { if (signedIn() && status.is !== 'choose') sync(document.hidden ? 0 : 300); });
  document.addEventListener('progress-saved', () => { if (!meta) return; clearTimeout(noted); noted = setTimeout(() => { if (!meta) return; stamp(meta, codes(pieces(state)), Date.now()); setMeta(meta); if (signedIn() && !['choose', 'login'].includes(status.is)) sync(3000); }, 700); });
  if (!signedIn()) return; await readMeta().catch(() => null); tell(meta ? 'sync' : 'choose', { at: meta?.ok || 0 }); sync(0);
}
