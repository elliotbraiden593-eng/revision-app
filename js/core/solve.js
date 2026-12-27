// Steps that many worked solutions share: two equations with two letters, scalar products, and a normal to two vectors.
// Each function gives a list of ['step', 'why']. See js/core/working.js for how a solution uses them.
import { fq, num4, sg, gcd, vec, br } from './kit.js';

/** 3a - 2b + c from the numbers and the names. */
export const lin = (c, n) => { const s = c.map((k, i) => (k ? `${k < 0 ? '- ' : '+ '}${Math.abs(k) === 1 ? '' : num4(Math.abs(k))}${n[i]}` : '')).filter(Boolean).join(' '); return s ? s.replace(/^\+ /, '').replace(/^- /, '-') : '0'; };
/** A value as a whole number or a fraction, in brackets if it is negative. */
export const fb = v => { const s = fq(v); return s[0] !== '-' ? s : s.includes('frac') ? `\\left(${s}\\right)` : `(${s})`; };
/** A scalar product with the numbers written out. */
export const dotw = (u, v) => u.map((x, i) => `${i ? fb(x) : fq(x)} \\times ${fb(v[i])}`).join(' + ');
/** The length of a vector: \sqrt{2^2 + (-1)^2 + 3^2}. */
export const lenw = v => `\\sqrt{${v.map(x => `${fb(x)}^2`).join(' + ')}}`;
/** a + 3\lambda, the row of a line. */
export const row1 = (a, d, s = '\\lambda') => (!d ? num4(a) : a ? `${num4(a)} ${sg(d, s)}` : lin([d], [s]));

const times = (k, v) => (k === 1 ? fq(v) : k === -1 && v ? `-${fb(v)}` : `${num4(k)} \\times ${fb(v)}`);
/** kX = rhs, so X = v. */
export const only = (k, name, rhs, v) => `$${lin([k], [name])} = ${fq(rhs)}$${k === 1 ? '' : `, so $${name} = ${fq(v)}$`}`;
/** Solves p0 X + p1 Y = p2 and q0 X + q1 Y = q2. n: the names, v: the values, l: how the equations are called. */
export function sim2(p, q, n, v, l = ['(1)', '(2)']) {
  const into = (o, lo, k) => { const j = 1 - k; return o[k] ? [`Put this into ${lo}: $${times(o[k], v[k])} ${sg(o[j], n[j])} = ${fq(o[2])}$, so ${o[j] === 1 ? `$${n[j]} = ${fq(o[2])} - ${fb(o[k] * v[k])} = ${fq(v[j])}$` : `$${lin([o[j]], [n[j]])} = ${fq(o[2])} - ${fb(o[k] * v[k])} = ${fq(o[2] - o[k] * v[k])}$ and $${n[j]} = ${fq(v[j])}$`}`] : [`Equation ${lo}: ${only(o[j], n[j], o[2], v[j])}`]; };
  const d = [p, q].findIndex(e => !e[0] || !e[1]);
  if (d >= 0) { const e = [p, q][d], k = e[0] ? 0 : 1; return [[`Equation ${l[d]}: ${only(e[k], n[k], e[2], v[k])}`, 'This equation has only one letter.'], into([p, q][1 - d], l[1 - d], k)]; }
  const mult = k => { const g = gcd(p[k], q[k]); return [Math.abs(q[k]) / g, Math.abs(p[k]) / g]; }, k = mult(0)[0] * mult(0)[1] < mult(1)[0] * mult(1)[1] ? 0 : 1, [a, b] = mult(k), minus = p[k] * q[k] > 0, r = p.map((x, i) => a * x + (minus ? -1 : 1) * b * q[i]), j = 1 - k, nm = (m, s) => (m === 1 ? s : `${m} × ${s}`);
  return [[`${nm(a, l[0])} ${minus ? '−' : '+'} ${nm(b, l[1])}: ${only(r[j], n[j], r[2], v[j])}`, `This removes $${n[k]}$.`], into(p, l[0], j)];
}

/** A normal m to the vectors u and v, from two scalar products. Three steps. */
export function normal2(u, v, m, n = ['a', 'b', 'c']) {
  const others = e => [0, 1, 2].filter(i => i !== e), fits = e => others(e).some(i => m[i]) && (u[e] || v[e]);
  const first = [`$${lin(u, n)} = 0$ (1) and $${lin(v, n)} = 0$ (2)`, `Let the normal have the components $${n[0]}$, $${n[1]}$ and $${n[2]}$. It is perpendicular to both vectors, so both scalar products are $0$.`];
  const E = [0, 1, 2].filter(fits), one = E.filter(e => !u[e] || !v[e]), cost = e => Math.abs(u[e] * v[e]) / gcd(u[e], v[e]) ** 2, e = one.length ? one[one.length - 1] : E.sort((x, y) => cost(x) - cost(y))[0], [i, j] = others(e), take = `take $${n[i]} = ${m[i]}$ and $${n[j]} = ${m[j]}$`; let mid, w, lw;
  if (one.length) { const k = u[e] ? 1 : 0; w = k ? u : v; lw = k ? '(1)' : '(2)'; const z = k ? v : u; mid = [`Equation ${k ? '(2)' : '(1)'} has no $${n[e]}$: $${lin(z, n)} = 0$. So ${take}.`, 'Only the direction of a normal matters, so you can choose simple whole numbers that fit.']; } else {
    const g = gcd(u[e], v[e]), a = Math.abs(v[e]) / g, b = Math.abs(u[e]) / g, minus = u[e] * v[e] > 0, r = u.map((x, t) => a * x + (minus ? -1 : 1) * b * v[t]), nm = (k, s) => (k === 1 ? s : `${k} × ${s}`); w = u; lw = '(1)';
    mid = [`${nm(a, '(1)')} ${minus ? '−' : '+'} ${nm(b, '(2)')}: $${lin(r.map((x, t) => (t === e ? 0 : x)), n)} = 0$. So ${take}.`, `This removes $${n[e]}$. Only the direction of a normal matters, so you can choose simple whole numbers that fit.`];
  }
  const known = [i, j].filter(t => w[t]).map(t => `${num4(w[t])} \\times ${fb(m[t])}`).join(' + ').replace(/\+ -(\S+)/g, '- $1');
  return [first, mid, [`${known ? `Put them into ${lw}: $${known} ${sg(w[e], n[e])} = 0$` : `Equation ${lw}: $${lin([w[e]], [n[e]])} = 0$`}, so $${n[e]} = ${m[e]}$. A normal is $${vec(m)}$.`]];
}
/** The exact value of a sine or cosine of a special angle, in brackets if it is negative. */
export const exact = v => { const t = [[0, '0'], [.5, '\\frac12'], [Math.SQRT1_2, '\\frac{\\sqrt2}{2}'], [Math.sqrt(3) / 2, '\\frac{\\sqrt3}{2}'], [1, '1']].find(x => Math.abs(x[0] - Math.abs(v)) < 1e-9)[1]; return v < -1e-9 ? (t.includes('frac') ? `\\left(-${t}\\right)` : `(-${t})`) : t; };
/** The minor of row i and column j of a 3 by 3 matrix: written out, and its value. */
export const minorw = (M, i, j) => { const [a, b] = [0, 1, 2].filter(x => x !== i), [p, q] = [0, 1, 2].filter(x => x !== j); return [`${M[a][p]} \\times ${fb(M[b][q])} - ${fb(M[a][q])} \\times ${fb(M[b][p])}`, M[a][p] * M[b][q] - M[a][q] * M[b][p]]; };

/** The factors of a(x - p)(x - q), with whole numbers in the brackets where possible: facs(2, 1.5, -1) is (2x - 3)(x + 1). */
export const facs = (a, p, q, x = 'x') => { const rat = v => { for (let d = 1; d < 60; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-9) return [Math.round(v * d), d]; }, [n, d] = rat(p), [m, e] = rat(q), k = a / d / e, one = (n, d) => (n ? `(${lin([d], [x])} ${sg(-n)})` : lin([d], [x])), s = p === q ? `${one(n, d)}^2` : n && !m ? one(m, e) + one(n, d) : one(n, d) + one(m, e); return (k === 1 ? '' : k === -1 ? '-' : fq(k)) + s; };
/** p + q√s, without 1 or 0 in front of the root. */
export const srd = (p, q, s) => { const m = fq(Math.abs(q)), R = `${m === '1' ? '' : m}\\sqrt{${s}}`; return !q ? fq(p) : p ? `${fq(p)} ${q < 0 ? '-' : '+'} ${R}` : (q < 0 ? '-' : '') + R; };
/** Rationalises (a + b√s)/(c + d√s): four steps. */
export function ratl(a, b, c, d, s) {
  const R = `\\sqrt{${s}}`, D = c * c - d * d * s, P = a * c - b * d * s, Q = b * c - a * d, o = srd(c, -d, s);
  return [[`Multiply the top and the bottom by $${o}$.`, 'The sign in the middle changes, so the roots in the bottom cancel.'],
    [`Bottom: $(${srd(c, d, s)})(${o}) = ${br(c)}^2 - ${Math.abs(d) === 1 ? s : `${Math.abs(d)}^2 \\times ${s}`} = ${D}$`],
    [`Top: $(${srd(a, b, s)})(${o}) = ${a * c} ${sg(-a * d, R)} ${sg(b * c, R)} ${sg(-b * d * s)} = ${srd(P, Q, s)}$`],
    [D === 1 ? `The bottom is $1$, so the result is $${srd(P, Q, s)}$.` : `$\\frac{${srd(P, Q, s)}}{${D}} = ${srd(P / D, Q / D, s)}$`, D === 1 ? '' : `Divide both terms by $${D}$.`]].map(x => x.filter(Boolean));
}
/** Puts marks on a list of steps, in order: wm(steps, 1, 0, 2). */
export const wm = (steps, ...m) => steps.map((x, i) => (m[i] ? [...x, m[i]] : x));
/** ax + b with fractions: \frac12x - \frac34. */
export const linf = (a, b, x = 'x') => (!a ? fq(b) : `${a === 1 ? '' : a === -1 ? '-' : fq(a)}${x}${b ? ` ${b < 0 ? '-' : '+'} ${fq(Math.abs(b))}` : ''}`);
/** kX = rhs, so X = v, with fractions. */
export const onlyf = (k, name, rhs) => (k === 1 ? `$${name} = ${fq(rhs)}$` : `$${linf(k, 0, name)} = ${fq(rhs)}$, so $${name} = ${fq(rhs / k)}$`);
/** A number that gets a power: fractions and negative numbers go into brackets. */
export const fp = v => { const s = fq(v); return s.includes('frac') ? `\\left(${s}\\right)` : br(s); };
/** An angle to 1 decimal place. An exact whole number has no decimals. */
export const r1 = v => (Math.abs(v - Math.round(v)) < 1e-6 ? String(Math.round(v)) : v.toFixed(1));
/** The two solutions of sin x = k, cos x = k or tan x = k from 0° to 360°. p is the value that the calculator gives. */
export const ang2 = (nm, p) => { const one = (s, v) => (s ? `${s} = ${r1(v)}°` : `${r1(v)}°`), q = r1(p); return /sin/.test(nm) ? (p >= 0 ? [one('', p), one(`180° - ${q}°`, 180 - p)] : [one(`180° - (${q}°)`, 180 - p), one(`360° - ${r1(-p)}°`, 360 + p)]) : /cos/.test(nm) ? [one('', p), one(`360° - ${q}°`, 360 - p)] : p >= 0 ? [one('', p), one(`${q}° + 180°`, p + 180)] : [one(`${q}° + 180°`, p + 180), one(`${q}° + 360°`, p + 360)]; };
/** Why there is a second solution. */
export const angw = nm => (/sin/.test(nm) ? 'The sine has the same value at $x$ and at $180° - x$.' : /cos/.test(nm) ? 'The cosine has the same value at $x$ and at $360° - x$.' : 'The graph of the tangent repeats every $180°$.');
