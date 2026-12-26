// Binary helpers shared by the generators and their checks.
export const toBin = (n, w) => { let s = ''; for (let i = 0; i < w; i++) { s = (((n % 2) + 2) % 2) + s; n = Math.floor(n / 2); } return s; };
/** Method 1: place values. */
export const uns = b => [...b].reduce((s, c, i) => s + (c === '1' ? 2 ** (b.length - 1 - i) : 0), 0);
export const twos = b => uns(b) - (b[0] === '1' ? 2 ** b.length : 0);
/** Method 2, used only for checking: flip the bits, add one, negate. */
export const twosFlip = b => (b[0] === '0' ? parseInt(b, 2) : -(parseInt([...b].map(c => (c === '1' ? '0' : '1')).join(''), 2) + 1));
export const floatVal = (m, e) => twos(m) / 2 ** (m.length - 1) * 2 ** twos(e);
/** Method 2: slide the binary point one place at a time. */
export function floatSlide(m, e) { let v = twosFlip(m), k = twosFlip(e) - (m.length - 1); while (k > 0) { v *= 2; k--; } while (k < 0) { v /= 2; k++; } return v; }
/** Normalised mantissa and exponent for v, or null if it does not fit exactly. */
export function encode(v, mb, eb) {
  if (!v) return null; let e = 0, m = v;
  while (m >= 1 || m < -1) { m /= 2; e++; }
  while (m > 0 ? m < 0.5 : m >= -0.5) { m *= 2; e--; }
  const M = m * 2 ** (mb - 1); if (!Number.isInteger(M) || e < -(2 ** (eb - 1)) || e >= 2 ** (eb - 1)) return null;
  return { m: toBin(M, mb), e: toBin(e, eb), E: e };
}
export const normalised = m => m[0] !== m[1];
const cell = c => `<i>${c}</i>`;
/** Bits in boxes. point = number of bits before the binary point. */
export const boxes = (b, point, label) => `<span class="bitrow">${label ? `<b>${label}</b>` : ''}<span class="bits" aria-label="${b}">${[...b].map((c, i) => (i === point ? '<u>.</u>' : '') + cell(c)).join('')}</span></span>`;
export const float = (m, e) => `<div class="bitline">${boxes(m, 1, 'Mantissa')}${boxes(e, undefined, 'Exponent')}</div>`;
export const code = s => `<code>${s}</code>`;
export const pt = (b, k) => `${b.slice(0, k)}.${b.slice(k)}`;
export const group = b => b.replace(/(.{4})(?=.)/g, '$1 ');
