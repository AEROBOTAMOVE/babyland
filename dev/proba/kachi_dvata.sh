#!/bin/bash
# КАЧВАНЕ НА БЕЙБИ ЛЕНД НА ДВАТА АДРЕСА (20.12.2026) — замества изгубения scratchpad/kachi_sverka.sh
#   babyland.aaeromove.workers.dev  (worker „babyland“, kachi.mjs)
#   babylandmama.aaeromove.workers.dev (worker „babylandmama“, wrangler.babylandmama.toml, същата D1)
# Качва HEAD на основното хранилище през работното копие ../babyland_kachi (незаписаното НЕ отива на живо).
# ПУСКАНЕ (от babyland/):  bash dev/proba/kachi_dvata.sh ["низ@js/файл.js" ...]   → низовете се търсят в живите файлове
# ПЪТ НАЗАД: npx wrangler@4.152.0 rollback (и със -c wrangler.babylandmama.toml за втория), или git revert + пак този скрипт.
set -u
export PATH="/c/Users/User/AppData/Local/Programs/nodejs:$PATH"
ОСН="$(cd "$(dirname "$0")/../.." && pwd)"; КАЧ="$ОСН/../babyland_kachi"
HEAD=$(git -C "$ОСН" rev-parse HEAD); echo "HEAD $HEAD"
git -C "$КАЧ" checkout -q --detach "$HEAD" || { echo "🔴 checkout"; exit 1; }
cd "$КАЧ"
node build.js --proveri | tail -2 || exit 1
node kachi.mjs </dev/null 2>&1 | tail -4
npx --yes wrangler@4.152.0 deploy -c wrangler.babylandmama.toml </dev/null 2>&1 | grep -E "Deployed|https://|ERROR|✘" | head -4
cd "$ОСН"
П=$(grep -o "babyland-v[0-9]*" sw.js | head -1)
for А in https://babyland.aaeromove.workers.dev https://babylandmama.aaeromove.workers.dev; do
  sleep 3; Ж=$(curl -s "$А/sw.js?x=$RANDOM" | grep -o "babyland-v[0-9]*" | head -1)
  echo "$А · живо $Ж · проект $П $([ "$Ж" = "$П" ] && echo ✅ || echo 🔴)"
  for С in "$@"; do Н="${С%@*}"; Ф="${С##*@}"; v=$(grep -o "$Ф?v=[0-9]*" index.html | head -1); echo "   $Ф: „$Н“ = $(curl -s "$А/${v:-$Ф}&x=$RANDOM" | grep -c -- "$Н")"; done
done
node dev/proba/odit_zhivo.js | grep -E "версия|🔴|ОДИТ"
echo "GitHub $(timeout 25 git ls-remote origin main | cut -c1-7) · HEAD $(git rev-parse --short HEAD) — пушът е отделно: git push origin main"
