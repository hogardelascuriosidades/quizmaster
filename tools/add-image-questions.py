# Adds trilingual image questions. Usage: python3 tools/add-image-questions.py <items.py> [--write]
# items.py defines CAT and ITEMS = [(difficulty, image, (es_q, [correct, w, w, w], es_expl), (ca...), (en...)), ...]
import json, sys, hashlib, os, runpy, re
mod = runpy.run_path(sys.argv[1]); cat = mod['CAT']; items = mod['ITEMS']
write = '--write' in sys.argv
base = os.path.join(os.path.dirname(__file__), '..')
root = os.path.join(base, 'data', 'questions')
data = {l: json.load(open(os.path.join(root, l, f'{cat}.json'), encoding='utf8')) for l in ('es', 'ca', 'en')}
qs = data['es']['questions']; prefix = qs[0]['id'].split('-')[0]
n = max(int(q['id'].split('-')[1]) for q in qs)
used = {q.get('image') for q in qs}
for it in items:
    diff, img = it[0], it[1]
    assert diff in ('easy', 'medium', 'hard') and re.fullmatch(r'assets/q/[\w/-]+\.svg', img), it
    assert os.path.exists(os.path.join(base, img)), img
    assert img not in used, ('image already used', img); used.add(img)
    for q, ans, ex in it[2:5]:
        assert len(ans) == 4 and len(set(ans)) == 4 and q and ex, it
print(cat, 'new image questions', len(items))
if write:
    for it in items:
        n += 1
        pos = int(hashlib.md5((it[2][0] + it[1]).encode()).hexdigest(), 16) % 4
        for lang, (q, ans, ex) in zip(('es', 'ca', 'en'), it[2:5]):
            a = list(ans[1:]); a.insert(pos, ans[0])
            data[lang]['questions'].append({'id': f'{prefix}-{n:03d}', 'category': cat, 'difficulty': it[0], 'lang': lang,
                'question': q, 'answers': a, 'correct': pos, 'explanation': ex, 'image': it[1]})
    for l in data:
        with open(os.path.join(root, l, f'{cat}.json'), 'w', encoding='utf8') as f:
            json.dump(data[l], f, ensure_ascii=False, indent=1); f.write('\n')
    print('written, total', len(data['es']['questions']))
