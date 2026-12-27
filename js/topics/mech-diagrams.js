import { svg, line, text, poly, circle, path, arrow } from '../core/svg.js';
const hatch = (x1, y1, x2, y2, n = 14) => { let s = ''; const dx = (x2 - x1) / n, dy = (y2 - y1) / n; for (let i = 0; i < n; i++) s += line(x1 + dx * (i + .7), y1 + dy * (i + .7), x1 + dx * (i + .7) - 7, y1 + dy * (i + .7) + 8, 'd-faint'); return s; };
/** Block on level ground. forces: [{dx,dy,label}] measured with y up. */
export function flat({ forces = [], angle, alt }) {
  const gx = 40, gy = 150, bx = 170, by = 122; let b = hatch(gx, gy, 320, gy) + line(gx, gy, 320, gy) + poly([[bx - 32, by - 26], [bx + 32, by - 26], [bx + 32, gy], [bx - 32, gy]], 'd-block');
  for (const q of forces) { const L = Math.hypot(q.dx, q.dy), ux = q.dx / L, uy = -q.dy / L; const sx = bx + (Math.abs(ux) > .3 ? Math.sign(ux) * 32 : 0), sy = q.low ? gy - 7 : by + (Math.abs(ux) > .3 ? 0 : uy * 27); // low: along the ground, for friction
    if (q.into) b += arrow(sx - ux * 74 - (Math.sign(ux) * 64), sy - uy * 74, ux * 68, uy * 68, '') + text(sx - ux * 88 - Math.sign(ux) * 64, sy - uy * 92, q.label, 'd-label');
    else b += arrow(sx, sy, ux * 62, uy * 62, q.label); }
  if (angle) b += (angle.into ? line(bx - 100, by, bx - 32, by, 'd-dash') + text(bx - 76, by - 5, angle.label, 'd-text') : line(bx + 32, by, bx + 104, by, 'd-dash') + text(bx + 78, by - 6, angle.label, 'd-text'));
  const low = forces.every(q => Math.abs(q.dy) < .01);
  return svg(360, low ? 100 : 238, low ? `<g transform="translate(0 -72)">${b}</g>` : b, alt);
}
/** Block on a slope rising to the right, drawn at a fixed 27 degrees (not to scale). */
export function slope({ forces = [], label, pulley, second, alt, motion }) {
  const th = 27 * Math.PI / 180, c = Math.cos(th), s = Math.sin(th), x0 = 40, y0 = 205, L = 270, x1 = x0 + L * c, y1 = y0 - L * s, k = pulley ? 125 : 140;
  const P = (along, up) => [x0 + along * c - up * s, y0 - along * s - up * c];
  let b = line(x0, y0, x1, y0) + line(x0, y0, x1, y1) + (second ? '' : line(x1, y0, x1, y1)) + path(`M ${x0 + 46} ${y0} A 46 46 0 0 0 ${x0 + 46 * c} ${y0 - 46 * s}`, 'd-faint') + text(x0 + 66, y0 - 9, label);
  b += poly([P(k - 28, 0), P(k + 28, 0), P(k + 28, 36), P(k - 28, 36)], 'd-block');
  const C = P(k, 18), dir = { up: [c, -s], down: [-c, s], normal: [-s, -c], weight: [0, 1], right: [1, 0] };
  for (const q of forces) { const [ux, uy] = dir[q.dir], off = q.dir === 'normal' || q.dir === 'weight' ? 18 : 28; const st = q.dir === 'right' ? [C[0] - 98, C[1]] : [C[0] + ux * off, C[1] + uy * off]; b += q.dir === 'right' ? arrow(st[0], st[1], 62, 0, '') + text(st[0] - 12, st[1] + 5, q.label, 'd-label') : arrow(st[0], st[1], ux * 56, uy * 56, q.label); }
  if (motion) { const [a0, a1] = [P(k - 20, 58), P(k + 34, 58)]; b += arrow(a0[0], a0[1], a1[0] - a0[0], a1[1] - a0[1], motion, 'd-motion'); }
  if (pulley) {
    const [px, py] = [x1 + 7, y1 - 13], st = P(k + 28, 18);
    b += circle(px, py, 11, 'd-block') + line(st[0], st[1], px - 5, py - 10, 'd-string') + text(C[0] - 2, C[1] + 5, pulley.A, 'd-inside');
    if (second) { const xr = x1 + 165; b += line(x1, y1, xr, y0) + line(x1, y0, xr, y0); const t2 = Math.atan2(y0 - y1, xr - x1), cc = Math.cos(t2), ss = Math.sin(t2), Q = (a, u) => [x1 + a * cc + u * ss, y1 + a * ss - u * cc]; b += poly([Q(64, 0), Q(112, 0), Q(112, 34), Q(64, 34)], 'd-block') + line(...Q(64, 17), px + 8, py - 8, 'd-string') + text(...Q(88, 12), pulley.B, 'd-inside') + text(xr - 46, y0 - 8, second); }
    else b += line(px + 11, py, px + 11, py + 72, 'd-string') + poly([[px - 9, py + 72], [px + 31, py + 72], [px + 31, py + 108], [px - 9, py + 108]], 'd-block') + text(px + 11, py + 95, pulley.B, 'd-inside');
  }
  // Without force arrows there is empty space at the top, so move everything up.
  const up = forces.length || motion ? 0 : 45;
  return svg(second ? 500 : 370, 235 - up, up ? `<g transform="translate(0 -${up})">${b}</g>` : b, alt);
}
export function table({ A, B, forces, alt }) {
  let b = line(30, 95, 255, 95) + line(255, 95, 255, 205) + hatch(30, 95, 250, 95, 11) + poly([[95, 58], [155, 58], [155, 95], [95, 95]], 'd-block') + text(125, 82, A, 'd-inside') + circle(262, 86, 11, 'd-block') + line(155, 75, 262, 75, 'd-string') + line(273, 86, 273, 140, 'd-string') + poly([[253, 140], [293, 140], [293, 176], [253, 176]], 'd-block') + text(273, 163, B, 'd-inside');
  if (forces) b += arrow(155, 75, 44, 0, '') + text(180, 66, 'T', 'd-label') + arrow(95, 90, -48, 0, 'F') + arrow(125, 58, 0, -34, '') + text(140, 32, 'R', 'd-label') + arrow(273, 140, 0, -34, '') + text(287, 116, 'T', 'd-label') + arrow(273, 176, 0, 32, '') + text(308, 206, 'weight', 'd-text');
  return svg(360, 220, b, alt);
}
