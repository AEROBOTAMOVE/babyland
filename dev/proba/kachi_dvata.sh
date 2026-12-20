#!/bin/bash
# КАЧВАНЕ НА БЕЙБИ ЛЕНД НА ДВАТА АДРЕСА (20.12.2026) — замества изгубения scratchpad/kachi_sverka.sh
#   babyland.aaeromove.workers.dev     (worker „babyland“, kachi.mjs)
#   babylandmama.aaeromove.workers.dev (worker „babylandmama“, wrangler.babylandmama.toml, същата D1)
# Качва HEAD на основното хранилище през работното копие ../babyland_kachi (незаписаното НЕ отива на живо).
# ПУСКАНЕ (от babyland/):  bash dev/proba/kachi_dvata.sh ["низ@js/файл.js" ...]   → низовете се търсят в живите файлове
# 🪤 bash не приема кирилски имена на променливи — тук са на латиница.
# ПЪТ НАЗАД: npx wrangler@4.152.0 rollback (и със -c wrangler.babylandmama.toml за втория), или git revert + пак този скрипт.
set -u
export PATH="/c/Users/User/AppData/Local/Programs/nodejs:$PATH"
OSN="$(cd "$(dirname "$0")/../.." && pwd)"; KACH="$OSN/../babyland_kachi"
HEADSHA=$(git -C "$OSN" rev-parse HEAD); echo "HEAD $HEADSHA"
# 20.12: незаписана промяна в babyland_kachi минава през checkout и отива на живо, без да е в git
#   (така pl-dostap.js от 10.12 стигна до живото). Мръсна папка за качване → стоп, не качвам на сляпо.
git -C "$KACH" diff --quiet HEAD -- . || { echo "🔴 babyland_kachi има незаписани промени:"; git -C "$KACH" diff --stat HEAD | tail -5; exit 1; }
git -C "$KACH" checkout -q --detach "$HEADSHA" || { echo "🔴 checkout"; exit 1; }
cd "$KACH" || exit 1
node build.js --proveri | tail -2
node kachi.mjs </dev/null 2>&1 | tail -4
npx --yes wrangler@4.152.0 deploy -c wrangler.babylandmama.toml </dev/null 2>&1 | grep -E "Deployed|https://|ERROR|✘" | head -4
cd "$OSN" || exit 1
PV=$(grep -o "babyland-v[0-9]*" sw.js | head -1)
for ADR in https://babyland.aaeromove.workers.dev https://babylandmama.aaeromove.workers.dev; do
  sleep 3; ZV=$(curl -s "$ADR/sw.js?x=$RANDOM" | grep -o "babyland-v[0-9]*" | head -1)
  if [ "$ZV" = "$PV" ]; then OK="✅"; else OK="🔴"; fi
  echo "$ADR · живо $ZV · проект $PV $OK"
  for S in "$@"; do N="${S%@*}"; F="${S##*@}"; V=$(grep -o "$F?v=[0-9]*" index.html | head -1); echo "   $F: „$N“ = $(curl -s "$ADR/${V:-$F}&x=$RANDOM" | grep -c -- "$N")"; done
done
node dev/proba/odit_zhivo.js | grep -E "версия|🔴|ОДИТ"
echo "GitHub $(timeout 25 git ls-remote origin main | cut -c1-7) · HEAD $(git rev-parse --short HEAD) — пушът е отделно: git push origin main"
