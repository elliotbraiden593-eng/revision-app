// The page side of the C# runner: downloads the compiler once, starts the worker (js/run/worker.js), and stops it when a program hangs.
import { CACHE, FILES } from './files.js';
const root = new URL('../../', import.meta.url), url = f => new URL(f, root).href, TOTAL = FILES.reduce((n, f) => n + f[1], 0);
export const MB = Math.round(TOTAL / 1e6);
/** Browsers that are too old for the compiler. */
export const works = () => typeof WebAssembly === 'object' && typeof DecompressionStream === 'function' && typeof Worker === 'function';
const stored = async () => { try { if (!(await caches.has(CACHE))) return null; const c = await caches.open(CACHE); return [c, new Set((await c.keys()).map(r => r.url))]; } catch { return null; } };
/** True if everything is on this device, so that C# works without internet. */
export async function onDevice() { const s = await stored(); return !!s && FILES.every(([f]) => s[1].has(url(f))); }

let loading = null; const watchers = new Set();
/** Downloads what is not on the device yet. on(share) is told how far it is, from 0 to 1. Returns false if the device could not keep it. */
export function download(on) { if (on) watchers.add(on); loading ||= fetchAll().finally(() => { loading = null; watchers.clear(); }); return loading; }
async function fetchAll() {
  let cache = null, have = new Set(); try { cache = await caches.open(CACHE); have = new Set((await cache.keys()).map(r => r.url)); } catch { /* without a cache the worker reads the files itself */ return false; }
  const todo = FILES.filter(([f]) => !have.has(url(f))); let got = TOTAL - todo.reduce((n, f) => n + f[1], 0), kept = true, stop = false; if (!todo.length) return true; const tell = () => watchers.forEach(f => f(got / TOTAL)); tell();
  const one = async () => { while (todo.length && !stop) { const [f, size] = todo.shift(), r = await fetch(url(f), { cache: 'no-cache' }), b = r.ok ? await r.arrayBuffer() : null; if (!b || b.byteLength !== size) { stop = true; throw new Error(b ? 'changed' : 'offline'); }
    try { await cache.put(url(f), new Response(b, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream' } })); } catch { kept = false; } got += size; tell(); } };
  await Promise.all([one(), one(), one(), one()]); return kept;
}
export const forget = async () => { stop(); try { for (const k of await caches.keys()) if (k.startsWith('csharp-')) await caches.delete(k); } catch { /* nothing to delete */ } };

let worker = null, ready = null, id = 0, last = null, holds = null, idle = 0; const open = new Map();
/** Ends the runner at once. Everything that waits for it gets `answer`. */
export function stop(answer = { stopped: true }) { clearTimeout(idle); worker?.terminate(); worker = null; ready = null; holds = null; for (const f of [...open.values()]) f(answer); open.clear(); }
function ask(what, message, limit) {
  return new Promise(done => { const n = ++id, timer = setTimeout(() => { if (open.has(n)) stop({ late: true }); }, limit); open.set(n, r => { clearTimeout(timer); open.delete(n); done(r); }); worker.postMessage({ ...message, id: n, do: what }); });
}
/** Starts C#, and downloads it first if it is needed. Throws an error with the message 'old', 'offline' or 'start'. */
export function start(on) {
  if (!works()) return Promise.reject(new Error('old')); if (ready) { if (on && loading) watchers.add(on); return ready; }
  const p = (async () => {
    try { await download(on); } catch (e) { throw new Error(e.message === 'changed' ? 'changed' : 'offline'); } if (ready !== p) throw new Error('stopped'); on?.(1); const w = (worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }));
    w.onmessage = ({ data }) => open.get(data.id)?.(data.crash ? { crash: data.crash } : data.result); w.onerror = e => { e.preventDefault?.(); if (worker === w) stop({ crash: String(e.message || 'worker') }); };
    const r = await ask('start', {}, 90000); if (r.stopped) throw new Error('stopped'); if (r.crash || r.late) { stop(); throw new Error('start'); }
  })(); ready = p; p.catch(() => { if (ready === p) ready = null; }); return p;
}
const rest = () => { clearTimeout(idle); idle = setTimeout(() => { if (!open.size) stop(); }, 240000); }; // gives the memory back after four minutes
/** Compiles or runs, as js/core/code.js needs it. A program that breaks or blocks the runner gets an error as its result, and the next call finds a new runner. */
export async function go(what, message) {
  await start(); rest(); const compile = () => ask('compile', last, 40000); if (what === 'compile') last = message;
  if (what === 'compile' || holds !== last) { let r = await compile(); if (r.stopped) throw new Error('stopped'); if (r.crash || r.late) { stop(); await start(); r = await compile(); if (r.crash || r.late || r.stopped) throw new Error('start'); } holds = last; if (what === 'compile') return r; }
  const r = await ask('run', message, (message.ms || 5000) + 5000); rest(); if (r.stopped) throw new Error('stopped'); if (!r.crash && !r.late) return r;
  stop(); return { out: [], error: { type: r.late ? 'time' : 'crash', text: '', line: 0 }, need: false, ended: false, ms: 0, steps: 0, files: {} };
}
