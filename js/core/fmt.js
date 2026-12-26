// Small helpers for writing clean maths.
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const round = (v, dp = 10) => { const r = Number(v.toFixed(dp)); return Object.is(r, -0) ? 0 : r; };
export const num = v => String(round(v, 6)).replace('-', '-');
export const sf = (v, n = 3) => { if (Math.abs(v) < 1e-12) return '0'; const r = Number(v.toPrecision(n)); return Math.abs(r) >= 1e6 || (r !== 0 && Math.abs(r) < 1e-3) ? String(r) : (Math.abs(r) >= 10 ** (n - 1) ? String(r) : r.toFixed(Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(r)))))); };
export const sfs = v => `${sf(v, 3)}`;
export const frac = (a, b) => { const g = gcd(a, b) * (b < 0 ? -1 : 1); a /= g; b /= g; return b === 1 ? `${a}` : `${a < 0 ? '-' : ''}\\tfrac{${Math.abs(a)}}{${b}}`; };
export const dfrac = (a, b) => frac(a, b).replace('tfrac', 'frac');
export const signed = v => (v < 0 ? `- ${num(-v)}` : `+ ${num(v)}`);
/** a + bi as LaTeX */
export const cplx = (a, b) => {
  if (!a && !b) return '0';
  const im = Math.abs(b) === 1 ? 'i' : `${num(Math.abs(b))}i`;
  if (!b) return num(a);
  if (!a) return (b < 0 ? '-' : '') + im;
  return `${num(a)} ${b < 0 ? '-' : '+'} ${im}`;
};
/** |z - (a+bi)| contents: z - 3 - 4i style */
export const zMinus = (a, b) => {
  let s = 'z';
  if (a) s += a > 0 ? ` - ${num(a)}` : ` + ${num(-a)}`;
  if (b) { const m = Math.abs(b) === 1 ? '' : num(Math.abs(b)); s += b > 0 ? ` - ${m}i` : ` + ${m}i`; }
  return s;
};
/** (x - a)^2 */
export const sq = (v, a) => (a === 0 ? `${v}^2` : `(${v} ${a > 0 ? '-' : '+'} ${num(Math.abs(a))})^2`);
/** ax + by + c with tidy signs */
export function lin(terms) {
  let s = '';
  for (const [c, v] of terms) {
    if (!c) continue;
    const m = Math.abs(c), body = v ? (m === 1 ? v : `${num(m)}${v}`) : num(m);
    s += s ? ` ${c < 0 ? '-' : '+'} ${body}` : `${c < 0 ? '-' : ''}${body}`;
  }
  return s || '0';
}
export const surd = n => { let o = 1, r = n; for (let k = Math.floor(Math.sqrt(n)); k > 1; k--) if (r % (k * k) === 0) { o *= k; r /= k * k; } return r === 1 ? `${o}` : `${o === 1 ? '' : o}\\sqrt{${r}}`; };
