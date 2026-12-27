// Runs C# programs apart from the page. A worker has no page, no sign-in and no settings to reach, and before the first
// program runs, everything that could use the network or the saved progress is taken away too.
import { boot } from './boot.js';

const GONE = ['fetch', 'XMLHttpRequest', 'WebSocket', 'WebSocketStream', 'WebTransport', 'EventSource', 'indexedDB', 'caches', 'BroadcastChannel', 'Worker', 'importScripts', 'Request', 'FontFace', 'showOpenFilePicker'];
function close() {
  for (const k of GONE) for (let o = self; o; o = Object.getPrototypeOf(o)) if (Object.hasOwn(o, k)) { try { Object.defineProperty(o, k, { value: undefined, writable: false, configurable: false }); } catch { try { o[k] = undefined; } catch { /* checked below */ } } }
  for (const k of ['storage', 'locks', 'serviceWorker', 'sendBeacon', 'usb', 'serial', 'hid', 'gpu']) for (let o = navigator; o; o = Object.getPrototypeOf(o)) if (Object.hasOwn(o, k)) { try { Object.defineProperty(o, k, { value: undefined, configurable: false }); } catch { /* not there */ } }
  return GONE.filter(k => self[k]);
}
let run = null;
self.onmessage = async ({ data: m }) => {
  try {
    if (m.do === 'start') { run = await boot(); const open = close(); run.Compile('class A { static void Main() { Console.WriteLine(1); } }', ''); run.Run(-1, '[]', false, '{}', 5000, 1); return postMessage({ id: m.id, result: { open } }); }
    if (m.do === 'compile') return postMessage({ id: m.id, result: JSON.parse(run.Compile(m.code, m.tests || '')) });
    if (m.do === 'run') return postMessage({ id: m.id, result: JSON.parse(run.Run(m.test ?? -1, JSON.stringify(m.input || []), !!m.more, JSON.stringify(m.files || {}), m.ms || 5000, m.seed | 0)) });
  } catch (e) { postMessage({ id: m.id, crash: String(e?.stack || e).slice(0, 2000) }); }
};
