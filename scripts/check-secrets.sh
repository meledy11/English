#!/usr/bin/env bash
# 🔐 Проверка на случайно закоммиченные ключи.
# Запуск:  bash scripts/check-secrets.sh            — только текущие файлы
#          bash scripts/check-secrets.sh --history  — ещё и вся история коммитов
# Если найдёт ключ — покажет файл и строку. Такие файлы в репозиторий не идут.
set -e
cd "$(dirname "$0")/.."
RX='(sk-[A-Za-z0-9_-]{20,}|github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|sk-ant-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16})'
BAD=0

if grep -rInE "$RX" --include='*.js' --include='*.json' --include='*.html' --include='*.css' --include='*.md' \
     --exclude-dir=node_modules --exclude-dir=.git . ; then
  echo ""
  echo "❌ Найден ключ в файлах. Уберите его и закоммитьте заново."
  BAD=1
fi

# данные архива (если архив лежит в репозитории) тоже проверяем
for f in data/my-saves.json progress/index.json; do
  [ -f "$f" ] || continue
  if grep -nE "$RX" "$f" >/dev/null 2>&1; then
    echo "❌ Ключ внутри $f — отправку архива нужно остановить."
    BAD=1
  fi
done

if [ "$1" = "--history" ]; then
  echo "… проверяю историю коммитов (может занять несколько секунд)"
  if git log --all -p 2>/dev/null | grep -nE "$RX" | head -5 | grep -q .; then
    echo "❌ Ключ встречается в истории коммитов — нужен новый токен и чистка истории."
    BAD=1
  else
    echo "✅ В истории коммитов ключей нет"
  fi
fi

[ "$BAD" -eq 0 ] || exit 1
echo "✅ Ключей в файлах нет"
