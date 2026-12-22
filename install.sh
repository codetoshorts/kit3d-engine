#!/usr/bin/env bash
# kit3d-engine installer (macOS / Linux). What it does, in order:
#   1. checks Node 18+, npm and ffmpeg (says what is missing; installs no system software)
#   2. npm ci: the pinned packages from package-lock.json into ./node_modules (~285 MB, nothing global)
#   3. finds your Chrome (CHROME, or an installed Google Chrome / Chromium); if there is none, downloads Remotion's Chrome Headless Shell
#   4. copies SKILL.md to ~/.claude/skills/kit3d-engine/ (or ./.claude/skills with --project)
# It never asks for or stores your ElevenLabs key. Usage: ./install.sh [--project]
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
SCOPE=user
for a in "$@"; do case "$a" in --project) SCOPE=project ;; esac; done
ok(){ printf ' \033[32m✔\033[0m %s\n' "$*"; }
warn(){ printf ' \033[33m!\033[0m %s\n' "$*"; }
bad(){ printf ' \033[31m✘\033[0m %s\n' "$*"; }

echo "== kit3d-engine install =="
command -v node >/dev/null || { bad "node not found: install Node.js 18+ from https://nodejs.org"; exit 1; }
node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 18 ? 0 : 1)' && ok "node $(node -v)" || { bad "Node 18+ needed (you have $(node -v))"; exit 1; }
command -v npm >/dev/null && ok "npm $(npm -v)" || { bad "npm not found"; exit 1; }
command -v ffmpeg >/dev/null && ok "ffmpeg" || warn "ffmpeg not found (voice step, --audio and contact sheets): brew install ffmpeg / sudo apt install ffmpeg, or set FFMPEG"

echo "== npm packages (pinned, package-lock.json) =="
npm ci --no-audit --no-fund
ok "node_modules"

echo "== Chrome =="
C=$(node -e 'import("./tools/chrome.mjs").then(m => console.log(m.findChrome().path || ""))')
if [ -n "$C" ]; then ok "using $C"
else node -e 'import("@remotion/renderer").then(m => m.ensureBrowser()).catch(e => { console.error(e.message); process.exit(1); })' && ok "Remotion's Chrome Headless Shell (no installed Chrome found)"; fi

echo "== Claude Code skill =="
if [ "$SCOPE" = project ]; then DEST="$PWD/../.claude/skills/kit3d-engine"; else DEST="$HOME/.claude/skills/kit3d-engine"; fi
mkdir -p "$DEST"
sed "s#{{ENGINE_DIR}}#$HERE#g" SKILL.md > "$DEST/SKILL.md"
ok "SKILL.md -> $DEST"

echo
echo "Next: node $(basename "$HERE")/doctor.mjs"
echo "Voice step needs an ElevenLabs key: export ELEVENLABS_API_KEY=... (or copy .env.example to .env). It is never printed."
