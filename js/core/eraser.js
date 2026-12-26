// The maths of the eraser: it cuts away only the part of a stroke that it touches. Nothing here needs the browser.
/** Eraser sizes: name and radius in CSS pixels. */
export const SIZES = { s: ['Small', 7], m: ['Medium', 15], l: ['Large', 30] };
/** Width of the line that ends at a point with this pressure. */
export const lineWidth = pressure => 1.1 + 2.2 * (pressure ?? .5);
const boxes = new WeakMap();
/** The box around a stroke, with its number of points so that a stroke that is still growing is measured again. */
export function boxOf(s) {
  const old = boxes.get(s); if (old && old.n === s.length) return old;
  const b = { n: s.length, x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const [x, y] of s) { if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y; }
  boxes.set(s, b); return b;
}
/** The part of the line a-b that is closer than R to the path p-q of the eraser, as [from, to] between 0 and 1, or null. The eraser covers a rounded shape without dents, so there is never more than one such part. */
export function covered(a, b, p, q, R) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dd = dx * dx + dy * dy; let from = Infinity, to = -Infinity;
  const add = (s, e) => { if (s > e || e < 0 || s > 1) return; from = Math.min(from, s); to = Math.max(to, e); };
  for (const c of [p, q]) { // the round ends
    const ex = a[0] - c[0], ey = a[1] - c[1], k = ex * ex + ey * ey - R * R;
    if (!dd) { if (k < 0) add(0, 1); continue; }
    const m = (ex * dx + ey * dy) / dd, D = m * m - k / dd; if (D > 0) { const r = Math.sqrt(D); add(-m - r, -m + r); }
  }
  const ux = q[0] - p[0], uy = q[1] - p[1], L = Math.hypot(ux, uy);
  if (L) { // the straight part between them
    const along = v => (v[0] * ux + v[1] * uy) / L, side = v => (v[0] * uy - v[1] * ux) / L, e = [a[0] - p[0], a[1] - p[1]], d = [dx, dy]; let s = 0, t = 1;
    for (const [v, w, lo, hi] of [[along(e), along(d), 0, L], [side(e), side(d), -R, R]]) {
      if (Math.abs(w) < 1e-12) { if (v <= lo || v >= hi) t = -1; continue; }
      const m = (lo - v) / w, n = (hi - v) / w; s = Math.max(s, Math.min(m, n)); t = Math.min(t, Math.max(m, n));
    }
    if (s < t) add(s, t);
  }
  from = Math.max(0, from); to = Math.min(1, to); return from < to || (from === to && !dd) ? [from, to] : null;
}
const tenth = v => Math.round(v * 10) / 10, long = s => { let n = 0; for (let i = 1; i < s.length; i++) n += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); return n; };
/** What is left of a stroke after the eraser went from p to q: null if it was not touched, or else a list of 0, 1 or more strokes. The stroke itself is never changed, so Undo can put it back. */
export function cut(s, p, q, R) {
  if (s.length === 1) return covered(s[0], s[0], p, q, R + lineWidth(s[0][2]) / 2) ? [] : null;
  const out = []; let piece = [s[0]], hit = false;
  const close = () => { if (piece.length > 1 && long(piece) >= 1) out.push(piece); piece = []; };
  for (let i = 1; i < s.length; i++) {
    const a = s[i - 1], b = s[i], c = covered(a, b, p, q, R + lineWidth(b[2]) / 2); if (!c) { piece.push(b); continue; }
    const at = t => [tenth(a[0] + (b[0] - a[0]) * t), tenth(a[1] + (b[1] - a[1]) * t), b[2]]; hit = true;
    if (c[0] > 0) piece.push(at(c[0])); close();
    if (c[1] < 1) piece = [at(c[1]), b]; // the end of this line is outside again
    else if (i < s.length - 1) piece = [b];
  }
  if (!hit) return null; close(); return out;
}
/** Rubs from p to q over a page. Returns the new list, or null if nothing was touched. */
export function rub(strokes, p, q, R) {
  const m = R + 4, x0 = Math.min(p[0], q[0]) - m, x1 = Math.max(p[0], q[0]) + m, y0 = Math.min(p[1], q[1]) - m, y1 = Math.max(p[1], q[1]) + m; let out = null;
  strokes.forEach((s, i) => { const b = boxOf(s), left = b.x1 < x0 || b.x0 > x1 || b.y1 < y0 || b.y0 > y1 ? null : cut(s, p, q, R); if (left) (out ||= strokes.slice(0, i)).push(...left); else out?.push(s); });
  return out;
}
