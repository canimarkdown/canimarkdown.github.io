import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { findProblems, loadData } from '../src/data.js';

const features = [{ id: 'bold', name: 'Bold', example: '**text**' }];
const goodApp = {
  id: 'demo',
  name: 'Demo',
  kind: 'chat',
  checked: '2026-12-27',
  proofs: { docs: 'https://example.com' },
  features: { bold: { support: 'yes', proof: 'docs' } },
};
const problemsWith = change => findProblems({ features, apps: [{ ...goodApp, ...change }] });

test('the data in this repo has no problems', () => {
  assert.deepEqual(findProblems(loadData(fileURLToPath(new URL('../data', import.meta.url)))), []);
});

test('accepts a correct app', () => assert.deepEqual(problemsWith({}), []));

const mistakes = {
  'an unknown kind': { kind: 'game' },
  'a missing name': { name: '' },
  'a wrong date': { checked: '27/12/2026' },
  'a proof that is not a link': { proofs: { docs: 'I tried it' } },
  'an unknown feature': { features: { bolt: { support: 'yes', proof: 'docs' } } },
  'an unknown support value': { features: { bold: { support: 'maybe', proof: 'docs' } } },
  '"other" without the text to write': { features: { bold: { support: 'other', proof: 'docs' } } },
  'an answer without proof': { features: { bold: { support: 'yes' } } },
};

for (const [name, change] of Object.entries(mistakes)) {
  test(`reports ${name}`, () => {
    const problems = problemsWith(change);
    assert.equal(problems.length, 1);
    assert.match(problems[0], /^demo\.json: /);
  });
}
