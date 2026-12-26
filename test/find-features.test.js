import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findFeatures } from '../src/find-features.js';
import { fileURLToPath } from 'node:url';
import { loadData } from '../src/data.js';

const { features } = loadData(fileURLToPath(new URL('../data', import.meta.url)));
const ids = markdown => [...findFeatures(markdown).keys()].sort();

for (const { id, example } of features) {
  test(`finds the ${id} example`, () => assert.ok(ids(example).includes(id)));
}

test('finds nothing in plain text', () => {
  assert.deepEqual(ids('Tea costs $5 and coffee $10. See https://example.com or 2 * 3.'), []);
});

test('ignores Markdown inside code', () => {
  assert.deepEqual(ids('Type `**bold** $x$ ||a||` here'), ['inline-code']);
  assert.deepEqual(ids('```\n# text\n||a||\n```'), ['code-block']);
});

test('finds features inside tables and lists', () => {
  assert.deepEqual(ids('| a |\n| - |\n| **b** |'), ['bold', 'table']);
  assert.deepEqual(ids('1. ~~a~~'), ['numbered-list', 'strikethrough']);
});

test('does not count a task list as a bulleted list', () => {
  assert.deepEqual(ids('- [ ] a\n- [x] b'), ['task-list']);
});

test('tells alerts and spoilers from quotes', () => {
  assert.deepEqual(ids('> [!TIP]\n> text'), ['alert']);
  assert.deepEqual(ids('>! text'), ['spoiler']);
  assert.deepEqual(ids('> text'), ['blockquote']);
});

test('keeps the first match as the sample', () => {
  assert.equal(findFeatures('**one** and **two**').get('bold'), '**one**');
});
