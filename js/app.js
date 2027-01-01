import { load, meetTopics } from './ui/store.js';
import { TOPICS } from './core/registry.js';
import { toast } from './ui/dom.js';
import { savedPage, askSaved } from './ui/saved.js';
import { mocks, pastMock } from './ui/mocks.js';
import { papersPage, paperPage, clockPage, leaveClock } from './ui/papers.js';
import { learnPage, lessonPage } from './ui/learn.js';
import { today, practicePage, progress, topicsPage, review, settings, applyTheme } from './ui/pages.js';
import { sessionPage, printPage, leave } from './ui/session.js';
import { mistakesPage, mistakePage } from './ui/book.js';
import { methodPage } from './ui/methods.js';
import { plannerPage, freshPlan } from './ui/planner.js';
import { accountPage, chip } from './ui/account.js';
import { landing, startCloud } from './ui/cloud.js';
import { penTest } from './ui/pentest.js';
import { codePage, exercisePage, leaveCode } from './ui/code.js';
import { examPage, leaveExam } from './ui/exam.js';
import { cardsPage, myCards, checkCards, leaveCards } from './ui/cards.js';
const main = document.getElementById('main'), routes = { '': today, practice: practicePage, session: sessionPage, mocks, progress, topics: topicsPage, review, settings, print: printPage, mistakes: mistakesPage, mistake: mistakePage, method: methodPage, cards: cardsPage, mycards: myCards, checkcards: checkCards, pentest: penTest, saved: savedPage, pastmock: pastMock, planner: plannerPage, account: accountPage, code: codePage, exercise: exercisePage, papers: papersPage, paper: paperPage, paperclock: clockPage, learn: learnPage, lesson: lessonPage, exam: examPage }, inside = { paperclock: 'mocks', papers: 'mocks', paper: 'mocks', learn: 'topics', lesson: 'topics', code: 'practice', exam: 'practice', exercise: 'practice', account: 'settings', saved: 'practice', pastmock: 'mocks', pentest: 'settings', mistakes: 'progress', mistake: 'progress', method: 'practice', cards: 'practice', mycards: 'practice', checkcards: 'practice' };
function route(first) {
  leave(); leaveCards(); leaveCode(); leaveExam(); leaveClock(); const [path, q = ''] = location.hash.replace(/^#\/?/, '').split('?'), page = routes[path] ? path : '';
  document.body.dataset.page = page || 'today'; for (const a of document.querySelectorAll('nav.tabs a, .gear')) a.toggleAttribute('aria-current', a.getAttribute('href') === `#/${inside[page] || page}`) && a.setAttribute('aria-current', 'page');
  document.querySelectorAll('dialog').forEach(d => d.close()); routes[page](main, new URLSearchParams(q)); window.scrollTo(0, 0);
  document.title = `${main.querySelector('h1')?.textContent || 'Today'} – Revision`; if (first !== true) main.querySelector('h1')?.focus({ preventScroll: true }); askSaved();
}
document.addEventListener('saved-changed', () => { if (document.body.dataset.page === 'saved') savedPage(main); });
await load(); await meetTopics(TOPICS); await freshPlan(); applyTheme(); chip(); document.addEventListener('sync-status', chip);
if (/^#.*(access_token|error_code|error_description)=/.test(location.hash)) { const got = await landing(location.hash); route(true); if (got) accountPage(main, new URLSearchParams(), got); } else route(true);
addEventListener('hashchange', route); startCloud();
// Something arrived from another device or another tab. Pages that only show progress are drawn again, but never while someone is typing or choosing.
document.addEventListener('progress-changed', () => { applyTheme(); if (!['today', 'planner', 'progress', 'topics', 'mistakes', 'saved', 'papers', 'learn'].includes(document.body.dataset.page) || document.querySelector('dialog[open]') || document.activeElement?.matches('input, select, textarea, [contenteditable]')) return; const y = scrollY; route(true); scrollTo(0, y); });
document.addEventListener('click', async e => { const b = e.target.closest?.('[data-copy]'); if (!b) return; try { await navigator.clipboard.writeText(b.closest('details').querySelector('pre').textContent); toast('Copied. Paste it into your C# editor.'); } catch { toast('Copying is blocked here. Select the text and copy it.'); } });
document.addEventListener('storage-failed', () => toast('Your progress could not be saved. Check that the device has free space.'));
document.addEventListener('mistake-cut', () => toast('Your marks are saved, but there was no space for your answers and pen working.', ['Make space', () => (location.hash = '#/settings')]));
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller; let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloading) { reloading = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js').then(reg => { const offer = w => toast('A new version is ready.', ['Update', () => w.postMessage('activate')]); if (reg.waiting && had) offer(reg.waiting); reg.addEventListener('updatefound', () => { const w = reg.installing; w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); }); }); }).catch(() => {});
}
