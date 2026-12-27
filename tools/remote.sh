#!/bin/zsh -l
# 遠隔での更新用。登録したかぎで暗号化する（合言葉は聞かない）
cd "$(dirname "$0")/.."
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
exec node tools/lock-data.mjs --remote
