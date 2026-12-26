// Compiles every C# solution and runs it against its tests.
import { mkdirSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { spawnSync } from 'node:child_process';
import tasks from '../js/topics/csharp.js';
const dir = join(process.env.CS_DIR || tmpdir(), 'revision-csharp'); mkdirSync(dir, { recursive: true });
const q = s => JSON.stringify(s);
writeFileSync(join(dir, 'tests.csproj'), '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net8.0</TargetFramework><ImplicitUsings>enable</ImplicitUsings><TreatWarningsAsErrors>true</TreatWarningsAsErrors></PropertyGroup></Project>');
writeFileSync(join(dir, 'Program.cs'), `using System;\nstatic class Tests\n{\n    static int run = 0, failed = 0;\n    static void Check(string name, bool ok) { run++; if (!ok) { failed++; Console.WriteLine("FAIL " + name); } }\n    static bool Throws(Action a) { try { a(); return false; } catch (ArgumentException) { return true; } }\n${tasks.map(t => t.csharp.code.trim().split('\n').map(l => '    ' + l).join('\n')).join('\n\n')}\n\n    static int Main()\n    {\n        bool o;\n${tasks.flatMap(t => t.csharp.tests.map(x => `        Check(${q(x)}, ${x});`)).join('\n')}\n        Console.WriteLine($"C#: ${tasks.length} solutions compiled, {run} tests run, {failed} failed");\n        return failed == 0 ? 0 : 1;\n    }\n}\n`);
const r = spawnSync('dotnet', ['run', '--project', dir], { encoding: 'utf8', env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1' } });
console.log((r.stdout + r.stderr).trim()); process.exitCode = r.status ?? 1;
