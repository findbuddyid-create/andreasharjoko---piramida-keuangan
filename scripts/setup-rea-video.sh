#!/usr/bin/env bash
# Pasang rea-video (https://github.com/JuneYaooo/rea-video): CLI + skill untuk Claude Code.
# Versi dikunci ke commit yang sudah dites; ganti REF untuk memperbarui.
set -euo pipefail
REF=eff2aba29565c195d8f03ffad41f097af69e1d46
DIR="$HOME/.local/share/rea-video/repo"

if [ ! -d "$DIR/.git" ]; then
  git init -q "$DIR"
  git -C "$DIR" remote add origin https://github.com/JuneYaooo/rea-video.git
fi
git -C "$DIR" fetch -q --depth 1 origin "$REF"
git -C "$DIR" checkout -q "$REF"

mkdir -p "$HOME/.claude"
bash "$DIR/scripts/install_skill.sh"
