"""Revisa archivos del índice de Git, incluidas versiones distintas de las de disco."""
from pathlib import PurePosixPath
import re
import subprocess

ALLOWED = {
    '.gitignore', '.github/workflows/tests.yml', 'README.md', 'WEB.md',
    'docs/CASE-STUDY.md', 'docs/QA.md', 'docs/architecture.svg',
    'app.py', 'conditions.py', 'check_public.py', 'test_demo.py', 'test_web.py',
    'test_simulation.mjs', 'static/index.html', 'static/style.css', 'static/app.js',
    'web/index.html', 'web/board.css', 'web/board.js', 'web/data.js', 'web/rules.js',
    'web/guide.js', 'web/simulation.js',
}
FLAG = re.compile(
    r'/(?:(?:home|Users)/[^/\s]+/)|[A-Za-z]:\\Users\\|'
    r'(?i:bearer\s+[a-z0-9._-]{16,}|-----BEGIN [A-Z ]*PRIVATE KEY|'
    r'(?:gh[pousr]_|github_pat_|sk-proj-|GOCSPX-|ya29\.)[a-z0-9_-]{10,})|'
    r'[\w.+-]+@(?!example\.invalid\b)[\w.-]+\.[a-zA-Z]{2,}'
)


def git(*args):
    return subprocess.check_output(['git', *args])


def main():
    entries = git('ls-files', '--stage', '-z').decode().split('\0')
    seen = set()
    for item in filter(None, entries):
        meta, name = item.split('\t', 1)
        mode, sha, stage = meta.split()
        if name not in ALLOWED or mode not in {'100644', '100755'} or stage != '0':
            raise SystemExit(f'Revisar ruta, modo o conflicto de Git en {name}')
        data = git('cat-file', 'blob', sha)
        if len(data) > 150_000 or b'\0' in data or FLAG.search(data.decode()):
            raise SystemExit(f'Revisar contenido de {name}')
        if PurePosixPath(name).parts[0] == 'web' and re.search(
            rb'\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon|eval)\s*\(|\.innerHTML\s*=', data
        ):
            raise SystemExit(f'Revisar red o inserción de HTML en {name}')
        seen.add(name)
    if seen != ALLOWED:
        raise SystemExit(f'Faltan archivos previstos: {sorted(ALLOWED - seen)}')
    print(f'{len(seen)} archivos verificados en el índice.')


if __name__ == '__main__':
    main()
