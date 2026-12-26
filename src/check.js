import { findFeatures } from './find-features.js';
import { fixable, fixMessage } from './fix-message.js';

const { names, apps } = JSON.parse(document.querySelector('#data').textContent);
const form = document.querySelector('#fixer');
const message = document.querySelector('#message');
const fixed = document.querySelector('#fixed');
const fixedLabel = document.querySelector('#fixed-label');
const copy = document.querySelector('#copy');
const report = document.querySelector('#report');

const groups = {
  fixed: 'Fixed for you',
  other: 'Change by hand',
  no: 'Will not work',
  unknown: 'Nobody has tested these yet',
};

function groupOf(id, answer) {
  if (!answer) return 'unknown';
  return answer.support === 'other' && fixable.includes(id) ? 'fixed' : answer.support;
}

function element(tag, content, className = '') {
  const node = document.createElement(tag);
  node.append(...[content].flat());
  node.className = className;
  return node;
}

function reportItem([id, raw], answer) {
  const item = element('li', [element('b', names[id]), ' ', element('code', raw.split('\n')[0])]);
  if (answer?.write) item.append(' to ', element('code', answer.write));
  if (answer?.note) item.append(' ', element('span', answer.note));
  return item;
}

function update() {
  const app = apps[form.elements.app.value];
  const found = [...findFeatures(message.value)];
  fixedLabel.textContent = `Copy this into ${app.name}`;
  fixed.value = fixMessage(message.value, app.features);
  copy.textContent = 'Copy';

  const sections = Object.entries(groups).flatMap(([group, title]) => {
    const matches = found.filter(([id]) => groupOf(id, app.features[id]) === group);
    if (!matches.length) return [];
    const items = matches.map(match => reportItem(match, app.features[match[0]]));
    return [element('h2', title), element('ul', items, `answers ${group}`)];
  });
  const summary = sections.length ? [] : [element('p', `Nothing to change. This message works in ${app.name} as it is.`)];
  const note = app.note ? [element('p', app.note)] : [];
  report.replaceChildren(...summary, ...sections, ...note);
}

copy.addEventListener('click', async () => {
  await navigator.clipboard.writeText(fixed.value);
  copy.textContent = 'Copied';
});
form.addEventListener('input', update);
form.addEventListener('submit', event => event.preventDefault());
update();
