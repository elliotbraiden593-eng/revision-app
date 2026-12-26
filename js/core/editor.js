// The answer box with proper maths. A row is a list of items: single characters, words such as "or", or a structure
// { t: 'frac', a, b }, { t: 'pow', a }, { t: 'sqrt', a } or { t: 'fn', n: 'sin', a }, where a and b are rows again.
// The answer itself is always kept as plain text, such as 1/2 or √(x+1), so marking, saving and backups do not know about this.
import { parse, evaluate, normalise } from './expr.js';
export const FNS = ['arcsin', 'arccos', 'arctan', 'arsinh', 'arcosh', 'artanh', 'cosech', 'cosec', 'sech', 'sinh', 'cosh', 'tanh', 'coth', 'sin', 'cos', 'tan', 'sec', 'cot', 'log', 'ln'];
const slots = it => (it.t === 'frac' ? ['a', 'b'] : ['a']), isObj = x => typeof x === 'object';
const SEP = '+−=,<>≤≥;|±', WORDS = ['or', 'and'], word = x => WORDS.includes(x);
const free = x => x === undefined || (typeof x === 'string' && (word(x) || SEP.includes(x))), operand = x => isObj(x) || /^[\w.πθλ]$/.test(x) || FNS.includes(x);
/** The part directly before place i that belongs together, such as 2x or (x+1)^2. Returns where it starts. */
function runBefore(row, i) {
  let k = i; while (k > 0) { const x = row[k - 1]; if (x === ')') { let d = 0, j = k - 1; for (; j >= 0; j--) { if (row[j] === ')') d++; else if (row[j] === '(' && !--d) break; } if (j < 0) break; k = j; } else if (operand(x)) k--; else break; } return k;
}
const bare = r => (r[0] === '(' && r[r.length - 1] === ')' && runBefore(r, r.length) === 0 && r.slice(1, -1).reduce((d, x) => (d < 0 ? d : x === '(' ? d + 1 : x === ')' ? d - 1 : d), 0) === 0 ? r.slice(1, -1) : r);
/** The row as text that the marking can read. Brackets are only added where they are needed. */
export function toText(row) {
  const short = r => r.length > 0 && r.every(x => typeof x === 'string') && /^(\d+(\.\d+)?|[a-zA-Zπθλ])$/.test(r.join('')), in1 = r => (short(r) || !r.length ? toText(r) : `(${toText(r)})`);
  return row.map((x, i) => {
    const next = row[i + 1], prev = row[i - 1], end = free(next) || next === ')' || next === '×' || next === '÷';
    if (typeof x === 'string') return word(x) ? ` ${x} ` : FNS.includes(x) ? `${x} ` : x === ',' || x === ';' ? `${x} ` : x;
    if (x.t === 'fn') return `${x.n}(${toText(x.a)})`; if (x.t === 'sqrt') return end && short(x.a) ? `√${toText(x.a)}` : `√(${toText(x.a)})`; if (x.t === 'pow') return end && short(x.a) ? `^${toText(x.a)}` : `^(${toText(x.a)})`;
    const s = `${in1(x.a)}/${in1(x.b)}`; return end && (free(prev) || prev === '(' || prev === '×') ? s : `(${s})`;
  }).join('').trim();
}
const tidyChars = s => normalise(s).replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/\+\/-/g, '±').replace(/\*/g, '×').replace(/-/g, '−').replace(/pi/g, 'π').replace(/sqrt/g, '√');
function build(s) {
  const read = src => {
    const row = []; let i = 0;
    const close = k => { let d = 0; for (let j = k; j < src.length; j++) { if (src[j] === '(') d++; else if (src[j] === ')' && !--d) return j; } return -1; }, skip = () => { while (src[i] === ' ') i++; };
    const group = () => { const j = close(i), r = read(src.slice(i + 1, j)); i = j + 1; return r; };
    // One number, letter, root or bracket. With a sign in front for powers.
    const one = sign => {
      skip(); const out = []; if (sign && src[i] === '−') { out.push('−'); i++; skip(); }
      if (src[i] === '(' && close(i) > 0) { const r = group(); return out.length ? [...out, '(', ...r, ')'] : r; }
      const m = /^(\d+\.?\d*|\.\d+)/.exec(src.slice(i)); if (m) { i += m[0].length; return [...out, ...m[0]]; }
      const f = named(); if (f) return [...out, f]; if (/[a-zA-Zπ]/.test(src[i] || '')) return [...out, src[i++]]; return out;
    };
    const named = () => {
      if (src[i] === '√') { i++; return { t: 'sqrt', a: one() }; }
      const n = FNS.find(n => src.startsWith(n, i)); if (!n) return null; i += n.length; const at = i; skip(); if (src[i] === '(' && close(i) > 0) return { t: 'fn', n, a: group() }; i = at; return n;
    };
    while (i < src.length) {
      const c = src[i], w = /^(or|and)\b/.exec(src.slice(i)); if (c === ' ') { i++; continue; } if (w && !/[a-zA-Z]/.test(src[i - 1] || '')) { row.push(w[0]); i += w[0].length; continue; }
      const f = named(); if (f) { row.push(f); continue; }
      if (c === '^') { i++; row.push({ t: 'pow', a: one(true) }); continue; }
      if (c === '/') {
        const k = runBefore(row, row.length); if (k === row.length) { row.push('/'); i++; continue; } i++; skip();
        const grouped = src[i] === '(', a = row.splice(k), b = one(); skip(); if (src[i] === '^') { if (grouped) b.unshift('('), b.push(')'); i++; b.push({ t: 'pow', a: one(true) }); }
        row.push({ t: 'frac', a: bare(a), b }); continue;
      }
      row.push(c); i++;
    }
    return row;
  };
  return read(s);
}
const PARTS = /([,;=<>≤≥±]|\bor\b|\band\b)/;
/** Same meaning? Each part is worked out with some numbers in place of the letters. */
function same(s, t) {
  const A = s.split(PARTS), B = t.split(PARTS); if (A.length !== B.length) return false;
  return A.every((x, i) => { const y = B[i]; if (x.trim() === y.trim()) return true; let p, q; try { p = parse(x); } catch { p = null; } try { q = parse(y); } catch { q = null; } if (!p || !q) return !p && !q;
    return [1.37, 0.61].every(v => { const env = Object.fromEntries([...'abcdfghklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c, k) => [c, v + k * .173])), val = n => { try { return evaluate(n, env); } catch { return null; } }, a = val(p), b = val(q); return a && b ? !(Math.hypot(a.re - b.re, a.im - b.im) > 1e-9 * Math.max(1, Math.hypot(a.re, a.im))) : !a && !b; }); });
}
/** Reads text into a row. If the structures would change the meaning, the plain characters are kept. */
export function fromText(text, plain) {
  const s = String(text ?? '').trim(); if (!s) return []; if (plain) return [...s.replace(/\s+/g, '')];
  try { const t = tidyChars(s), row = build(t); if (same(t, toText(row))) return row; } catch { /* shown as typed */ }
  return [...s].filter(c => c !== ' ');
}
const TEXC = { 'π': '\\pi ', 'θ': '\\theta ', 'λ': '\\lambda ', '×': '\\times ', '÷': '\\div ', '−': '-', '*': '\\times ', '≤': '\\le ', '≥': '\\ge ', ',': ',\\;', ';': ';\\;', '±': '\\pm ', '·': '\\cdot ', '¬': '\\lnot ', '⊕': '\\oplus ', '|': '\\vert ', ' ': '\\;' };
const esc = c => (/^[\w+\-=<>().\/!:']$/.test(c) && c !== '_' ? c : TEXC[c] || `\\char${c.codePointAt(0)} `);
const OPER = { cosec: 1, sech: 1, cosech: 1, arsinh: 1, arcosh: 1, artanh: 1 }, name = n => (OPER[n] ? `\\operatorname{${n}}` : `\\${n} `);
const digits = r => r.length > 0 && r.every(x => /^[\d.]$/.test(x));
/** The row as LaTeX. Each item gets a number k, and mark(k, row, i, side) is told where it is, so that a tap or the cursor can be matched with it. */
export function toTex(row, mark) {
  let k = 0; const tag = (r, i, empty, tex) => { if (!mark) return tex; mark(k, r, i, empty); return `\\htmlData{k=${k++}}{${tex}}`; };
  const go = r => {
    if (!r.length) return tag(r, 0, true, '\\square ');
    const tall = r.some(x => isObj(x) && x.t === 'frac');
    return r.map((x, i) => {
      const prev = r[i - 1];
      if (typeof x === 'string') return tag(r, i, false, word(x) ? `\\text{ ${x} }` : FNS.includes(x) ? name(x) : tall && x === '(' ? '\\Bigl(' : tall && x === ')' ? '\\Bigr)' : esc(x));
      if (x.t === 'pow') return `${prev === undefined || !(operand(prev) || prev === ')') ? '\\square ' : '{}'}^{${go(x.a)}}`;
      if (x.t === 'sqrt') return `\\sqrt{${go(x.a)}}`; if (x.t === 'fn') return `${name(x.n)}\\left(${go(x.a)}\\right)`;
      return `${/^\d$/.test(prev) && digits(x.a) ? '\\times ' : ''}\\dfrac{${go(x.a)}}{${go(x.b)}}`; // 2 before 1/3 means 2 × 1/3, so it is shown like that
    }).join('');
  };
  return row.length ? go(row) : '';
}
/** An answer that is being written. `at` is the row with the cursor and the place in it. */
export function editor(text = '', plain = false) {
  const root = fromText(text, plain); let trail = [{ row: root, i: root.length }]; // from the whole answer down to the box with the cursor
  const cur = () => trail[trail.length - 1], enter = (k, slot, end) => { const c = cur(), it = c.row[k]; c.i = k; trail.push({ row: it[slot], i: end ? it[slot].length : 0, slot }); }, leave = after => { trail.pop(); if (after) cur().i++; };
  const insert = x => { const c = cur(); c.row.splice(c.i, 0, x); c.i++; }, holder = () => { const p = trail[trail.length - 2]; return p.row[p.i]; };
  const find = (row, target, path) => { if (row === target) return path; for (const [k, it] of row.entries()) if (isObj(it)) for (const s of slots(it)) { const r = find(it[s], target, [...path, [k, s]]); if (r) return r; } return null; };
  const api = {
    get text() { return plain ? root.join('') : toText(root); }, get row() { return root; }, get at() { return cur(); }, get inside() { return trail.length > 1; },
    /** Puts the cursor in a row, for a tap on the maths. */
    place(row, i) { const path = find(root, row, []); if (!path) return; trail = [{ row: root, i: 0 }]; for (const [k, s] of path) enter(k, s); cur().i = Math.max(0, Math.min(i, row.length)); },
    end() { trail = [{ row: root, i: root.length }]; },
    left() { const c = cur(); if (c.i > 0) { const x = c.row[c.i - 1]; if (isObj(x)) enter(c.i - 1, slots(x).at(-1), true); else c.i--; } else if (trail.length > 1) { const s = slots(holder()), k = s.indexOf(c.slot); leave(false); if (k > 0) enter(cur().i, s[k - 1], true); } },
    right() { const c = cur(); if (c.i < c.row.length) { const x = c.row[c.i]; if (isObj(x)) enter(c.i, 'a', false); else c.i++; } else if (trail.length > 1) { const s = slots(holder()), k = s.indexOf(c.slot); leave(false); if (k < s.length - 1) enter(cur().i, s[k + 1], false); else cur().i++; } },
    del() {
      const c = cur();
      if (c.i > 0) { const x = c.row[c.i - 1]; if (!isObj(x) || slots(x).every(s => !x[s].length)) { c.row.splice(c.i - 1, 1); c.i--; } else { enter(c.i - 1, slots(x).at(-1), true); if (cur().i || x.t === 'frac') api.del(); } return; }
      if (trail.length < 2) return; const it = holder(), p = trail[trail.length - 2]; // at the start of a box: the structure goes, and what is in it stays
      if (it.t === 'frac' && it.a.length && it.b.length) return void (c.slot === 'b' ? api.left() : leave(false));
      const rest = slots(it).flatMap(s => it[s]), before = c.slot === 'b' ? it.a.length : 0; trail.pop(); p.row.splice(p.i, 1, ...rest); p.i += before;
    },
    /** A key: 'left', 'right', 'del', 'frac', 'pow', 'sqrt', the name of a function, or a character. */
    press(key) {
      const c = cur(); if (key === 'left' || key === 'right' || key === 'del') return api[key](); if (api.text.length > 300) return;
      if (plain) return insert(key);
      if (key === 'frac') { const k = runBefore(c.row, c.i), a = c.row.splice(k, c.i - k); c.i = k; insert({ t: 'frac', a: bare(a), b: [] }); return enter(c.i - 1, a.length ? 'b' : 'a'); }
      if (key === 'pow' || key === 'sqrt') { insert({ t: key, a: [] }); return enter(c.i - 1, 'a'); }
      if (FNS.includes(key)) { insert({ t: 'fn', n: key, a: [] }); return enter(c.i - 1, 'a'); }
      insert(key);
    }
  };
  return api;
}
