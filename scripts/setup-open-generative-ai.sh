#!/usr/bin/env bash
# Pasang Open Generative AI (versi web) di komputer sendiri, terpisah dari repo ini.
# - Commit dikunci ke versi yang sudah dicek; submodule ikut terkunci oleh commit itu.
# - Lockfile diganti dengan versi yang sudah di-patch (Next.js 15.5.31).
# - --ignore-scripts: skrip instalasi paket tidak dijalankan, Electron tidak diunduh.
set -euo pipefail
cd "$(dirname "$0")/.."

REPO="https://github.com/Anil-matcha/Open-Generative-AI.git"
COMMIT="365eeb82bc68480c1a9216faf8b2d58b14edad7f"
DIR="$PWD/tools/open-generative-ai"
LOCK="$PWD/scripts/open-generative-ai/package-lock.json"

if [ ! -d "$DIR/.git" ]; then
  mkdir -p "$DIR"
  git -C "$DIR" init -q
  git -C "$DIR" remote add origin "$REPO"
fi
cd "$DIR"
git fetch -q --depth 1 origin "$COMMIT"
# Kembalikan hanya lockfile yang kita ganti; perubahan lain tidak ditimpa diam-diam.
if git rev-parse -q --verify HEAD >/dev/null; then git checkout -q -- package-lock.json; fi
git -c advice.detachedHead=false checkout -q "$COMMIT"
git submodule update --init --depth 1
cp "$LOCK" package-lock.json

npm ci --ignore-scripts --no-audit --no-fund
npm run build:packages
npm run build

echo "Selesai. Jalankan: npm run studio"
echo "Lalu buka: http://localhost:3000"
