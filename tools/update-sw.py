# Rewrites the PRECACHE list in sw.js with every file the app needs offline.
# Run from the repo root: python3 tools/update-sw.py
import os, re

def walk(d, ext=None):
    out = []
    for base, _, files in os.walk(d):
        for f in sorted(files):
            p = os.path.join(base, f).replace(os.sep, '/')
            if ext is None or p.endswith(ext): out.append(p)
    return sorted(out)

files = ['./', 'index.html', 'manifest.webmanifest'] + walk('css') + walk('js') + walk('i18n') + walk('data') \
    + walk('assets/fonts', '.woff2') + walk('assets/icons', '.png') + walk('assets/q')
block = 'const PRECACHE = [\n' + ''.join(f"  '{f}',\n" for f in files) + '];'
sw = open('sw.js').read()
sw = re.sub(r'const PRECACHE = \[.*?\];', block, sw, flags=re.S)
open('sw.js', 'w').write(sw)
print(len(files), 'files listed')
