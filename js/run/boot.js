// Starts the C# runtime. Its large files are stored compressed as .bin (gzip), see tools/csharp/build.sh. `get` reads one file; the tests use another one in Node.
import { dotnet } from '../../vendor/csharp/dotnet.js';
const unpack = async r => { if (!r.ok) throw new Error(`C# file ${r.status}`); const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2), open = h[0] === 0x1f && h[1] === 0x8b; return new Response(open ? new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip')) : b, { headers: { 'content-type': 'application/wasm' } }); };
export async function boot(get = url => fetch(url)) {
  const load = (type, name, url) => (/\.wasm$/.test(name) ? get(url.replace(/\.wasm(\?.*)?$/, '.bin')).then(unpack) : undefined);
  const { getAssemblyExports } = await dotnet.withResourceLoader(load).withConfig({ cacheBootResources: false, disableIntegrityCheck: true }).create(); return (await getAssemblyExports('runner.dll')).Program;
}
