// Flashcards: the cards of the app and the owner's own cards, rounds, and when each card comes back. These results are kept apart from marks and mistakes.
import { PURE } from '../cards/pure.js';
import { APPLIED } from '../cards/applied.js';
import { FURTHER } from '../cards/further.js';
import { CS } from '../cards/cs.js';
import { TOPICS, SUBJECTS } from './registry.js';
import { GAPS, addDays } from './schedule.js';

export const SIZES = [10, 20, 30];
export const LIMIT = 2000; // characters on one side of an own card
/** One line for each card. `page` is the page of the Pearson booklet, or 0 when the card is not in it. `open` means that no second method can check it, so it needs approval. */
export function parse(text, prefix) {
  const out = []; let topic = '';
  for (const line of text.split('\n')) {
    if (!line.trim()) continue; if (line.startsWith('# ')) { topic = line.slice(2).trim(); continue; }
    const [id, label, front, back, ...rest] = line.split(' ¦ '), m = /^(?:L|B(\d+))(\?)?$/.exec(label || ''); if (!m || !back || rest.length) throw new Error(`Card line not complete: ${line.slice(0, 60)}`);
    out.push({ id: `${prefix}.${id}`, topic, subject: TOPICS[topic]?.subject, page: +(m[1] || 0), open: !!m[2], front, back });
  }
  return out;
}
export const CARDS = [...parse(PURE, 'p'), ...parse(APPLIED, 'a'), ...parse(FURTHER, 'f'), ...parse(CS, 'c')];
const BY = new Map(CARDS.map(c => [c.id, c]));
const own = c => ({ ...c, own: true, page: 0, open: false });
export const findCard = (state, id) => BY.get(id) || (x => (x ? own(x) : null))(state.cards.own.find(c => c.id === id));
export const isOpen = (state, c) => c.open && !state.approved[`card:${c.id}`];

/** Cards that can be shown: topics that are switched off and reported cards are left out. */
export function cardPool(state, f = {}) {
  const off = new Set(state.notTaught || []), hidden = new Set((state.reports || []).filter(r => !r.resolved && r.typeId === 'card').map(r => r.variantId));
  return [...CARDS, ...state.cards.own.map(own)].filter(c => !off.has(c.topic) && !hidden.has(c.id) && (!f.subject || c.subject === f.subject) && (!f.topic || c.topic === f.topic) && (!f.kind || (f.kind === 'own' ? c.own : f.kind === 'book' ? c.page : !c.page && !c.own)));
}

// When a card comes back: `stage` is the number of "Got it" answers in a row, each on a day when the card was due. 0 means "Not yet". After the last gap the card is learned.
export const LEARNED = GAPS.length + 1;
export const isDue = (r, now = Date.now()) => !!r && r.stage < LEARNED && r.due <= now;
/** The record of a card after one answer. A card that is not due yet keeps its date after "Got it", so an extra look, or the second look in the same round, never moves it on. */
export function answer(r, got, now = Date.now()) {
  if (!got) return { stage: 0, due: addDays(now, 1), at: now };
  if (r && !isDue(r, now)) return { ...r, at: now };
  const stage = (r ? r.stage : 0) + 1; return { stage, due: stage < LEARNED ? addDays(now, GAPS[stage - 1]) : 0, at: now };
}
export const dueCards = (state, f, now = Date.now()) => cardPool(state, f).filter(c => isDue(state.cards.seen[c.id], now));
export function cardStats(state, f, now = Date.now()) {
  const n = { all: 0, due: 0, fresh: 0, learned: 0, waiting: 0 };
  for (const c of cardPool(state, f)) { const r = state.cards.seen[c.id]; n.all++; n[!r ? 'fresh' : r.stage >= LEARNED ? 'learned' : r.due <= now ? 'due' : 'waiting']++; } return n;
}

/** The cards for a round: due cards, then new ones, then the ones that come back soonest. In each group, and in the finished round, cards to learn come before cards that are in the booklet. */
export function pickCards(state, f = {}, size = SIZES[0], now = Date.now(), rand = Math.random) {
  const list = cardPool(state, f).map(c => { const r = state.cards.seen[c.id], group = !r ? 1 : isDue(r, now) ? 0 : r.stage < LEARNED ? 2 : 3; return { c, group, time: group === 1 ? (c.own ? 0 : 1) : group === 3 ? r.at : r.due, x: rand() }; });
  const book = o => (o.c.page ? 1 : 0); list.sort((a, b) => a.group - b.group || (a.group < 2 ? book(a) - book(b) : 0) || a.time - b.time || a.x - b.x);
  const got = list.slice(0, size); return [...got.filter(o => !book(o)), ...got.filter(book)].map(o => o.c.id);
}
export const newRound = (state, f, size, now, rand) => { const ids = pickCards(state, f, size, now, rand); return ids.length ? { f, size, ids, queue: [...ids], first: {}, flip: false } : null; };
/** Records one answer in the round and in the schedule. "Not yet" puts the card at the end of the round. */
export function answerCard(state, got, now = Date.now()) {
  const r = state.cards.round, id = r.queue.shift(); r.first[id] ??= got; r.flip = false; if (!got) r.queue.push(id);
  state.cards.seen[id] = answer(state.cards.seen[id], got, now); return id;
}
/** Takes cards out of the round that were deleted, reported, changed by an update, or switched off. */
export function tidyRound(state) {
  const r = state.cards.round; if (!r) return null; const on = new Set(cardPool(state).map(c => c.id)), top = r.queue[0];
  r.ids = r.ids.filter(id => on.has(id)); r.queue = r.queue.filter(id => on.has(id)); if (r.queue[0] !== top) r.flip = false; if (!r.ids.length) state.cards.round = null; return state.cards.round;
}

// The owner's own cards ----------
export const makeOwn = ({ subject, topic, front, back }, id, now = Date.now()) => ({ id: id || `own.${now.toString(36)}${Math.random().toString(36).slice(2, 8)}`, subject: SUBJECTS[subject] ? subject : 'maths', topic: TOPICS[topic]?.subject === subject ? topic : '', front: String(front).trim().slice(0, LIMIT), back: String(back).trim().slice(0, LIMIT) });
/** Text of an own card in pieces: normal text, or maths between two $ signs. A $ without a partner, or \$, is normal text. */
export function pieces(text) {
  const out = [], add = (m, s) => { if (!s) return; const last = out[out.length - 1]; if (!m && last && !last.maths) last.text += s; else out.push({ maths: m, text: s }); };
  for (const p of String(text).split(/(\\\$|\$[^$\n]+\$)/)) { if (p === '\\$') add(false, '$'); else if (/^\$[^$]*\$$/.test(p) && p.length > 2 && p.slice(1, -1).trim()) add(true, p.slice(1, -1)); else add(false, p); }
  return out;
}
/** For a backup file: keeps only complete entries. */
export function cleanCards(x) {
  const n = Number.isFinite, str = s => typeof s === 'string', obj = o => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}), ids = new Set();
  return { round: null,
    seen: Object.fromEntries(Object.entries(obj(obj(x).seen)).filter(([k, r]) => /^[a-z]+\.\w{1,40}$/.test(k) && r && Number.isInteger(r.stage) && r.stage >= 0 && r.stage <= LEARNED && n(r.due) && n(r.at)).map(([k, r]) => [k, { stage: r.stage, due: r.due, at: r.at }])),
    own: (Array.isArray(obj(x).own) ? x.own : []).filter(c => c && str(c.id) && /^own\.\w{1,40}$/.test(c.id) && !ids.has(c.id) && str(c.front) && c.front.trim() && str(c.back) && c.back.trim() && ids.add(c.id)).map(c => makeOwn(c, c.id)) };
}
