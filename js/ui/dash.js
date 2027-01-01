// The charts and numbers at the top of the Progress page. The numbers come from js/core/stats.js.
import { h, btn, mins, plural, dialog } from './dom.js';
import { state } from './store.js';
import { SUBJECTS, TOPICS, UNITS } from '../core/registry.js';
import * as S from '../core/stats.js';

const pct = x => (x === null ? '–' : `${Math.round(x * 100)}%`), day = (t, o = { day: 'numeric', month: 'short' }) => new Date(t).toLocaleDateString('en-GB', o);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const time = sec => mins(Math.round(sec / 60));
const label = (s, unit) => (unit === 'month' ? day(s.start, { month: 'short', year: '2-digit' }) : unit === 'day' ? day(s.start, { weekday: 'short', day: 'numeric' }) : day(s.start));
const span = (s, unit) => (unit === 'day' ? day(s.start, { weekday: 'long', day: 'numeric', month: 'long' }) : unit === 'week' ? `${day(s.start)} to ${day(Math.min(s.end - 1, Date.now()))}` : day(s.start, { month: 'long', year: 'numeric' }));

// Chart parts ----------
/** A chart that is drawn again when its width changes. draw(width) returns { svg, tips }: one tip for each hit area. */
function plot(draw, name) {
  const box = h('div', { class: 'plotbox' }), tip = h('div', { class: 'tip', role: 'status', hidden: true }), el = h('div', { class: 'plot' }, box, tip); let was = 0;
  const show = (r, text) => { tip.replaceChildren(...text.map((x, i) => h(i ? 'div' : 'b', {}, x))); tip.hidden = false; const a = r.getBoundingClientRect(), b = el.getBoundingClientRect(); tip.style.top = '0px'; tip.style.left = `${Math.max(0, Math.min(a.left - b.left + a.width / 2 - tip.offsetWidth / 2, b.width - tip.offsetWidth))}px`; };
  const paint = w => { const { svg, tips } = draw(w); box.innerHTML = svg.replace('<svg ', `<svg role="img" aria-label="${esc(name)}" `); tip.hidden = true; box.querySelectorAll('.hit').forEach((r, i) => { r.addEventListener('pointerenter', () => show(r, tips[i])); r.addEventListener('click', () => show(r, tips[i])); }); };
  el.addEventListener('pointerleave', () => (tip.hidden = true));
  new ResizeObserver(e => { const w = Math.floor(e[0].contentRect.width); if (w > 0 && w !== was) { was = w; paint(w); } }).observe(el); return el;
}
const legend = items => h('ul', { class: 'legend' }, items.map(([cls, name]) => h('li', {}, h('i', { class: cls }), name)));
const tables = new Set();
/** A card with a chart, or the same numbers as a table. */
function chartCard(title, note, key, chart, head, rows, extra = null) {
  const el = h('section', { class: 'card chart' }), draw = focus => { const t = tables.has(key), b = btn(t ? 'Show chart' : 'Show table', () => { tables[t ? 'delete' : 'add'](key); draw(true); }, 'small', { 'aria-label': `${t ? 'Show chart' : 'Show table'}: ${title}` });
    el.replaceChildren(h('div', { class: 'row between' }, h('h2', {}, title), b), ...[note ? h('p', { class: 'muted' }, note) : null, extra, t ? h('div', { class: 'scroll' }, h('table', { class: 'data' }, h('thead', {}, h('tr', {}, head.map(x => h('th', {}, x)))), h('tbody', {}, rows().map(r => h('tr', {}, r.map((x, i) => h('td', { class: i ? 'num' : '' }, x))))))) : chart()].filter(Boolean)); if (focus) b.focus(); };
  draw(); return el;
}
const L = 44, R = 10, TOP = 12, BASE = 26, H = 210;
const xLabels = (steps, unit, w, x) => { const every = Math.max(1, Math.ceil(steps.length / Math.max(2, Math.floor((w - L - R) / 62)))); return steps.map((s, i) => ((steps.length - 1 - i) % every ? '' : `<text class="ax" x="${x(i)}" y="${H - 7}" text-anchor="middle">${esc(label(s, unit))}</text>`)).join(''); };
const grid = (w, y, ticks, name) => ticks.map(t => `<line class="gl" x1="${L}" x2="${w - R}" y1="${y(t)}" y2="${y(t)}"/><text class="ax" x="${L - 7}" y="${y(t) + 4}" text-anchor="end">${name(t)}</text>`).join('');
/** Lines of percentages. A step without results leaves a gap. */
function lineChart(steps, unit, series, tipsOf) {
  return w => {
    const bw = (w - L - R) / steps.length, x = i => +(L + bw * (i + 0.5)).toFixed(1), y = v => +(TOP + (H - TOP - BASE) * (1 - v)).toFixed(1); let s = grid(w, y, [0, 0.25, 0.5, 0.75, 1], t => `${t * 100}%`) + xLabels(steps, unit, w, x);
    for (const k of series) { const pts = steps.map((q, i) => (k.get(q) === null ? null : [x(i), y(k.get(q))])); let d = ''; pts.forEach((p, i) => { if (p) d += `${i && pts[i - 1] ? 'L' : 'M'}${p[0]} ${p[1]}`; }); s += `<path class="ln s-${k.key}" d="${d}"/>${pts.filter(Boolean).map(p => `<circle class="pt s-${k.key}" cx="${p[0]}" cy="${p[1]}" r="4.5"/>`).join('')}`; }
    return { svg: `<svg width="${w}" height="${H}">${s}${steps.map((_, i) => `<rect class="hit" x="${L + bw * i}" y="0" width="${bw}" height="${H}"/>`).join('')}</svg>`, tips: steps.map(tipsOf) };
  };
}
const nice = m => { const p = 10 ** Math.floor(Math.log10(Math.max(1, m))), k = [1, 2, 4, 5, 10].find(k => k * p >= m) * p; return Math.max(4, k); };
/** Bars in which the subjects are stacked, always in the same order. */
function barChart(steps, unit, keys, get, tipsOf) {
  const max = nice(Math.max(...steps.map(s => keys.reduce((n, k) => n + get(s.by[k]), 0))));
  return w => {
    const bw = (w - L - R) / steps.length, x = i => +(L + bw * (i + 0.5)).toFixed(1), y = v => TOP + (H - TOP - BASE) * (1 - v / max), b = Math.min(26, bw * 0.65); let s = grid(w, y, [0, max / 2, max], t => +t.toFixed(1)) + xLabels(steps, unit, w, x);
    steps.forEach((q, i) => { let at = 0; const on = keys.filter(k => get(q.by[k]) > 0); on.forEach((k, j) => { const v = get(q.by[k]), y1 = y(at) - (j ? 2 : 0), y2 = Math.min(y(at + v), y1 - 1.5), r = j === on.length - 1 ? Math.min(4, b / 2, y1 - y2) : 0, x0 = x(i) - b / 2; at += v; s += `<path class="br s-${k}" d="M${x0} ${y1}V${y2 + r}q0 ${-r} ${r} ${-r}h${b - 2 * r}q${r} 0 ${r} ${r}V${y1}z"/>`; }); });
    return { svg: `<svg width="${w}" height="${H}">${s}${steps.map((_, i) => `<rect class="hit" x="${L + bw * i}" y="0" width="${bw}" height="${H}"/>`).join('')}</svg>`, tips: steps.map(tipsOf) };
  };
}
/** The scores of mocks, one bar for each, in the order they were done. */
export function mockChart(list) {
  if (list.length < 2) return null; const keyOf = m => S.paperOf(m)?.subject || 'all', on = Object.keys(SUBJECTS).filter(k => list.some(m => keyOf(m) === k)), open = list.some(m => m.practice);
  return h('div', { class: 'mockchart' }, legend([...on.map(k => [`s-${k}`, SUBJECTS[k].name]), ...(open ? [['open', 'Practice mode']] : [])]), plot(w => {
    const bw = (w - L - R) / list.length, x = i => +(L + bw * (i + 0.5)).toFixed(1), y = v => TOP + 8 + (H - TOP - 8 - BASE) * (1 - v), b = Math.min(30, bw * 0.6), every = Math.ceil(list.length / Math.max(2, Math.floor((w - L - R) / 56)));
    const s = grid(w, y, [0, 0.5, 1], t => `${t * 100}%`) + list.map((m, i) => { const v = m.got / m.max, y2 = Math.min(y(v), y(0) - 1.5), r = Math.min(4, y(0) - y2); return `<path class="br s-${keyOf(m)} ${m.practice ? 'open' : ''}" d="M${x(i) - b / 2} ${y(0)}V${y2 + r}q0 ${-r} ${r} ${-r}h${b - 2 * r}q${r} 0 ${r} ${r}V${y(0)}z"/>${bw > 34 ? `<text class="vl" x="${x(i)}" y="${y2 - 5}" text-anchor="middle">${m.top && bw > 56 ? 'A* ' : ''}${Math.round(v * 100)}%</text>` : ''}${(list.length - 1 - i) % every ? '' : `<text class="ax" x="${x(i)}" y="${H - 7}" text-anchor="middle">${esc(day(m.at))}</text>`}`; }).join('');
    return { svg: `<svg width="${w}" height="${H}">${s}${list.map((_, i) => `<rect class="hit" x="${L + bw * i}" y="0" width="${bw}" height="${H}"/>`).join('')}</svg>`, tips: list.map(m => [m.title, day(m.at, { day: 'numeric', month: 'long', year: 'numeric' }), `${m.got} of ${m.max} marks (${pct(m.got / m.max)})`, `${m.practice ? 'Practice mode' : 'Exam mode'}${m.top ? ', A* questions' : ''}`]) };
  }, `Scores of ${plural(list.length, 'mock')}, oldest first`));
}

// Sections ----------
const tile = (n, l) => h('div', {}, h('b', {}, n), h('span', {}, l));
function tiles(list, all, subject) {
  const t = S.totals(list), k = S.streak(all);
  return h('section', { class: 'facts tiles', 'aria-label': 'Overall' }, tile(String(t.n), t.n === 1 ? 'question answered' : 'questions answered'), tile(String(t.right), 'with full marks'), tile(String(t.wrong), 'with marks lost'), tile(pct(t.share), 'of marks won'), tile(time(t.sec), 'spent on questions'), tile(plural(k.now, 'day'), `in a row${subject ? `, ${SUBJECTS[subject].name}` : ''}. Best: ${k.best}`));
}
let what = 'n'; // the bars show questions (n) or minutes (sec)
function activity(o, keys) {
  const { unit, steps } = o, get = t => (what === 'n' ? t.n : t.sec / 60), text = t => (what === 'n' ? plural(t.n, 'question') : time(t.sec)), el = h('div', { class: 'swap-in' }), name = { day: 'day', week: 'week', month: 'month' }[unit];
  const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Show' }, [['n', 'Questions'], ['sec', 'Minutes']].map(([k, l]) => btn(l, () => { what = k; draw(); el.querySelector(`[data-w=${k}]`).focus(); }, 'small', { 'data-w': k }))), draw = () => { for (const b of seg.children) b.setAttribute('aria-pressed', String(b.dataset.w === what)); el.replaceChildren(card()); };
  const card = () => chartCard('Revision activity', `${what === 'n' ? 'Questions answered' : 'Minutes spent on questions'} each ${name}.`, 'activity', () => h('div', {}, keys.length > 1 ? legend(keys.map(k => [`s-${k}`, SUBJECTS[k].name])) : null, plot(barChart(steps, unit, keys, get, s => [span(s, unit), ...keys.map(k => `${SUBJECTS[k].name}: ${text(s.by[k])}`)]), `Revision activity for each ${name}`)), [name[0].toUpperCase() + name.slice(1), ...keys.map(k => SUBJECTS[k].name)], () => steps.map(s => [span(s, unit), ...keys.map(k => text(s.by[k]))]), seg);
  draw(); return el;
}
const accuracy = ({ unit, steps }, keys) => chartCard('Accuracy over time', 'Share of marks won. A gap means that no questions were answered.', 'accuracy', () => h('div', {}, keys.length > 1 ? legend(keys.map(k => [`s-${k}`, SUBJECTS[k].name])) : null, plot(lineChart(steps, unit, keys.map(key => ({ key, get: s => s.by[key].share })), s => [span(s, unit), ...keys.map(k => `${SUBJECTS[k].name}: ${s.by[k].n ? `${pct(s.by[k].share)} of ${plural(s.by[k].marks, 'mark')}` : 'no questions'}`)]), 'Accuracy over time')), [{ day: 'Day', week: 'Week', month: 'Month' }[unit], ...keys.map(k => SUBJECTS[k].name)], () => steps.map(s => [span(s, unit), ...keys.map(k => pct(s.by[k].share))]));
const compare = list => h('section', { class: 'card' }, h('h2', {}, 'Compare subjects'), h('ul', { class: 'plain compare' }, Object.entries(SUBJECTS).map(([k, s]) => { const t = S.totals(list.filter(a => S.subjectOf(a) === k)); return h('li', {}, h('b', {}, s.name), t.n ? h('span', { class: 'track' }, h('i', { class: `s-${k}`, style: `width:${Math.round(t.share * 100)}%` }), h('span', { class: 'val' }, pct(t.share))) : h('span', { class: 'muted' }, 'No questions in this time'), t.n ? h('span', { class: 'muted' }, `${plural(t.n, 'question')}, ${time(t.sec)}`) : null); })));
/** How many topics are in each group, as one bar with the numbers under it. */
const groupBar = (M, subject) => { const g = S.groupCounts(M, subject), all = g.reduce((n, x) => n + x.n, 0); return h('div', { class: 'groups' }, h('div', { class: 'gbar', 'aria-hidden': 'true' }, g.filter(x => x.n).map(x => h('i', { class: `g-${x.key}`, style: `flex-grow:${x.n / all * 100}` }))), h('ul', { class: 'legend' }, g.map(x => h('li', {}, h('i', { class: `g-${x.key}` }), `${x.name} ${x.n}`)))); };
function topicBox(m) {
  const t = TOPICS[m.topic], next = m.group === 'mastered' || !m.tries ? '' : m.missing.length ? `For “Mastered” you still need: ${m.missing.join(', ')}, and a mastery of 85% or more.` : `For “Mastered” you need 85% or more.`;
  dialog(t.name, h('div', {}, h('p', {}, h('b', {}, m.tries ? `${m.value}%, ${S.groupName(m.group)}` : 'Not started')), h('p', { class: 'muted' }, `${t.ref}. ${m.tries ? `${plural(m.tries, 'question')} so far, last on ${day(m.last, { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'No questions answered yet.'}`), next ? h('p', {}, next) : null, state.notTaught.includes(m.topic) ? h('p', {}, 'This topic is switched off in Topics.') : null), [['Close'], ...(state.notTaught.includes(m.topic) ? [] : [['Practise this topic', () => { location.hash = `#/practice?topic=${encodeURIComponent(m.topic)}`; }, 'primary']])]);
}
/** One square for each topic of a subject. */
const heatmap = (M, subject) => UNITS.filter(u => u.s === subject).map(u => { const ms = u.t.map(([r]) => M[`${u.p}:${r}`]).filter(Boolean); return ms.length ? h('div', { class: 'heat' }, h('h3', {}, u.unit), h('div', { class: 'cells' }, ms.map(m => h('button', { type: 'button', class: `cell g-${m.group}`, title: `${TOPICS[m.topic].name}: ${m.tries ? `${m.value}%` : 'not started'}`, 'aria-label': `${TOPICS[m.topic].ref} ${TOPICS[m.topic].name}: ${m.tries ? `${m.value}%, ` : ''}${S.groupName(m.group)}`, onclick: () => topicBox(m) }, TOPICS[m.topic].ref.split(' ').at(-1))))) : null; }).filter(Boolean);
const masteryCard = (M, subject) => h('section', { class: 'card wide' }, h('h2', {}, 'Topic mastery'), h('p', { class: 'muted' }, 'Mastery uses your marks, how many questions you did, how hard they were, how even your results are, and how long ago it was. A few easy questions are never enough for “Mastered”. It uses all your results, not only the time chosen above.'),
  subject ? [groupBar(M, subject), heatmap(M, subject)] : Object.entries(SUBJECTS).map(([k, s]) => h('div', { class: 'heat' }, h('h3', {}, s.name), groupBar(M, k))), subject ? null : h('p', { class: 'muted' }, 'Choose a subject above to see every topic.'));
function strongest(M, subject) {
  const { best } = S.bestAndWeakest(M, subject); if (!best.length) return null;
  return h('section', { class: 'card' }, h('h2', {}, 'Strongest topics'), h('ul', { class: 'plain' }, best.map(m => h('li', {}, h('a', { href: `#/practice?topic=${encodeURIComponent(m.topic)}` }, TOPICS[m.topic].name), h('span', { class: 'muted' }, ` ${subject ? '' : `${SUBJECTS[TOPICS[m.topic].subject].name}, `}${m.value}%, ${S.groupName(m.group)}`)))));
}
function ready(M, subject) {
  const meter = (name, v, text) => h('li', {}, h('span', {}, name), h('progress', { max: 100, value: Math.round((v ?? 0) * 100), 'aria-label': name }), h('span', { class: 'muted' }, text));
  return h('section', { class: 'card' }, h('h2', {}, 'Exam readiness'), h('p', { class: 'muted' }, 'A rough guide from your own results in this app. It is not a grade and not a prediction of one.'), (subject ? [subject] : Object.keys(SUBJECTS)).map(k => { const r = S.readiness(state, k, M);
    return h('div', { class: 'ready' }, h('div', { class: 'row between' }, h('h3', {}, SUBJECTS[k].name), r.value === null ? null : h('b', { class: 'score' }, `${r.value} out of 100`)), r.value === null ? h('p', {}, `Answer ${plural(r.missing, 'more question')} to get a score.`) : h('ul', { class: 'plain meters' }, meter('Topic mastery', r.know, `${pct(r.know)} on average`), meter('Topics practised', r.cover, `${r.started} of ${r.all}`), meter('Mocks and real papers', r.mock, r.mock === null ? 'None in Exam mode yet' : `${pct(r.mock)} in the last ${r.mocks === 1 ? 'one' : r.mocks}`))); }),
    h('p', { class: 'muted' }, 'Topic mastery counts for 60%, topics practised for 15%, and your last three mocks in Exam mode or real papers in exam time for 25%. A* mocks do not count here, because they are harder than a real paper. All topics of the course are included, also the ones that are switched off.'));
}
/** Everything above the lists of topics. subject: '' for all. days: 0 for all time. */
export function dashboard(subject, days) {
  const all = subject ? state.attempts.filter(a => S.subjectOf(a) === subject) : state.attempts, list = S.within(all, days), M = S.mastery(state), keys = subject ? [subject] : Object.keys(SUBJECTS), o = S.overTime(all, days);
  return h('div', { class: 'dash' }, h('div', { class: 'wide' }, tiles(list, all, subject)), list.length ? [accuracy(o, keys), activity(o, keys)] : h('p', { class: 'wide' }, 'No questions in this time. Choose a longer time to see your earlier results.'), subject ? null : compare(list), ready(M, subject), subject ? strongest(M, subject) : null, masteryCard(M, subject), subject ? null : strongest(M, subject));
}
