#!/usr/bin/env bash
# Jalankan studio hanya untuk komputer ini (127.0.0.1), tidak terbuka ke jaringan.
set -euo pipefail
cd "$(dirname "$0")/../tools/open-generative-ai" 2>/dev/null || {
  echo "Belum terpasang. Jalankan dulu: npm run studio:setup" >&2
  exit 1
}
export NEXT_TELEMETRY_DISABLED=1
exec ./node_modules/.bin/next start -H 127.0.0.1 -p "${PORT:-3000}"
