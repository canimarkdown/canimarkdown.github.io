import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';

export const kinds = { chat: 'Chat', notes: 'Notes and docs', code: 'Code and work' };

const readJson = file => JSON.parse(readFileSync(file, 'utf8'));

export function loadData(dir) {
  const appsDir = join(dir, 'apps');
  const apps = readdirSync(appsDir).map(file => ({
    id: basename(file, '.json'),
    ...readJson(join(appsDir, file)),
  }));
  apps.sort((a, b) => a.name.localeCompare(b.name));
  return { features: readJson(join(dir, 'features.json')), apps };
}

export function findProblems({ features, apps }) {
  const featureIds = new Set(features.map(feature => feature.id));
  return apps.flatMap(app =>
    [...appProblems(app), ...answerProblems(app, featureIds)].map(problem => `${app.id}.json: ${problem}`),
  );
}

function appProblems(app) {
  const problems = [];
  if (!app.name) problems.push('"name" is missing');
  if (!(app.kind in kinds)) problems.push(`"kind" must be one of: ${Object.keys(kinds).join(', ')}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(app.checked)) problems.push('"checked" must be a date like 2026-12-27');
  for (const [name, url] of Object.entries(app.proofs)) {
    if (!url.startsWith('https://')) problems.push(`proof "${name}" must be an https link`);
  }
  return problems;
}

function answerProblems(app, featureIds) {
  return Object.entries(app.features).flatMap(([id, answer]) => {
    const problems = [];
    if (!featureIds.has(id)) problems.push(`"${id}" is not in features.json`);
    if (!['yes', 'no', 'other'].includes(answer.support)) problems.push(`${id}: "support" must be yes, no or other`);
    if ((answer.support === 'other') !== Boolean(answer.write)) problems.push(`${id}: use "write" with "other", and only then`);
    if (!app.proofs[answer.proof]) problems.push(`${id}: "proof" must name one of the links in "proofs"`);
    return problems;
  });
}
