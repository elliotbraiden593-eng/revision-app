// Tiny DOM helpers and maths rendering.
import katex from '../../vendor/katex/katex.js';
export function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter(k => k != null && k !== false)); return e;
}
export const tex = (s, display) => katex.renderToString(s, { throwOnError: false, displayMode: !!display });
/** Question text (our own HTML with $maths$) to safe-to-insert HTML. Code blocks and diagrams are left alone. A unit such as m s$^{-1}$ stays on one line. */
export const render = s => s.split(/(<pre[\s\S]*?<\/pre>|<svg[\s\S]*?<\/svg>)/).map((x, i) => (i % 2 ? x : x.replace(/((?:[A-Za-z]+ )?[A-Za-z]+(?=\$\^))?\$([^$]+)\$([.,;:?!)%”]+)?/g, (_, u = '', m, e = '') => (u || (e && m.length < 22) ? `<span class="nb">${u}${tex(m)}${e}</span>` : tex(m) + e)))).join('');
export const T = (s, tag = 'div', cls) => h(tag, { class: cls, html: render(s) });
export const btn = (label, onclick, cls = '', props = {}) => h('button', { type: 'button', class: `btn ${cls}`, onclick, ...props }, label);
export const mins = n => (n < 60 ? `${n} min` : `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ''}`);
export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export function dialog(title, body, actions) {
  const d = h('dialog', { 'aria-label': title }, h('h2', {}, title), body, h('div', { class: 'row end' }, actions.map(([label, fn, cls]) => btn(label, async () => { if (!fn || (await fn()) !== false) d.close(); }, cls))));
  d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); return d;
}
let hide;
export function toast(msg, action, ms = action ? 0 : 4000) {
  const t = document.getElementById('toast'); t.replaceChildren(h('span', {}, msg), action ? btn(action[0], action[1], 'small') : ''); t.hidden = false; clearTimeout(hide); if (ms) hide = setTimeout(() => (t.hidden = true), ms);
}
