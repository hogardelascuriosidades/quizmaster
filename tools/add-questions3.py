# Adds trilingual questions (es, ca, en) to data/questions/{es,ca,en}/<cat>.json.
# Usage: python3 tools/add-questions3.py <cat> <file.txt> [--write]
# File: blocks separated by a blank line, three lines each (correct answer first):
#   difficulty|es question|correct|wrong|wrong|wrong|es explanation
#   ca question|correct|wrong|wrong|wrong|ca explanation
#   en question|correct|wrong|wrong|wrong|en explanation
# Without --write it only checks and reports possible duplicates.
# Options: --prefix=xxx (id prefix for a new, empty category), --also=cat1,cat2 (also check those categories for duplicates).
import json, sys, hashlib, os, re, unicodedata
cat, src = sys.argv[1], sys.argv[2]
write = '--write' in sys.argv
root = os.path.join(os.path.dirname(__file__), '..', 'data', 'questions')
data = {l: json.load(open(os.path.join(root, l, f'{cat}.json'), encoding='utf8')) for l in ('es', 'ca', 'en')}
opt = dict(a[2:].split('=', 1) for a in sys.argv[3:] if a.startswith('--') and '=' in a)
qs0 = data['es']['questions']
prefix = qs0[0]['id'].split('-')[0] if qs0 else opt['prefix']  # --prefix=xxx for a new, empty category
n = max((int(q['id'].split('-')[1]) for q in qs0), default=0)

def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')
STOP = set('el la los las de del que en un una y a por con es se al cual cuál qué que quien quién como cómo cuantos cuántos cuántas cuantas este esta su sus lo más mas fue son has ha'.split())
def words(s): return {w for w in re.findall(r'\w+', norm(s)) if w not in STOP and len(w) > 2}
existing = [(q['question'], q['answers'][q['correct']]) for q in data['es']['questions']]
for other in filter(None, opt.get('also', '').split(',')):  # --also=general,film also checks other categories
    existing += [(q['question'], q['answers'][q['correct']]) for q in json.load(open(os.path.join(root, 'es', f'{other}.json'), encoding='utf8'))['questions']]
isnum = lambda s: re.fullmatch(r'[\d\s.,×/:%+\-−=²³°€]+', s) is not None

blocks = [b.strip().split('\n') for b in open(src, encoding='utf8').read().strip().split('\n\n')]
new, warn = [], 0
for b in blocks:
    assert len(b) == 3, b
    es = b[0].split('|'); ca = b[1].split('|'); en = b[2].split('|')
    assert len(es) == 7 and len(ca) == 6 and len(en) == 6, b
    diff = es.pop(0)
    assert diff in ('easy', 'medium', 'hard'), b
    for row in (es, ca, en):
        assert len(set(row[1:5])) == 4, row
    for i in range(1, 5):
        if isnum(es[i]):
            for row in (ca, en): assert re.sub(r'\D', '', row[i]) == re.sub(r'\D', '', es[i]), (es, row)
    w = words(es[0])
    for q, a in existing + [(x[1][0], x[1][1]) for x in new]:
        sim = len(w & words(q)) / max(1, len(w | words(q)))
        if norm(a) == norm(es[1]) and sim > 0.25 or sim > 0.55:
            print(f'  ? {es[0]}  ~  {q} [{a}]'); warn += 1
    new.append((diff, es, ca, en))

print(cat, 'new', len(new), 'possible duplicates', warn)
if write:
    for diff, es, ca, en in new:
        n += 1
        pos = int(hashlib.md5(es[0].encode()).hexdigest(), 16) % 4
        for lang, row in (('es', es), ('ca', ca), ('en', en)):
            a = row[2:5]; a.insert(pos, row[1])
            data[lang]['questions'].append({'id': f'{prefix}-{n:03d}', 'category': cat, 'difficulty': diff, 'lang': lang,
                'question': row[0], 'answers': a, 'correct': pos, 'explanation': row[5]})
    for l in data:
        with open(os.path.join(root, l, f'{cat}.json'), 'w', encoding='utf8') as f:
            json.dump(data[l], f, ensure_ascii=False, indent=1); f.write('\n')
    print('written, total', len(data['es']['questions']))
