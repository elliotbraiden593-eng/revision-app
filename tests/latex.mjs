// Works out the value of the formulas exactly as a flashcard shows them. Values are complex numbers [re, im]. Used by tests/cards.mjs only.
export const C = v => (Array.isArray(v) ? v : [v, 0]);
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const div = (a, b) => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
export const exp = a => [Math.exp(a[0]) * Math.cos(a[1]), Math.exp(a[0]) * Math.sin(a[1])], ln = a => [Math.log(Math.hypot(...a)), Math.atan2(a[1], a[0])];
export const pow = (a, b) => { if (!b[1] && Number.isInteger(b[0]) && Math.abs(b[0]) < 60) { let r = [1, 0]; for (let i = 0; i < Math.abs(b[0]); i++) r = mul(r, a); return b[0] < 0 ? div([1, 0], r) : r; } if (!a[1] && !b[1] && a[0] >= 0) return [a[0] ** b[0], 0]; return exp(mul(b, ln(a))); };
const real = f => a => { if (Math.abs(a[1]) > 1e-12) throw new Error('complex value in a real function'); return [f(a[0]), 0]; };
const FN = { sin: real(Math.sin), cos: real(Math.cos), tan: real(Math.tan), sec: real(x => 1 / Math.cos(x)), cosec: real(x => 1 / Math.sin(x)), cot: real(x => 1 / Math.tan(x)), arcsin: real(Math.asin), arccos: real(Math.acos), arctan: real(Math.atan), ln: real(Math.log), log: real(Math.log10), sinh: real(Math.sinh), cosh: real(Math.cosh), tanh: real(Math.tanh), sech: real(x => 1 / Math.cosh(x)), cosech: real(x => 1 / Math.sinh(x)), coth: real(x => 1 / Math.tanh(x)), arsinh: real(Math.asinh), arcosh: real(Math.acosh), artanh: real(Math.atanh), arg: a => [Math.atan2(a[1], a[0]), 0], Re: a => [a[0], 0], Im: a => [a[1], 0] };
const ROOT = ['\\alpha', '\\beta', '\\gamma', '\\delta'];
const fact = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
const lex = s => s.replace(/\\text\{(cosec|sech|cosech|coth|arsinh|arcosh|artanh) ?\}/g, '\\$1 ').replace(/\\left|\\right|\\,|\\;|\\!|~/g, m => (/left|right/.test(m) ? '' : ' ')).match(/\\text\{[^}]*\}|\\[a-zA-Z]+|\\[{}|]|\d+(?:\.\d+)?|[^\s]/g) || [];
export function ev(src, env = {}, bool = false) {
  const t = lex(src); let i = 0, bars = 0; const peek = () => t[i], eat = x => { if (t[i] !== x) throw new Error(`"${x}" expected at ${t.slice(i, i + 5).join(' ')} in ${src}`); i++; };
  const raw = () => { if (peek() !== '{') return t[i++]; let d = 0, o = []; do { if (t[i] === '{') d++; if (t[i] === '}') d--; o.push(t[i++]); } while (d); return o.slice(1, -1).join(' '); };
  const group = () => { if (peek() === '{') { eat('{'); const o = bars; bars = 0; const v = expr(); bars = o; eat('}'); return v; } return primary(); };
  const look = (k, need = true) => { if (k in env) return typeof env[k] === 'function' ? env[k] : C(env[k]); if (need) throw new Error(`no value for "${k}" in ${src}`); };
  function expr() {
    let neg = false; if (peek() === '-') { i++; neg = true; } else if (peek() === '+') i++;
    let v = term(); if (neg) v = sub([0, 0], v);
    while (['+', '-', '\\pm', '\\oplus'].includes(peek())) { const o = t[i++], w = term(); if (bool && o === '-') throw new Error('- in a Boolean expression'); v = bool ? (o === '+' ? [v[0] || w[0] ? 1 : 0, 0] : [v[0] !== w[0] ? 1 : 0, 0]) : o === '+' || (o === '\\pm' && env.pm !== -1) ? add(v, w) : sub(v, w); }
    return v;
  }
  const starts = () => { const x = peek(); return x != null && !['+', '-', ')', ']', '}', '=', ',', '\\pm', '\\}', '\\oplus', '<', '>', '&', '.', '\\equiv', '\\bmod'].includes(x) && !(x === '|' && bars); };
  function term() { let v = factor(); for (;;) { const x = peek(); if (x === '\\cdot' || x === '\\times') { i++; v = mul(v, factor()); } else if (x === '\\div' || x === '/') { i++; v = div(v, factor()); } else if (x === '\\bmod') { i++; const w = factor(); v = [((v[0] % w[0]) + w[0]) % w[0], 0]; } else if (starts()) v = mul(v, factor()); else return v; } }
  const isFn = x => x && x[0] === '\\' && (x === '\\operatorname' || (x.slice(1) in FN));
  function factor() {
    if (isFn(peek())) {
      const w = t[i++], name = w === '\\operatorname' ? raw().replace(/ /g, '') : w.slice(1); let p = null, base = null; if (!FN[name]) throw new Error(`function ${name}`);
      for (;;) { if (peek() === '^') { i++; p = group(); } else if (peek() === '_') { i++; base = C(ev(raw(), env)); } else break; }
      let a; if (peek() === '(') { a = primary(); if (peek() === '^' && t[i + 1] === '\\circ') { i += 2; a = mul(a, [Math.PI / 180, 0]); } } else if (peek() === '|') a = primary(); else { if (peek() === '-') throw new Error('minus after function'); a = post(primary()); while (starts() && !isFn(peek()) && !['\\cdot', '\\times', '\\div', '/', '(', '|', '\\mathbf'].includes(peek())) a = mul(a, post(primary())); }
      if (p && p[0] === -1 && !p[1] && FN[`arc${name}`]) return FN[`arc${name}`](a); // sin^{-1} is the inverse, not 1/sin
      let v = FN[name](a); if (base) v = div(ln(a), ln(base)); return p ? pow(v, p) : v;
    }
    return post(primary());
  }
  function post(v) { for (;;) { const x = peek(); if (x === '^' && t[i + 1] === '*') { i += 2; v = [v[0], -v[1]]; } else if (x === '^') { i++; if (peek() === '\\circ') { i++; v = mul(v, [Math.PI / 180, 0]); } else v = pow(v, group()); } else if (x === '!') { i++; v = [fact(v[0]), 0]; } else return v; } }
  function primary() {
    const x = t[i++]; if (x == null) throw new Error(`ends too soon: ${src}`);
    if (/^\d/.test(x)) return [+x, 0];
    if (x === '(' || x === '[' || x === '\\{') { const o = bars; bars = 0; const v = expr(); bars = o; eat({ '(': ')', '[': ']', '\\{': '\\}' }[x]); return v; }
    if (x === '{') { const v = expr(); eat('}'); return v; }
    if (x === '|') { bars++; const v = expr(); bars--; eat('|'); return [Math.hypot(...v), 0]; }
    if (x === '\\frac') { const a = group(), b = group(); return div(a, b); }
    if (x === '\\binom') { const a = group()[0], b = group()[0]; let r = 1; for (let k = 0; k < b; k++) r = r * (a - k) / (k + 1); return [Math.round(r), 0]; }
    if (x === '\\sqrt') { let n = [2, 0]; if (peek() === '[') { eat('['); n = expr(); eat(']'); } const a = group(); return pow(a, div([1, 0], n)); }
    if (x === '\\overline') return [group()[0] ? 0 : 1, 0];
    if (x === '\\sum' && ROOT.includes(peek())) return symmetric();
    if (x === '\\sum' || x === '\\int') return big(x === '\\int');
    if (x === '\\pi') return [Math.PI, 0]; if (isFn(x)) { i--; return factor(); }
    let k = x === '\\bar' ? `bar ${raw()}` : x === '\\mathbf' || x === '\\overrightarrow' || x === '\\ddot' || x === '\\dot' ? (y => (x === '\\ddot' ? `ddot ${y}` : x === '\\dot' ? `dot ${y}` : y))(raw()) : x.startsWith('\\text{') ? x.slice(6, -1) : x[0] === '\\' ? x.slice(1) : x;
    if (k === 'P' && peek() === '(' && typeof env.P === 'function') { let d = 0, o = []; do { if (t[i] === '(') d++; if (t[i] === ')') d--; o.push(t[i++]); } while (d); return C(env.P(o.slice(1, -1).join(' '))); }
    if (peek() === '_') { i++; const at = i; if (typeof env[k] === 'function') return C(env[k](ev(raw(), env)[0])); i = at; k += `_${raw().replace(/\\/g, '').replace(/ /g, '')}`; } while (peek() === "'") { i++; k += "'"; }
    if (peek() === '^' && t[i + 1] === '*') { if (!(`${k}*` in env) && k in env && typeof env[k] !== 'function') return C(env[k]); i += 2; k += '*'; }
    if (!(k in env) && env.$fn && k in env.$fn) return C(env.$fn[k](env.$v));
    if (!(k in env)) { if (k === 'e') return [Math.E, 0]; if (k === 'i') return [0, 1]; }
    let v = look(k); if (typeof v !== 'function') return v; // also f^{-1}(x), which needs env['f^-1'], and fg(x)
    if (t.slice(i, i + 5).join('') === '^{-1}' && typeof env[`${k}^-1`] === 'function') { i += 5; v = env[`${k}^-1`]; }
    if (/^[a-z]$/.test(peek() || '') && typeof env[peek()] === 'function') { const w = primary(); return C(v(w[1] ? w : w[0])); }
    eat('('); const o = bars; bars = 0; const a = expr(); bars = o; eat(')'); return C(v(a[1] ? a : a[0]));
  }
  /** Sums over the roots of an equation, such as \sum\alpha, \sum\alpha\beta or \sum\alpha^2. env.sym has all the roots. */
  function symmetric() {
    if (!env.sym) throw new Error('env has no sym with the roots'); const z = env.sym.map(C); let n = 0; while (ROOT.includes(peek())) { i++; n++; }
    if (n === 1 && peek() === '^') { i++; const p = group(); return z.reduce((s, q) => add(s, pow(q, p)), [0, 0]); }
    const e = [[1, 0]]; for (const q of z) for (let k = e.length; k > 0; k--) e[k] = add(e[k] || [0, 0], mul(q, e[k - 1])); return e[n];
  }
  /** A sum, or an integral with limits by Simpson's rule. */
  function big(int) {
    eat('_'); let lo = raw(); eat('^'); const hi = C(ev(raw(), env))[0], body = []; let d = 0;
    if (int) { lo = C(ev(lo, env))[0]; for (;; i++) { if (t[i] == null) throw new Error('no dx'); if ('{(['.includes(t[i])) d++; if ('})]'.includes(t[i])) d--; if (!d && t[i] === 'd') break; body.push(t[i]); } i++; const v = t[i++].replace('\\', ''), f = x => ev(body.join(' ') || '1', { ...env, ...Object.fromEntries(Object.entries(env.$fn || {}).map(([k, g]) => [k, g(x)])), [v]: x, $v: x })[0], N = 400; let s = 0; for (let k = 1; k < N; k++) { const u = k / N; s += f(lo + (hi - lo) * u ** 3 * (6 * u * u - 15 * u + 10)) * 30 * u * u * (1 - u) ** 2 * (k % 2 ? 4 : 2); } return [s * (hi - lo) / N / 3, 0]; } // the points are closer together at the ends, so that a root of x is no problem at 0
    const [v, from] = lo.split('=').map(x => x.trim()); for (; t[i] != null && (d || !['+', '-', '='].includes(t[i])); i++) { if ('{(['.includes(t[i])) d++; if ('})]'.includes(t[i])) d--; body.push(t[i]); }
    let s = [0, 0]; for (let k = C(ev(from, env))[0]; k <= hi + 1e-9; k++) s = add(s, ev(body.join(' '), { ...env, [v]: k })); return s;
  }
  const v = expr(); if (i < t.length) throw new Error(`left over: ${t.slice(i).join(' ')} in ${src}`); return v;
}
/** Cuts at every sign from `at` that is not inside brackets. */
export function cut(s, at = /^(=|\\equiv|\\approx)/) { const o = ['']; let d = 0; for (let i = 0; i < s.length; i++) { if ('{(['.includes(s[i])) d++; if ('})]'.includes(s[i])) d--; const m = !d && at.exec(s.slice(i)); if (m) { o.push(''); i += m[0].length - 1; } else o[o.length - 1] += s[i]; } return o.map(x => x.trim()); }
/** The rows of the matrices in a formula, each entry as text. */
export const matrices = s => [...s.matchAll(/\\begin\{pmatrix\}([\s\S]*?)\\end\{pmatrix\}/g)].map(m => m[1].split('\\\\').map(r => r.split('&').map(x => x.trim())));
