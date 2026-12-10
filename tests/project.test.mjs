// Project integrity: offline file list, translations, and links between files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), 'utf8');

function walk(dir) {
  return readdirSync(join(root, dir)).flatMap((f) => {
    const p = `${dir}/${f}`;
    return statSync(join(root, p)).isDirectory() ? walk(p) : [p];
  });
}

const appFiles = [
  'index.html', 'manifest.webmanifest',
  ...walk('css'), ...walk('js'), ...walk('i18n'), ...walk('data'),
  ...walk('assets/fonts').filter((f) => f.endsWith('.woff2')),
  ...walk('assets/icons').filter((f) => f.endsWith('.png')),
  ...walk('assets/q'),
];

test('service worker caches every app file (for offline play)', () => {
  const sw = read('sw.js');
  const listed = [...sw.matchAll(/^\s+'([^']+)',$/gm)].map((m) => m[1]).filter((p) => p !== './');
  for (const f of appFiles) assert.ok(listed.includes(f), `sw.js is missing ${f}`);
  for (const f of listed) assert.ok(existsSync(join(root, f)), `sw.js lists a file that does not exist: ${f}`);
});

test('index.html and manifest point to files that exist', () => {
  const html = read('index.html');
  for (const m of html.matchAll(/(?:href|src)="([^"#:]+)"/g)) assert.ok(existsSync(join(root, m[1])), m[1]);
  const man = JSON.parse(read('manifest.webmanifest'));
  for (const i of man.icons) assert.ok(existsSync(join(root, i.src)), i.src);
});

test('every relative import resolves to a file', () => {
  for (const f of walk('js')) {
    const src = read(f);
    for (const m of src.matchAll(/from '(\.[^']+)'/g)) {
      const target = join(root, f, '..', m[1]);
      assert.ok(existsSync(target), `${f} imports missing ${m[1]}`);
    }
  }
});

const es = JSON.parse(read('i18n/es.json'));
const has = (key) => key.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), es) !== undefined;

test('every fixed translation key used in the code exists in es.json', () => {
  const missing = [];
  for (const f of walk('js')) {
    const code = read(f).replace(/^\s*\/\/.*$/gm, '');
    for (const m of code.matchAll(/\bt\('([a-zA-Z0-9_.]+)'/g)) if (!has(m[1])) missing.push(`${f}: ${m[1]}`);
  }
  assert.deepEqual(missing, []);
});

test('translations exist for every mode, category, achievement and unlockable', async () => {
  await import('./setup.mjs');
  const { MODE_ORDER } = await import('../js/modes/index.js');
  const { CATEGORY_IDS, DIFFICULTIES } = await import('../js/engine/questions.js');
  const { ACHIEVEMENTS } = await import('../js/progression/achievements.js');
  const { CATALOG } = await import('../js/progression/unlockables.js');
  const keys = [
    ...MODE_ORDER.flatMap((m) => [`modes.${m}.name`, `modes.${m}.desc`]),
    ...CATEGORY_IDS.map((c) => `categories.${c}`),
    ...['any', ...DIFFICULTIES].map((d) => `difficulty.${d}`),
    ...ACHIEVEMENTS.flatMap((a) => [`achievements.${a.id}.name`, `achievements.${a.id}.desc`]),
    ...Object.values(CATALOG).flat().map((i) => i.name),
    ...['none', 'bronze', 'silver', 'gold'].map((m) => `medal.${m}`),
    ...['perfect', 'great', 'good', 'keep'].map((k) => `results.titles.${k}`),
  ];
  assert.deepEqual(keys.filter((k) => !has(k)), []);
});

test('no interface text is hard-coded in screens (Spanish words outside i18n)', () => {
  const suspicious = [];
  for (const f of walk('js/screens')) {
    const src = read(f).replace(/\/\/.*$/gm, '');
    for (const m of src.matchAll(/>([A-ZÁÉÍÓÚÑ][a-záéíóúñ]{3,}(?: [a-záéíóúñ]+)*)</g)) suspicious.push(`${f}: ${m[1]}`);
  }
  assert.deepEqual(suspicious, []);
});
