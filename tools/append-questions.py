# Appends bilingual (es + ca) questions to data/questions/{es,ca}/<cat>.json.
# Usage: python3 tools/append-questions.py . tools/new-questions/<file>.py   (items.py defines CAT and ITEMS)
# Item: (difficulty, image|None, es_question, [es_correct, w, w, w], es_expl, ca_question, [ca_correct, w, w, w], ca_expl)
import json, sys, hashlib, importlib.util, os
repo, src = sys.argv[1], sys.argv[2]
spec = importlib.util.spec_from_file_location('items', src); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
PREFIX = {'geography':'geo','sports':'dep','film':'cin','science':'cie','history':'his','music':'mus','math':'mat','general':'cul'}
cat = mod.CAT
paths = {l: os.path.join(repo, f'data/questions/{l}/{cat}.json') for l in ('es', 'ca')}
data = {l: json.load(open(p)) for l, p in paths.items()}
have = {(q['question'], q.get('image')) for q in data['es']['questions']}
n = max(int(q['id'].split('-')[1]) for q in data['es']['questions'])
added = 0
for diff, image, eq, ea, ee, cq, caa, ce in mod.ITEMS:
    if (eq, image) in have: continue
    assert len(ea) == 4 and len(caa) == 4 and len(set(ea)) == 4 and len(set(caa)) == 4, eq
    n += 1; added += 1
    pos = int(hashlib.md5((eq + (image or '')).encode()).hexdigest(), 16) % 4
    for lang, q, ans, ex in (('es', eq, ea, ee), ('ca', cq, caa, ce)):
        a = ans[1:]; a.insert(pos, ans[0])
        item = {'id': f'{PREFIX[cat]}-{n:03d}', 'category': cat, 'difficulty': diff, 'lang': lang,
                'question': q, 'answers': a, 'correct': pos, 'explanation': ex}
        if image: item['image'] = image
        data[lang]['questions'].append(item)
for l, p in paths.items():
    with open(p, 'w', encoding='utf-8') as f:
        json.dump(data[l], f, ensure_ascii=False, indent=1); f.write('\n')
print(cat, 'added', added, 'total', len(data['es']['questions']))
