#!/usr/bin/env python3
"""Положить JSON прогресса в progress/ и оставить только 3 последних снимка.

    python3 scripts/save_progress.py english-progress-2026-12-22-1830.json
    python3 scripts/save_progress.py файл.json --push <github_pat>

Скрипт: проверяет файл, копирует его в progress/, пересобирает
progress/index.json и progress/latest.json, удаляет всё кроме 3 newest,
затем (по флагу --push) делает commit и push в origin/main.
"""
import json
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROG = ROOT / 'progress'
KEEP = 3
APP = 'english-cards'


def die(msg):
    print('❌', msg)
    sys.exit(1)


def load(path: Path):
    try:
        payload = json.loads(path.read_text(encoding='utf-8'))
    except Exception as exc:
        die(f'не читается JSON: {exc}')
    if payload.get('app') != APP:
        die(f'это не файл прогресса приложения ({payload.get("app")!r})')
    if not isinstance(payload.get('data'), dict):
        die('в файле нет поля "data"')
    return payload


def snapshot_files():
    return sorted(PROG.glob('progress-*.json'))


def rebuild_index():
    snaps = []
    for f in snapshot_files():
        try:
            p = json.loads(f.read_text(encoding='utf-8'))
        except Exception:
            continue
        snaps.append({
            'file': f.name,
            'savedAt': p.get('savedAt') or '',
            'summary': p.get('summary') or {},
        })
    snaps.sort(key=lambda s: s['savedAt'], reverse=True)
    newest = snaps[0]['file'] if snaps else None
    if newest:
        shutil.copyfile(PROG / newest, PROG / 'latest.json')
    elif (PROG / 'latest.json').exists():
        (PROG / 'latest.json').unlink()

    (PROG / 'index.json').write_text(json.dumps({
        'updatedAt': datetime.now(timezone.utc).isoformat(timespec='seconds'),
        'keep': KEEP,
        'snapshots': snaps,
    }, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    return snaps


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        die('укажи путь к JSON-файлу прогресса')
    src = Path(args[0]).expanduser()
    if not src.exists():
        die(f'файл не найден: {src}')

    push_token = None
    if '--push' in sys.argv:
        i = sys.argv.index('--push')
        push_token = sys.argv[i + 1] if len(sys.argv) > i + 1 else None
        if not push_token:
            die('после --push нужен токен')

    payload = load(src)
    PROG.mkdir(exist_ok=True)

    try:
        stamp = datetime.fromisoformat(str(payload.get('savedAt')).replace('Z', '+00:00'))
    except Exception:
        stamp = datetime.now(timezone.utc)
    name = 'progress-' + stamp.strftime('%Y-%m-%d-%H%M') + '.json'
    target = PROG / name
    target.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    # ротация: оставляем 3 самых новых
    files = snapshot_files()
    files.sort(key=lambda f: f.stat().st_mtime, reverse=True)
    for old in files[KEEP:]:
        old.unlink()
        print('🗑  удалён старый снимок:', old.name)

    snaps = rebuild_index()
    print(f'✅ сохранено: progress/{name}')
    print(f'📚 снимков в гит: {len(snaps)}')
    for s in snaps:
        st = (s['summary'] or {}).get('steps')
        print('   •', s['file'], '·', s['savedAt'], ('· шагов: %s' % st) if st is not None else '')

    if push_token:
        subprocess.run(['git', 'add', 'progress'], cwd=ROOT, check=True)
        subprocess.run(['git', 'commit', '-m', f'progress: снимок {name}'], cwd=ROOT, check=False)
        url = f'https://x-access-token:{push_token}@github.com/meledy11/English.git'
        r = subprocess.run(['git', '-c', 'credential.helper=', 'push', url, 'main'], cwd=ROOT)
        if r.returncode == 0:
            print('🚀 запушено в main')
        else:
            die('push не удался — проверь токен')


if __name__ == '__main__':
    main()
