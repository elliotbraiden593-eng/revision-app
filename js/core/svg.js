// Diagram helpers. Colours come from CSS so diagrams follow light and dark mode.
const f = v => Number(v.toFixed(1));
export const el = (tag, at, body = '') => `<${tag} ${Object.entries(at).map(([k, v]) => `${k}="${v}"`).join(' ')}>${body}</${tag}>`;
export const line = (x1, y1, x2, y2, cls = 'd-line') => el('line', { x1: f(x1), y1: f(y1), x2: f(x2), y2: f(y2), class: cls });
export const text = (x, y, s, cls = 'd-text', anchor = 'middle') => el('text', { x: f(x), y: f(y), class: cls, 'text-anchor': anchor }, s);
export const poly = (pts, cls) => el('polygon', { points: pts.map(p => p.map(f).join(',')).join(' '), class: cls });
export const circle = (x, y, r, cls = 'd-line') => el('circle', { cx: f(x), cy: f(y), r: f(r), class: cls });
export const path = (d, cls = 'd-line') => el('path', { d, class: cls });
export function arrow(x, y, dx, dy, label, cls = 'd-force') {
  const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, x2 = x + dx, y2 = y + dy, h = 9;
  const head = [[x2, y2], [x2 - h * ux + 4.5 * uy, y2 - h * uy - 4.5 * ux], [x2 - h * ux - 4.5 * uy, y2 - h * uy + 4.5 * ux]];
  const lx = x2 + ux * 15, ly = y2 + uy * 14 + 5;
  return line(x, y, x2 - ux * 6, y2 - uy * 6, cls) + poly(head, `${cls}-head`) + (label ? text(lx + (Math.abs(ux) > 0.6 ? Math.sign(ux) * label.length * 3 : 0), ly, label, 'd-label') : '');
}
/** Moves labels that would run off the edge of a picture back inside it. Widths are estimates for the label font. */
const inside = (w, h, body) => { const [, tx = 0, ty = 0] = body.match(/^<g transform="translate\(([-\d.]+)[ ,]([-\d.]+)\)">/) || [];
  return body.replace(/<text x="([-\d.]+)" y="([-\d.]+)" class="(d-text|d-label|d-inside)" text-anchor="(\w+)">([^<]*)</g, (_, x, y, cls, an, t) => { const L = t.replace(/&\w+;/g, '.').length * 9 + 2, k = { start: 0, middle: .5, end: 1 }[an], lo = 1 + k * L - tx, hi = w - 1 - (1 - k) * L - tx; return `<text x="${lo > hi ? x : f(Math.max(lo, Math.min(hi, +x)))}" y="${f(Math.max(13 - ty, Math.min(h - 4 - ty, +y)))}" class="${cls}" text-anchor="${an}">${t}<`; }); };
export const svg = (w, h, body, alt) => `<svg class="diagram" viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt.replace(/"/g, '&quot;')}" style="max-width:${w * 1.25}px">${inside(w, h, body)}</svg>`;
