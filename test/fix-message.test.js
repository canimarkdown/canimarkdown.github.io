import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { loadData } from '../src/data.js';
import { fixMessage } from '../src/fix-message.js';

const { apps } = loadData(fileURLToPath(new URL('../data', import.meta.url)));
const fixFor = (id, text) => fixMessage(text, apps.find(app => app.id === id).features);

test('rewrites bold, italic and strikethrough for WhatsApp', () => {
  assert.equal(fixFor('whatsapp', 'a **b** *c* __d__ _e_ ~~f~~'), 'a *b* _c_ *d* _e_ ~f~');
});

test('rewrites formatting inside formatting', () => {
  assert.equal(fixFor('whatsapp', '***a***'), '_*a*_');
  assert.equal(fixFor('whatsapp', '**a *b* c**'), '*a _b_ c*');
});

test('changes only what the app needs', () => {
  assert.equal(fixFor('notion', '**a** ~~b~~'), '**a** ~b~');
  assert.equal(fixFor('google-docs', '**a ~~b~~**'), '**a ~b~**');
});

test('leaves a message alone when the app reads Markdown', () => {
  const text = '# a\n\n**b** *c* ~~d~~\n\n| **e** |\n| - |\n| *f* |\n';
  assert.equal(fixFor('github', text), text);
});

test('rewrites text in lists, tables, quotes and headings', () => {
  assert.equal(
    fixFor('slack', '## **a**\n\n- **b**\n  - *c*\n\n> **d**\n\n| **e** |\n| - |\n| **f** |'),
    '## *a*\n\n- *b*\n  - _c_\n\n> *d*\n\n| *e* |\n| - |\n| *f* |',
  );
});

test('does not touch code, even when the same text is formatted later', () => {
  assert.equal(fixFor('slack', '`**a**` **a**'), '`**a**` *a*');
  assert.equal(fixFor('slack', '```\n**a**\n```\n\n**a**'), '```\n**a**\n```\n\n*a*');
  assert.equal(fixFor('slack', '- one\n\n  ```\n  **a**\n  ```\n\n  **a**'), '- one\n\n  ```\n  **a**\n  ```\n\n  *a*');
});

test('keeps plain text, spaces and dollar signs', () => {
  const text = '  2 * 3 * 4 = 24\n\n\nTea is $5 and $& too  \n';
  assert.equal(fixFor('whatsapp', text), text);
  assert.equal(fixFor('whatsapp', '**$& $1**'), '*$& $1*');
});
