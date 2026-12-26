import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { before, test } from 'node:test';

const root = join(import.meta.dirname, '..');
const dist = join(root, 'dist');
const read = path => readFileSync(join(dist, path), 'utf8');

before(() => execFileSync(process.execPath, [join(root, 'src/build.js')]));

test('every local link and file exists', () => {
  const broken = globSync('**/*.html', { cwd: dist }).flatMap(page =>
    [...read(page).matchAll(/(?:href|src)="(\.[^"]*|[\w-]+\/)"/g)]
      .map(([, link]) => link.split('#')[0])
      .filter(link => !existsSync(join(dist, dirname(page), link, link.endsWith('/') ? 'index.html' : '')))
      .map(link => `${page}: ${link}`),
  );
  assert.deepEqual(broken, []);
});

test('the home table shows what to type in Slack for bold', () => {
  const row = read('index.html').match(/<a href="bold\/">.*?<\/tr>/s)[0];
  assert.match(row, /class="other"><code>\*text\*<\/code>/);
});

test('app pages escape HTML in examples', () => {
  assert.match(read('github/index.html'), /&#60;kbd&#62;text/);
  assert.doesNotMatch(read('github/index.html'), /<kbd>/);
});

test('an app page links to its proof', () => {
  assert.ok(read('whatsapp/index.html').includes('href="https://faq.whatsapp.com/539178204879377"'));
});
