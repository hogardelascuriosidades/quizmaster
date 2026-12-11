# Replaces existing questions (same id, same position of the right answer) in es/ca/en.
# Usage: python3 tools/replace-questions3.py <file.txt>
# File: blocks separated by a blank line; first line the id, then the three lines used by add-questions3.py.
import json, sys, os, glob
root = os.path.join(os.path.dirname(__file__), '..', 'data', 'questions')
files = {}
def load(lang, qid):
    for p in glob.glob(os.path.join(root, lang, '*.json')):
        if p not in files: files[p] = json.load(open(p, encoding='utf8'))
        for q in files[p]['questions']:
            if q['id'] == qid: return q
    raise SystemExit(f'not found {lang} {qid}')
for b in open(sys.argv[1], encoding='utf8').read().strip().split('\n\n'):
    lines = b.strip().split('\n'); qid = lines[0].strip()
    es = lines[1].split('|'); ca = lines[2].split('|'); en = lines[3].split('|')
    diff = es.pop(0); assert diff in ('easy', 'medium', 'hard')
    for lang, row in (('es', es), ('ca', ca), ('en', en)):
        assert len(row) == 6 and len(set(row[1:5])) == 4, row
        q = load(lang, qid); pos = q['correct']
        a = row[2:5]; a.insert(pos, row[1])
        q.update(difficulty=diff, question=row[0], answers=a, explanation=row[5])
        q.pop('image', None) if len(lines) > 4 and lines[4] == 'noimage' else None
    print('replaced', qid)
for p, d in files.items():
    with open(p, 'w', encoding='utf8') as f: json.dump(d, f, ensure_ascii=False, indent=1); f.write('\n')
