import { svg, line, text, circle, path, el } from '../core/svg.js';
/** Draws an Argand diagram. view = [xmin, xmax, ymin, ymax] */
export function argand({ view, items = [], alt, w = 340 }) {
  const [x0, x1, y0, y1] = view, k = Math.min(w / (x1 - x0), 320 / (y1 - y0)), W = (x1 - x0) * k, H = (y1 - y0) * k, id = 'c' + Math.abs(Math.round((x0 * 7 + x1 * 13 + y0 * 17 + y1 * 19 + items.length * 23) * 1e3)).toString(36) + items.map(i => i.t[0]).join('');
  const X = x => (x - x0) * k, Y = y => (y1 - y) * k; let g = '', fg = '', bg = '';
  const step = (x1 - x0) > 24 ? 5 : (x1 - x0) > 12 ? 2 : 1;
  for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) if (x) g += line(X(x), 0, X(x), H, 'd-grid') + (X(x) > 12 && X(x) < W - 22 ? text(X(x), Math.min(H - 3, Math.max(12, Y(0) + 13)), x, 'd-tick') : '');
  for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) if (y) g += line(0, Y(y), W, Y(y), 'd-grid') + (Y(y) > 16 && Y(y) < H - 8 ? (X(0) < 24 ? text(Math.max(4, X(0) + 5), Y(y) + 4, y, 'd-tick', 'start') : text(Math.min(W - 6, X(0) - 5), Y(y) + 4, y, 'd-tick', 'end')) : '');
  g += line(0, Y(0), W, Y(0), 'd-axis') + line(X(0), 0, X(0), H, 'd-axis') + text(W - 14, Y(0) - 6, 'Re', 'd-text') + text(X(0) + 15, 13, 'Im', 'd-text');
  for (const i of items) {
    if (i.t === 'circle') fg += circle(X(i.c[0]), Y(i.c[1]), i.r * k, i.cls || 'd-locus');
    if (i.t === 'pt') fg += circle(X(i.p[0]), Y(i.p[1]), i.open ? 4.5 : 4, i.open ? 'd-open' : 'd-dot') + (i.label ? (e => text(X(i.p[0]) + (e ? -Math.abs(i.dx ?? 9) : i.dx ?? 9), Y(i.p[1]) + (i.dy ?? -8), i.label, 'd-label', e ? 'end' : 'start'))(i.dx < 0 || X(i.p[0]) + 9 + 8 * String(i.label).length > W) : '');
    if (i.t === 'seg') fg += line(X(i.a[0]), Y(i.a[1]), X(i.b[0]), Y(i.b[1]), i.cls || 'd-dash') + (i.label ? text((X(i.a[0]) + X(i.b[0])) / 2 + 8, (Y(i.a[1]) + Y(i.b[1])) / 2 - 6, i.label, 'd-label') : '');
    if (i.t === 'ray') { const L = 99; fg += line(X(i.a[0]), Y(i.a[1]), X(i.a[0] + L * Math.cos(i.th)), Y(i.a[1] + L * Math.sin(i.th)), i.cls || 'd-locus'); }
    if (i.t === 'line') { const L = 99; fg += line(X(i.a[0] - L * i.d[0]), Y(i.a[1] - L * i.d[1]), X(i.a[0] + L * i.d[0]), Y(i.a[1] + L * i.d[1]), i.cls || 'd-locus'); }
    if (i.t === 'poly') bg += el('polygon', { points: i.pts.map(p => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' '), class: 'd-shade' });
  }
  return svg(Math.round(W), Math.round(H), `<defs><clipPath id="${id}"><rect width="${W.toFixed(0)}" height="${H.toFixed(0)}"/></clipPath></defs><g clip-path="url(#${id})">${bg}${g}${fg}</g>`, alt);
}
/** Shade a region by sampling its boundary: returns a polygon of points in polar form about c. */
export const sector = (c, r, a, b, r0 = 0) => { const p = [], n = 40; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; p.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]); } if (r0) for (let i = n; i >= 0; i--) { const t = a + (b - a) * i / n; p.push([c[0] + r0 * Math.cos(t), c[1] + r0 * Math.sin(t)]); } else p.push(c); return p; };
