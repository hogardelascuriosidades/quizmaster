// Checks every question in the bank: complete, valid, unique, and balanced.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { validateQuestion, CATEGORY_IDS, DIFFICULTIES } from '../js/engine/questions.js';

const dir = new URL('../data/questions/es/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
const all = files.flatMap((f) => {
  const data = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
  return data.questions.map((q) => ({ ...q, _file: f, _fileCat: data.category }));
});

test('there is one file per category', () => {
  assert.deepEqual(files.map((f) => f.replace('.json', '')).sort(), [...CATEGORY_IDS].sort());
});

test('every question is valid', () => {
  for (const q of all) assert.deepEqual(validateQuestion(q), [], `${q.id}: ${validateQuestion(q).join(', ')}`);
});

test('questions sit in the file of their category and are in Spanish', () => {
  for (const q of all) {
    assert.equal(q.category, q._fileCat, q.id);
    assert.equal(q.lang, 'es', q.id);
  }
});

test('ids are unique', () => {
  const ids = all.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('no repeated question text', () => {
  const norm = all.map((q) => `${q.question.toLowerCase().replace(/[¿?¡!«»"\s]+/g, ' ').trim()}|${q.image || ''}`);
  assert.equal(new Set(norm).size, norm.length);
});

test('every category has at least 40 questions and all three difficulties', () => {
  for (const c of CATEGORY_IDS) {
    const qs = all.filter((q) => q.category === c);
    assert.ok(qs.length >= 40, `${c} has ${qs.length}`);
    for (const d of DIFFICULTIES) assert.ok(qs.some((q) => q.difficulty === d), `${c} lacks ${d}`);
  }
});

test('enough hard questions for Expert mode and 50 for Marathon', () => {
  assert.ok(all.filter((q) => q.difficulty === 'hard').length >= 30);
  assert.ok(all.length >= 50);
});

test('every question image exists', () => {
  for (const q of all.filter((x) => x.image)) {
    assert.ok(readdirSync(new URL('../' + q.image.split('/').slice(0, -1).join('/') + '/', import.meta.url)).includes(q.image.split('/').pop()), `${q.id}: ${q.image}`);
  }
});

test('correct answers are spread over the four positions', () => {
  const counts = [0, 0, 0, 0];
  all.forEach((q) => counts[q.correct]++);
  for (const c of counts) assert.ok(c > all.length * 0.15, `positions: ${counts}`);
});
