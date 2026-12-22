"""S5: production-деплой dist/ в проект Vercel sakinah-s5.
Запуск: python3 scripts/vercel-deploy-sha.py sakinah-s5 dist --expect "S5 · Үйлөнүү тоюна чакыруу"

Обёртка над vercel-production-deploy.py: файлы загружаются заранее через POST /v2/files
(по SHA1), в деплой передаются ссылки {file, sha, size} — обходит лимит 10 МБ тела запроса.
Остальная логика (READY, promote, проверки, откат) — без изменений из vercel-deploy-tools."""
import os, sys, hashlib, urllib.request
TOOLS = os.path.expanduser('~/vercel-deploy-tools')
sys.path.insert(0, TOOLS)
import vercel_common as vc
import importlib.util
spec = importlib.util.spec_from_file_location('vpd', os.path.join(TOOLS, 'vercel-production-deploy.py'))
vpd = importlib.util.module_from_spec(spec); spec.loader.exec_module(vpd)

TEAM = None
def collect_sha(folder):
    out = []
    for root, dirs, files in os.walk(folder):
        dirs[:] = [d for d in dirs if d not in ('.git', '.vercel')]
        for f in files:
            p = os.path.join(root, f); data = open(p, 'rb').read()
            sha = hashlib.sha1(data).hexdigest()
            req = urllib.request.Request(f'https://api.vercel.com/v2/files?teamId={TEAM}', data=data, method='POST',
                headers={'Content-Type': 'application/octet-stream', 'x-vercel-digest': sha, 'Content-Length': str(len(data))})
            with urllib.request.urlopen(req, timeout=300) as r:
                if r.status not in (200, 201): sys.exit(f'upload {p}: HTTP {r.status}')
            out.append({'file': os.path.relpath(p, folder).replace(os.sep, '/'), 'sha': sha, 'size': len(data)})
    print(f'Загружено по SHA: {len(out)} файлов, {sum(x["size"] for x in out)/1048576:.1f} МБ')
    return out

proj = vc.get_project(sys.argv[1]); TEAM = proj['accountId']
vpd.collect_files = collect_sha
vpd.main()
