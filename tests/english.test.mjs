// English: same interface keys as Spanish and a complete, valid translation of every question.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { validateQuestion } from '../js/engine/questions.js';

const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));

function keys(obj, prefix = '') {
  return Object.entries(obj).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));
}
const placeholders = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

test('en.json has exactly the same keys and placeholders as es.json', () => {
  const es = read('i18n/es.json');
  const en = read('i18n/en.json');
  assert.deepEqual(keys(en).sort(), keys(es).sort());
  const get = (o, k) => k.split('.').reduce((x, p) => x[p], o);
  for (const k of keys(es)) assert.equal(placeholders(get(en, k)), placeholders(get(es, k)), k);
});

test('every Spanish question has a valid English version with the same answer', () => {
  const files = readdirSync(new URL('../data/questions/es/', import.meta.url));
  for (const f of files) {
    const es = read(`data/questions/es/${f}`).questions;
    const en = read(`data/questions/en/${f}`).questions;
    assert.equal(en.length, es.length, f);
    es.forEach((q, i) => {
      const e = en[i];
      assert.equal(e.id, q.id);
      assert.equal(e.lang, 'en', e.id);
      assert.deepEqual(validateQuestion(e), [], e.id);
      for (const k of ['category', 'difficulty', 'correct', 'image']) assert.equal(e[k], q[k], `${e.id} ${k}`);
      assert.notEqual(e.question, q.question, `${e.id} looks untranslated`);
      // Numbers keep the same digits (only the separators change: 1.000 → 1,000).
      q.answers.forEach((a, j) => {
        if (/^[\d.,\s/°%€²−-]+$/.test(a)) assert.equal(e.answers[j].replace(/\D/g, ''), a.replace(/\D/g, ''), `${e.id} answer ${j}`);
      });
    });
  }
});
