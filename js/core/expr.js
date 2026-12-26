// A small, safe maths parser (no eval). Works in complex numbers so that
// "3+4i", "1/2", "2sqrt3" and "(x-3)^2 + y^2 = 25" can all be read and compared.
const C = (re, im = 0) => ({ re, im });
export const cx = {
  add: (a, b) => C(a.re + b.re, a.im + b.im),
  sub: (a, b) => C(a.re - b.re, a.im - b.im),
  mul: (a, b) => C(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re),
  div: (a, b) => { const d = b.re * b.re + b.im * b.im; return C((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); },
  abs: a => Math.hypot(a.re, a.im),
  exp: a => C(Math.exp(a.re) * Math.cos(a.im), Math.exp(a.re) * Math.sin(a.im)),
  log: a => C(Math.log(Math.hypot(a.re, a.im)), Math.atan2(a.im, a.re)),
  pow: (a, b) => {
    if (b.im === 0 && Number.isInteger(b.re) && Math.abs(b.re) <= 64) {
      let r = C(1), n = Math.abs(b.re);
      for (let i = 0; i < n; i++) r = cx.mul(r, a);
      return b.re < 0 ? cx.div(C(1), r) : r;
    }
    if (a.re === 0 && a.im === 0) return C(0);
    if (a.im === 0 && a.re > 0 && b.im === 0) return C(a.re ** b.re);
    return cx.exp(cx.mul(b, cx.log(a)));
  }
};
const real = f => a => { if (Math.abs(a.im) > 1e-12) throw new Error('needs a real number'); return C(f(a.re)); };
const FN = {
  sqrt: a => cx.pow(a, C(0.5)), sin: real(Math.sin), cos: real(Math.cos), tan: real(Math.tan),
  arcsin: real(Math.asin), arccos: real(Math.acos), arctan: real(Math.atan),
  ln: a => cx.log(a), log: a => C(Math.log10(a.re)), exp: cx.exp, abs: a => C(cx.abs(a)),
  sec: real(x => 1 / Math.cos(x)), cosec: real(x => 1 / Math.sin(x)), csc: real(x => 1 / Math.sin(x)), cot: real(x => 1 / Math.tan(x)),
  sinh: real(Math.sinh), cosh: real(Math.cosh), tanh: real(Math.tanh), sech: real(x => 1 / Math.cosh(x)), cosech: real(x => 1 / Math.sinh(x)), coth: real(x => 1 / Math.tanh(x)),
  arsinh: real(Math.asinh), arcosh: real(Math.acosh), artanh: real(Math.atanh), arcsinh: real(Math.asinh), arccosh: real(Math.acosh), arctanh: real(Math.atanh)
};
const TEXFN = { cosec: '\\operatorname{cosec}', csc: '\\operatorname{cosec}', sech: '\\operatorname{sech}', cosech: '\\operatorname{cosech}', arsinh: '\\operatorname{arsinh}', arcosh: '\\operatorname{arcosh}', artanh: '\\operatorname{artanh}', arcsinh: '\\operatorname{arsinh}', arccosh: '\\operatorname{arcosh}', arctanh: '\\operatorname{artanh}' };
/** sin^-1 means the inverse function, not 1/sin. */
const INVERSE = { sin: 'arcsin', cos: 'arccos', tan: 'arctan', sinh: 'arsinh', cosh: 'arcosh', tanh: 'artanh' };
const minusOne = n => (n?.op === 'grp' ? minusOne(n.a) : n?.op === 'neg' && n.a.op === 'num' && n.a.v === 1);
const NAMES = [...Object.keys(FN), 'pi'].sort((a, b) => b.length - a.length);
const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };

export function normalise(s) {
  return String(s).trim()
    .replace(/[−–—]/g, '-').replace(/[×·⋅∙∗•✕✖⨯]/g, '*').replace(/[÷⁄∕]/g, '/').replace(/π/g, 'pi').replace(/θ/g, 't').replace(/λ/g, 'k')
    .replace(/√/g, 'sqrt').replace(/≤/g, '<=').replace(/≥/g, '>=')
    .replace(/½/g, '(1/2)').replace(/¼/g, '(1/4)').replace(/¾/g, '(3/4)')
    .replace(/\^\{([^{}]*)\}/g, '^($1)').replace(/[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => { const n = [...m].map(c => SUP[c] ?? '').join(''); return m[0] === '⁻' ? `^(-${n})` : `^${n}`; });
}
function lex(src) {
  const s = normalise(src), out = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    const num = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (num) { out.push({ t: 'num', v: parseFloat(num[0]), raw: num[0] }); i += num[0].length; continue; }
    if (/[a-zA-Z]/.test(c)) {
      const rest = s.slice(i), n = NAMES.find(n => rest.toLowerCase().startsWith(n));
      if (n) { out.push({ t: n === 'pi' ? 'id' : 'fn', v: n }); i += n.length; }
      else { out.push({ t: 'id', v: c }); i++; }
      continue;
    }
    if ('+-*/^()[]|,'.includes(c)) { out.push({ t: 'op', v: c === '[' ? '(' : c === ']' ? ')' : c }); i++; continue; }
    throw new Error(`I can't read "${c}"`);
  }
  return out;
}
export function parse(src) {
  if (/\(\s*\)/.test(src)) throw new Error('there is still an empty box or an empty bracket');
  const k = lex(src); let p = 0, bars = 0;
  const peek = v => k[p] && k[p].t === 'op' && k[p].v === v;
  const need = v => { if (!peek(v)) throw new Error(`missing "${v}"`); p++; };
  const sum = () => {
    let a = term();
    while (peek('+') || peek('-')) { const o = k[p++].v; a = { op: o, a, b: term() }; }
    return a;
  };
  const starts = () => k[p] && (k[p].t !== 'op' || k[p].v === '(' || (k[p].v === '|' && !bars));
  const term = () => {
    let a = unary();
    for (;;) {
      if (peek('*') || peek('/')) { const o = k[p++].v; a = { op: o, a, b: unary() }; }
      else if (starts()) { if (k[p].t === 'num' && k[p - 1].t === 'num') throw new Error(`put a sign between ${k[p - 1].raw} and ${k[p].raw}, and write a mixed number as one fraction`); a = { op: '*', a, b: power(), implicit: true }; }
      else return a;
    }
  };
  const unary = () => {
    if (peek('-')) { p++; return { op: 'neg', a: unary() }; }
    if (peek('+')) { p++; return unary(); }
    return power();
  };
  const power = () => {
    const a = atom();
    if (peek('^')) { p++; return { op: '^', a, b: peek('-') ? (p++, { op: 'neg', a: power() }) : power() }; }
    return a;
  };
  const atom = () => {
    const t = k[p++];
    if (!t) throw new Error('the answer looks unfinished');
    if (t.t === 'num') return { op: 'num', v: t.v, raw: t.raw };
    if (t.t === 'id') return { op: 'id', v: t.v };
    if (t.t === 'fn') {
      let up = null; if (peek('^') && t.v !== 'sqrt') { p++; up = peek('-') ? (p++, { op: 'neg', a: atom() }) : atom(); }
      const inv = up && INVERSE[t.v] && minusOne(up) ? INVERSE[t.v] : null; if (inv) up = null;
      const name = inv || t.v, wrap = f => (up ? { op: '^', a: f, b: up, fnpow: true } : f);
      if (peek('(')) { p++; const a = sum(); need(')'); return wrap({ op: 'fn', v: name, a }); }
      if (t.v === 'sqrt') return { op: 'fn', v: t.v, a: atom() };
      // "sin 2x" means sin(2x): take the numbers and letters that follow, up to the next function or sign.
      let a = power(); while (k[p] && (k[p].t === 'num' || k[p].t === 'id')) a = { op: '*', a, b: power(), implicit: true };
      if (peek('/') && k[p + 1]?.t === 'num' && a.op !== 'num') { p++; a = { op: '/', a, b: atom() }; }
      return wrap({ op: 'fn', v: name, a });
    }
    if (t.v === '(') { const save = bars; bars = 0; const a = sum(); need(')'); bars = save; return { op: 'grp', a }; }
    if (t.v === '|') { bars++; const a = sum(); need('|'); bars--; return { op: 'fn', v: 'abs', a }; }
    throw new Error(`"${t.v}" is in an unexpected place`);
  };
  if (!k.length) throw new Error('nothing entered');
  const tree = sum();
  if (p < k.length) throw new Error(`I can't read the part from "${k[p].v}"`);
  return tree;
}
export function evaluate(n, env = {}) {
  switch (n.op) {
    case 'num': return C(n.v);
    case 'id':
      if (n.v in env) return typeof env[n.v] === 'number' ? C(env[n.v]) : env[n.v];
      if (n.v === 'pi') return C(Math.PI);
      if (n.v === 'e') return C(Math.E);
      if (n.v === 'i' || n.v === 'j') return C(0, 1);
      { const o = n.v === n.v.toLowerCase() ? n.v.toUpperCase() : n.v.toLowerCase(); if (o in env) return typeof env[o] === 'number' ? C(env[o]) : env[o]; if (o === 'e') return C(Math.E); if (o === 'i') return C(0, 1); } // X for x: keyboards like capital letters
      throw new Error(`unexpected letter "${n.v}"`);
    case 'grp': return evaluate(n.a, env);
    case 'neg': { const a = evaluate(n.a, env); return C(-a.re, -a.im); }
    case '+': return cx.add(evaluate(n.a, env), evaluate(n.b, env));
    case '-': return cx.sub(evaluate(n.a, env), evaluate(n.b, env));
    case '*': return cx.mul(evaluate(n.a, env), evaluate(n.b, env));
    case '/': return cx.div(evaluate(n.a, env), evaluate(n.b, env));
    case '^': return cx.pow(evaluate(n.a, env), evaluate(n.b, env));
    case 'fn': return FN[n.v](evaluate(n.a, env));
  }
  throw new Error('cannot work this out');
}
export function toLatex(n) {
  const strip = x => (x.op === 'grp' ? x.a : x);
  switch (n.op) {
    case 'num': return n.raw;
    case 'id': return n.v === 'pi' ? '\\pi ' : n.v;
    case 'grp': return `\\left(${toLatex(n.a)}\\right)`;
    case 'neg': return `-${toLatex(n.a)}`;
    case '+': case '-': return `${toLatex(n.a)}${n.op}${toLatex(n.b)}`;
    case '*': return `${toLatex(n.a)}${n.implicit && n.b.op !== 'num' && !(n.a.op === 'num' && strip(n.b).op === '/' && strip(strip(n.b).a).op === 'num') ? '' : '\\times '}${toLatex(n.b)}`;
    case '/': return `\\frac{${toLatex(strip(n.a))}}{${toLatex(strip(n.b))}}`;
    case '^': if (n.fnpow) return `${TEXFN[n.a.v] || `\\${n.a.v}`}^{${toLatex(strip(n.b))}}\\left(${toLatex(strip(n.a.a))}\\right)`; return `{${toLatex(n.a)}}^{${toLatex(strip(n.b))}}`;
    case 'fn':
      if (n.v === 'sqrt') return `\\sqrt{${toLatex(strip(n.a))}}`;
      if (n.v === 'abs') return `\\left|${toLatex(n.a)}\\right|`;
      return `${TEXFN[n.v] || `\\${n.v}`}\\left(${toLatex(strip(n.a))}\\right)`;
  }
  return '';
}
