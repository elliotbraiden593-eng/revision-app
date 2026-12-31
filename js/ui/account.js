// The Account page, and the small sign at the top that shows if everything is synced.
import { h, btn, dialog, mins, plural, toast } from './dom.js';
import { backup, meta, readMeta, state } from './store.js';
import { SUBJECTS } from '../core/registry.js';
import * as C from './cloud.js';

const SHORT = { choose: 'Not linked', sync: 'Syncing', ok: 'Synced', wait: 'Offline', error: 'Not synced', login: 'Sign in again', full: 'Partly synced' };
export function chip() { const e = document.getElementById('cloud'), { is } = C.status; e.hidden = is === 'off'; if (is === 'off') return; e.dataset.is = is; e.replaceChildren(h('i', { 'aria-hidden': 'true' }), SHORT[is]); e.setAttribute('aria-label', `Account: ${SHORT[is]}`); }
const ago = t => { const m = Math.round((Date.now() - t) / 60000); return !t ? 'never' : m < 1 ? 'just now' : m < 60 ? `${mins(m)} ago` : new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); };
const longer = () => { const s = C.status; return { sync: s.left ? `Syncing. ${plural(s.left, 'change')} to send.` : 'Syncing…', ok: `Everything is synced. Last time: ${ago(s.at)}.`, wait: `No connection to your account. Everything is saved on this device and is sent later. Last sync: ${ago(s.at)}.`, error: s.why, login: 'You were signed out. Your progress is still on this device. Sign in again to sync it.', full: `Your account is full. ${plural(s.left, 'item')} could not be copied to it, but nothing is lost on this device. Delete some old mistakes with pen working to make space.` }[s.is] || ''; };

const LONG = 8; let view = 'in', mail = '', shown = null; // which form, and the email address that was typed
const field = (id, label, props) => { const i = h('input', { id, name: id, required: true, ...props }); return { i, el: h('div', { class: 'field' }, h('label', { for: id }, label), i, props.type === 'password' ? btn('Show password', e => { const on = i.type === 'password'; i.type = on ? 'text' : 'password'; e.target.textContent = on ? 'Hide password' : 'Show password'; }, 'small') : null) }; };
/** A form with one main button. `go` gets the values and may return a text to show. */
function form(name, fields, label, go, ...more) {
  const say = h('p', { class: 'problem', role: 'alert', hidden: true }), b = h('button', { type: 'submit', class: 'btn primary' }, label), show = (text, cls = 'problem') => { say.className = cls; say.textContent = text; say.hidden = !text; };
  const el = h('form', { 'aria-label': name, noValidate: true, onsubmit: async e => {
    e.preventDefault(); show(''); const v = fields.map(f => (f.i.type === 'email' ? f.i.value.trim() : f.i.value)), empty = fields.findIndex((f, k) => !v[k]); if (empty >= 0) { show('Fill in every box.'); return fields[empty].i.focus(); }
    b.disabled = true; b.textContent = 'One moment…'; try { const text = await go(...v); if (text) show(text, 'good'); } catch (x) { show(x.plain || C.problem(x)); more.find(m => m?.dataset?.on === x?.code)?.removeAttribute('hidden'); } finally { b.disabled = false; b.textContent = label; } } }, fields.map(f => f.el), say, b, more); return el;
}
const plain = text => Object.assign(new Error(text), { plain: text }), strong = p => { if (p.length < LONG) throw plain(`Use at least ${LONG} characters for the password.`); };
const email = () => field('email', 'Email address', { type: 'email', autocomplete: 'username', inputMode: 'email', value: mail, oninput: e => (mail = e.target.value.trim()) }), pass = (label, auto, id = 'password') => field(id, label, { type: 'password', autocomplete: auto });

function outside(main, note) {
  const swap = v => { view = v; outside(main); main.querySelector('form input').focus(); }, tab = (v, l) => btn(l, () => swap(v), 'small', { 'aria-pressed': String(view === v) });
  const again = h('button', { type: 'button', class: 'btn', hidden: true, onclick: async () => { try { await C.sendAgain(mail); toast('Sent again.'); } catch (e) { toast(C.problem(e)); } } }, 'Send the email again'); again.dataset.on = 'email_not_confirmed';
  const forms = {
    in: () => form('Sign in', [email(), pass('Password', 'current-password')], 'Sign in', async (e, p) => { await C.signIn(e, p); draw(main); }, again, btn('I forgot my password', () => swap('forgot'), 'link')),
    up: () => form('Create an account', [email(), pass(`Password (at least ${LONG} characters)`, 'new-password')], 'Create account', async (e, p) => { strong(p); if (await C.signUp(e, p)) return void draw(main); return 'Almost done. We sent you an email. Open the link in it on this device, and you are signed in. If nothing comes, look in your spam folder. If you already have an account, sign in instead.'; }),
    forgot: () => form('Reset your password', [email()], 'Send me a link', async e => { await C.forgot(e); return 'If there is an account with this address, a link is on its way. Open it on this device to choose a new password.'; }) };
  main.replaceChildren(h('h1', { tabIndex: -1 }, 'Account'), h('p', { class: 'lead' }, 'You do not need an account. Everything in this app works without one, also offline.'), note ? h('p', { class: 'note' }, note) : '',
    h('section', { class: 'card account' }, h('div', { class: 'seg', role: 'group', 'aria-label': 'Account' }, tab('in', 'Sign in'), tab('up', 'Create account')), forms[view]()),
    h('section', {}, h('h2', {}, 'What an account does'), h('ul', {}, ['Your answers, mistakes, flashcards, plan, mocks, real past papers and pen working are the same on every device.', 'Everything is still saved on the device first. Without internet you just carry on, and it syncs later.', 'Other users cannot see your progress. Your email address is only used to sign you in.', 'You can download or delete everything in your account at any time.'].map(t => h('li', {}, t)))));
}

const file = (parts, name) => { const a = h('a', { href: URL.createObjectURL(new Blob(parts, { type: 'application/json' })), download: `${name}-${new Date().toISOString().slice(0, 10)}.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
const what = () => [plural(state.attempts.length, 'answered question'), plural(state.mistakes.length, 'mistake'), plural(Object.keys(state.cards.seen).length, 'flashcard'), ...(Object.keys(state.code).length ? [plural(Object.keys(state.code).length, 'C# program')] : []), ...(state.papers.length ? [plural(state.papers.length, 'real past paper')] : [])].join(', ');
function choose(main, u) {
  const wait = f => async e => { e.target.disabled = true; try { await f(); draw(main); } catch (x) { toast(C.problem(x)); e.target.disabled = false; } }, other = C.status.other;
  main.replaceChildren(h('h1', { tabIndex: -1 }, 'Account'), h('section', { class: 'card account' }, h('h2', {}, 'What should happen with the progress on this device?'), h('p', {}, `This device has ${what()}. You are signed in as `, h('b', {}, u.email), '.', other ? ' This progress was used with a different account before.' : ''),
    h('ul', { class: 'plain picks' }, h('li', {}, btn('Add it to my account', wait(C.connect), other ? '' : 'primary'), h('p', { class: 'muted' }, 'Choose this if it is your own progress. It is put together with what is already in your account. Nothing is deleted.')), h('li', {}, btn('Keep it apart', wait(C.separate), other ? 'primary' : ''), h('p', { class: 'muted' }, 'Choose this if someone else uses this device. You start with only what is in your account. The progress of the other person stays here and comes back after you sign out and remove yours.')), h('li', {}, btn('Sign out', wait(() => C.signOut(false)), 'link')))),
    h('p', { class: 'muted' }, 'If you are not sure, ', btn('export a backup', async () => file(await backup(), 'revision-backup'), 'link'), ' first.'));
}

async function inside(main, u, reset) {
  const line = h('p', { class: 'syncline', role: 'status' }), sum = h('div', {}), name = h('input', { id: 'username', type: 'text', maxLength: 40, autocomplete: 'nickname', placeholder: 'Not set' }), P = state.planner.prefs, before = await C.getBefore();
  shown = () => { if (!line.isConnected) return; line.dataset.is = C.status.is; line.replaceChildren(h('i', { 'aria-hidden': 'true' }), h('span', {}, longer())); sum.textContent = `On this device: ${what()}.`; };
  const saveName = h('form', { 'aria-label': 'Your name', onsubmit: async e => { e.preventDefault(); try { await C.setName(name.value); toast('Name saved.'); } catch (x) { toast(C.problem(x)); } } }, h('div', { class: 'field' }, h('label', { for: 'username' }, 'Name (only you see it)'), name), h('button', { type: 'submit', class: 'btn' }, 'Save name'));
  const change = form('Change password', [pass(`New password (at least ${LONG} characters)`, 'new-password')], 'Save new password', async p => { strong(p); await C.newPassword(p); if (reset) toast('Your new password is saved.'); return 'Your new password is saved.'; });
  const leaving = () => { const synced = ['ok', 'sync'].includes(C.status.is); /* signOut(true) syncs once more, and removes nothing if that fails */ dialog('Sign out?', h('div', {}, h('p', {}, 'Your progress can stay on this device, or it can be removed from it. It stays in your account in both cases.'), synced ? null : h('p', { class: 'note' }, 'Not everything is in your account yet, so it cannot be removed from this device now.')), [['Cancel'], ...(synced ? [['Sign out and remove it here', async () => { if (!(await C.signOut(true))) { draw(main); toast('Not signed out. This device could not check that everything is in your account.'); } }, 'danger']] : []), ['Sign out', async () => { await C.signOut(false); draw(main); }, 'primary']]); };
  const erase = () => { const p = pass('Your password', 'current-password', 'delpass'), say = h('p', { class: 'problem', role: 'alert', hidden: true }); dialog('Delete your account?', h('div', { class: 'account' }, h('p', {}, 'This deletes your account and everything in it, for good. Your other devices stop syncing. The progress on this device stays here.'), p.el, say), [['Cancel'], ['Delete account', async () => { try { await C.deleteAccount(p.i.value); draw(main); toast('Your account is deleted.'); } catch (x) { say.textContent = C.problem(x); say.hidden = false; return false; } }, 'danger']]); };
  main.replaceChildren(h('h1', { tabIndex: -1 }, 'Account'),
    reset ? h('section', { class: 'card account' }, h('h2', {}, 'Choose a new password'), change) : '',
    h('section', { class: 'card account' }, h('h2', {}, 'Sync'), line, sum, h('div', { class: 'row' }, btn('Sync now', () => C.sync(), 'primary'))),
    h('section', { class: 'card account' }, h('h2', {}, 'You'), h('dl', { class: 'facts2' }, h('dt', {}, 'Email'), h('dd', {}, u.email), h('dt', {}, 'Subjects'), h('dd', {}, P ? P.subjects.map(s => `${SUBJECTS[s].name}${P.targets[s] ? ` (target ${P.targets[s]})` : ''}`).join(', ') : 'Not chosen yet')), saveName, h('a', { href: '#/planner?setup=1' }, 'Change subjects and target grades')),
    reset ? '' : h('details', { class: 'card account' }, h('summary', {}, 'Change password'), change),
    h('section', { class: 'card account' }, h('h2', {}, 'Your data'), h('div', { class: 'row' }, btn('Download everything in my account', async e => { e.target.disabled = true; try { file([JSON.stringify(await C.everything(), null, 1)], 'revision-account'); } catch (x) { toast(C.problem(x)); } e.target.disabled = false; }), before ? btn('Download the progress from before the first sync', async () => file(await backup(before.state), 'revision-before-sync')) : null), h('p', { class: 'muted' }, 'Pages that you leave open, unfinished sessions and the choice of keypad or keyboard stay on each device.')),
    h('div', { class: 'row' }, btn('Sign out', leaving), btn('Delete my account', erase, 'danger')));
  let typed = false; name.oninput = () => (typed = true); shown(); C.getName().then(n => { if (!typed) name.value = n; }).catch(() => { name.placeholder = 'Needs internet'; });
}
document.addEventListener('sync-status', () => shown?.());
async function draw(main, got) {
  if (document.body.dataset.page !== 'account') return; shown = null; if (!C.signedIn() || C.status.is === 'login') return outside(main, got?.error || (C.status.is === 'login' ? longer() : ''));
  let u = null; try { u = await C.user(); } catch { /* shown below */ } if (document.body.dataset.page !== 'account') return;
  if (!u) return navigator.onLine === false ? void main.replaceChildren(h('h1', { tabIndex: -1 }, 'Account'), h('p', {}, 'You are signed in, but there is no internet connection now. Everything is saved on this device.')) : outside(main);
  if (!meta && u) { await readMeta().catch(() => null); if (document.body.dataset.page !== 'account') return; } // the app may still be starting
  if (!meta || meta.uid !== u.id) return choose(main, u); await inside(main, u, got?.type === 'recovery'); if (got?.type === 'signup') toast('Your email address is confirmed.');
}
export function accountPage(main, params, got) { main.replaceChildren(h('h1', { tabIndex: -1 }, 'Account'), h('p', {}, 'One moment…')); draw(main, got); }
