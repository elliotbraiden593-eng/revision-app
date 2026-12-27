#!/bin/bash
# Builds the C# compiler and runtime for the browser into vendor/csharp. Everything in it is made by Microsoft (MIT licence), apart from tools/csharp/Runner.cs.
set -e; cd "$(dirname "$0")/../.."; export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1; T="${TMP_BUILD:-$(mktemp -d)}"; mkdir -p "$T"
cp tools/csharp/*.cs tools/csharp/*.csproj "$T"; mkdir -p "$T/wwwroot"; (cd "$T" && dotnet publish -c Release -o out | grep -E "error|->" ); rm -rf vendor/csharp; mkdir -p vendor/csharp
# The large files are stored compressed (.bin is gzip), so that they take 8 MB and not 20 MB, on every web server and on the device. js/run/boot.js unpacks them.
for f in "$T"/out/wwwroot/_framework/*; do n=$(basename "$f"); case "$n" in *.wasm) gzip -9 -n -c "$f" > "vendor/csharp/${n%.wasm}.bin";; *) cp "$f" vendor/csharp/;; esac; done
cp tools/csharp/LICENSE vendor/csharp/LICENSE; ls vendor/csharp | wc -l; du -sh vendor/csharp; echo "Now run: node tests/build-sw.mjs"
