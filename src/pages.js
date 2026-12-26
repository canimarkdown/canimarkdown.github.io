import { readFileSync } from 'node:fs';
import { kinds } from './data.js';

const { homepage, repository } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
const repo = repository.replace('github:', 'https://github.com/');

const escape = text => String(text).replace(/[&<>"]/g, char => `&#${char.charCodeAt()};`);
const code = text => `<code>${escape(text)}</code>`;
const short = feature => feature.short ?? feature.example.split('\n')[0];

const groups = [
  ['yes', 'Works as written'],
  ['other', 'Needs different text'],
  ['no', 'Does not work'],
  [undefined, 'Not tested yet'],
];

function layout({ title, description, path = '', body }) {
  const up = path ? '../' : './';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:image" content="${homepage}/share.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${homepage}/${path}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ctext y='14' font-size='17' font-family='monospace' font-weight='700' fill='%23197a45'%3E%23%3C/text%3E%3C/svg%3E">
<link rel="preload" href="${up}fonts/atkinson-hyperlegible-next.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}style.css">
</head>
<body>
<header class="site">
<a class="name" href="${up}">Can I Markdown</a>
<nav><a href="${up}#table">All apps</a> <a href="${repo}">GitHub</a></nav>
</header>
<main>
${body}
</main>
</body>
</html>
`;
}

export function homePage({ features, apps }) {
  const answered = apps.reduce((sum, app) => sum + Object.keys(app.features).length, 0);
  return layout({
    title: 'Can I Markdown',
    description: 'Paste text from ChatGPT or Claude and get a version that looks right in WhatsApp, Slack and other apps.',
    body: `<h1>Clean up AI text before you paste it</h1>
<p>ChatGPT writes bold as ${code('**text**')}. WhatsApp and Slack want ${code('*text*')}. Paste your message, pick the app, and copy the fixed version.</p>
${fixer({ features, apps })}
<h2 id="table">What works where</h2>
<p>A coloured cell with code shows what to type in that app instead. Pick a feature or an app to see the proof.</p>
${matrix({ features, apps })}
<p>${answered} of ${features.length * apps.length} answers have proof so far. A question mark means nobody has tested it. <a href="${repo}/blob/main/CONTRIBUTING.md">Test one and add it.</a></p>`,
  });
}

function fixer({ features, apps }) {
  const data = {
    names: Object.fromEntries(features.map(feature => [feature.id, feature.name])),
    apps: Object.fromEntries(apps.map(app => [app.id, { name: app.name, note: app.note, features: app.features }])),
  };
  const choices = Object.keys(kinds).flatMap(kind => apps.filter(app => app.kind === kind)).map(app =>
    `<label><input type="radio" name="app" value="${app.id}"${app.id === 'whatsapp' ? ' checked' : ''}><span>${app.name}</span></label>`);

  return `<form id="fixer" autocomplete="off">
<fieldset class="apps"><legend>Where will you paste it?</legend>
${choices.join('\n')}
</fieldset>
<div class="messages">
<div>
<label for="message">Your message</label>
<textarea id="message" rows="9" spellcheck="false">${escape(sample)}</textarea>
</div>
<div>
<label for="fixed" id="fixed-label">Copy this</label>
<textarea id="fixed" rows="9" readonly></textarea>
<button type="button" id="copy">Copy</button>
</div>
</div>
<p>Your message stays in this browser tab.</p>
<div id="report"></div>
<noscript><p>Fixing a message needs JavaScript. The table below works without it.</p></noscript>
</form>
<script type="application/json" id="data">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>
<script type="importmap">{ "imports": { "marked": "./marked.js" } }</script>
<script type="module" src="./check.js"></script>`;
}

const sample = `Hi! The train leaves at **9:40**.

Please bring:
- **your ticket**
- *something to eat*

~~Meet at gate 2~~ Meet at gate 5
`;

function matrix({ features, apps }) {
  const filters = Object.entries(kinds).map(([id, name]) =>
    `<label><input type="radio" name="kind" value="${id}"${id === 'chat' ? ' checked' : ''}>${name}</label>`);
  const heads = apps.map(app => `<th scope="col" data-kind="${app.kind}"><a href="${app.id}/">${app.name}</a></th>`);
  const rows = features.map(feature => `<tr>
<th scope="row"><a href="${feature.id}/">${feature.name}</a>${code(short(feature))}</th>
${apps.map(app => cell(app, app.features[feature.id])).join('\n')}
</tr>`);

  return `<fieldset class="filters"><legend>Show</legend>
${filters.join('\n')}
<label><input type="radio" name="kind" value="all">All ${apps.length} apps</label>
</fieldset>
<div class="scroll" tabindex="0" role="region" aria-label="Markdown support by app">
<table class="matrix">
<thead><tr><th scope="col">Feature</th>${heads.join('')}</tr></thead>
<tbody>
${rows.join('\n')}
</tbody>
</table>
</div>`;
}

function cell(app, answer) {
  if (!answer) return `<td data-kind="${app.kind}" class="unknown"><span title="Not tested yet">?</span></td>`;
  const text = { yes: 'Yes', no: 'No', other: answer.write && code(answer.write) }[answer.support];
  return `<td data-kind="${app.kind}" class="${answer.support}">${text}</td>`;
}

export function featurePage(feature, { apps }) {
  const entries = apps.map(app => ({ id: app.id, name: app.name, app, answer: app.features[feature.id] }));
  return layout({
    title: `${feature.name} in Markdown: where it works`,
    description: `See which of ${apps.length} apps support this Markdown: ${short(feature)}`,
    path: `${feature.id}/`,
    body: `<h1>${feature.name}</h1>
<pre>${escape(feature.example)}</pre>
${answerGroups(entries)}`,
  });
}

export function appPage(app, { features }) {
  const entries = features.map(feature => ({ id: feature.id, name: feature.name, syntax: short(feature), app, answer: app.features[feature.id] }));
  return layout({
    title: `Markdown in ${app.name}`,
    description: `Which Markdown works in ${app.name}, and what to type when it does not.`,
    path: `${app.id}/`,
    body: `<h1>Markdown in ${app.name}</h1>
${app.note ? `<p>${escape(app.note)}</p>` : ''}
${answerGroups(entries)}
<p>Last checked on ${app.checked}. <a href="${repo}/edit/main/data/apps/${app.id}.json">Correct or add an answer.</a></p>`,
  });
}

function answerGroups(entries) {
  return groups.map(([support, title]) => {
    const matches = entries.filter(entry => entry.answer?.support === support);
    if (!matches.length) return '';
    if (!support) return `<h2>${title}</h2>\n<p>${matches.map(({ id, name }) => `<a href="../${id}/">${name}</a>`).join(', ')}</p>`;
    return `<h2>${title}</h2>\n<ul class="answers ${support}">\n${matches.map(answerItem).join('\n')}\n</ul>`;
  }).join('\n');
}

function answerItem({ id, name, syntax, app, answer }) {
  const text = answer.write ?? syntax;
  return `<li><a href="../${id}/">${name}</a> ${text ? code(text) : ''} <span>${escape(answer.note ?? '')}</span> <a class="proof" href="${escape(app.proofs[answer.proof])}">Proof<span class="hidden"> for ${name}</span></a></li>`;
}
