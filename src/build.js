import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findProblems, loadData } from './data.js';
import { appPage, featurePage, homePage } from './pages.js';

const root = join(import.meta.dirname, '..');
const dist = join(root, 'dist');

const data = loadData(join(root, 'data'));
const problems = findProblems(data);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

const pages = {
  'index.html': homePage(data),
  ...Object.fromEntries(data.features.map(feature => [`${feature.id}/index.html`, featurePage(feature, data)])),
  ...Object.fromEntries(data.apps.map(app => [`${app.id}/index.html`, appPage(app, data)])),
};

rmSync(dist, { recursive: true, force: true });
for (const [path, html] of Object.entries(pages)) {
  mkdirSync(dirname(join(dist, path)), { recursive: true });
  writeFileSync(join(dist, path), html);
}

for (const file of ['style.css', 'check.js', 'find-features.js', 'fix-message.js', 'share.png', 'fonts']) {
  cpSync(join(root, 'src', file), join(dist, file), { recursive: true });
}
cpSync(fileURLToPath(import.meta.resolve('marked')), join(dist, 'marked.js'));

console.log(`Built ${Object.keys(pages).length} pages in dist`);
