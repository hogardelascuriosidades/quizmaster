// Catalan: same interface keys as Spanish and a complete, valid translation of every question.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { validateQuestion } from '../js/engine/questions.js';

const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));

function keys(obj, prefix = '') {
  return Object.entries(obj).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));
}
const placeholders = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

test('ca.json has exactly the same keys and placeholders as es.json', () => {
  const es = read('i18n/es.json');
  const ca = read('i18n/ca.json');
  assert.deepEqual(keys(ca).sort(), keys(es).sort());
  const get = (o, k) => k.split('.').reduce((x, p) => x[p], o);
  for (const k of keys(es)) assert.equal(placeholders(get(ca, k)), placeholders(get(es, k)), k);
});

test('every Spanish question has a valid Catalan version with the same answer', () => {
  const files = readdirSync(new URL('../data/questions/es/', import.meta.url));
  for (const f of files) {
    const es = read(`data/questions/es/${f}`).questions;
    const ca = read(`data/questions/ca/${f}`).questions;
    assert.equal(ca.length, es.length, f);
    es.forEach((q, i) => {
      const c = ca[i];
      assert.equal(c.id, q.id);
      assert.equal(c.lang, 'ca', c.id);
      assert.deepEqual(validateQuestion(c), [], c.id);
      for (const k of ['category', 'difficulty', 'correct', 'image']) assert.equal(c[k], q[k], `${c.id} ${k}`);
      assert.notEqual(c.question, q.question, `${c.id} looks untranslated`);
      // Pure numbers must stay identical, so the right answer is the same in both languages.
      q.answers.forEach((a, j) => { if (/^[\d.,\s/°%€²−-]+$/.test(a)) assert.equal(c.answers[j], a, `${c.id} answer ${j}`); });
    });
  }
});
