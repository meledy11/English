#!/usr/bin/env bash
# 🔐 Проверка на случайно закоммиченные ключи.
# Запуск:  bash scripts/check-secrets.sh
# Если найдёт ключ — покажет файл и строку. Такие файлы в репозиторий не идут.
set -e
cd "$(dirname "$0")/.."
RX='(sk-[A-Za-z0-9_-]{20,}|github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|sk-ant-[A-Za-z0-9_-]{20,})'
if grep -rInE "$RX" --include='*.js' --include='*.json' --include='*.html' --include='*.css' --include='*.md' . ; then
  echo ""
  echo "❌ Найден ключ. Уберите его из файла и закоммитьте заново."
  exit 1
fi
echo "✅ Ключей в файлах нет"
