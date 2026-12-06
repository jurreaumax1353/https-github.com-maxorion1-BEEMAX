#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
game_root="$repo_root/apps/selene_wanderer"
flutter_binary="${FLUTTER_BIN:-flutter}"

version_json="$("$flutter_binary" --suppress-analytics --version --machine)"
node -e 'const v = JSON.parse(process.argv[1]); if (v.frameworkVersion !== "3.50.2") { console.error("Flutter 3.50.2 is required for this draft."); process.exit(1); }' "$version_json"
cd "$game_root"
"$flutter_binary" --suppress-analytics pub get --enforce-lockfile
"$flutter_binary" --suppress-analytics analyze
"$flutter_binary" --suppress-analytics test
"$flutter_binary" --suppress-analytics build web --release
sha256sum build/web/main.dart.js
printf 'Web draft validated locally. The digest covers main.dart.js only; it is not factory release evidence.\n'
