import { lexer, walkTokens } from 'marked';

const simple = {
  strong: 'bold',
  em: 'italic',
  del: 'strikethrough',
  heading: 'heading',
  image: 'image',
  codespan: 'inline-code',
  table: 'table',
  hr: 'horizontal-rule',
  html: 'html',
};

const inText = {
  spoiler: /\|\|[^|\n]+\|\|/,
  math: /\$[^\s$](?:[^$\n]*[^\s$])?\$(?!\d)/,
  footnote: /\[\^[^\]\s]+\]/,
};

export function findFeatures(markdown) {
  const found = new Map();
  const add = (id, raw) => {
    if (!found.has(id)) found.set(id, raw.trim());
  };

  walkTokens(lexer(markdown), token => {
    if (token.type in simple) add(simple[token.type], token.raw);
    if (token.type === 'list') addList(token, add);
    if (token.type === 'link') addLink(token, add);
    if (token.type === 'code') addCode(token, add);
    if (token.type === 'blockquote') addQuote(token, add);
    if (token.type === 'text' && !token.tokens) addText(token, add);
  });
  return found;
}

function addList(list, add) {
  const plainItem = list.items.find(item => !item.task);
  if (plainItem) add(list.ordered ? 'numbered-list' : 'bulleted-list', plainItem.raw);
  for (const item of list.items) {
    if (item.task) add('task-list', item.raw);
    if (item.tokens.some(token => token.type === 'list')) add('nested-list', item.raw);
  }
}

function addLink({ raw }, add) {
  if (raw.startsWith('[^')) add('footnote', raw);
  else if (raw.startsWith('[')) add('link', raw);
}

function addCode({ lang, raw }, add) {
  if (lang === 'mermaid') return add('diagram', raw);
  if (lang === 'math') return add('math', raw);
  add('code-block', raw);
  if (lang) add('syntax-highlighting', raw);
}

function addQuote({ raw }, add) {
  if (/^>\s*\[!\w+\]/.test(raw)) add('alert', raw);
  else if (raw.startsWith('>!')) add('spoiler', raw);
  else add('blockquote', raw);
}

function addText({ raw }, add) {
  for (const [id, pattern] of Object.entries(inText)) {
    const match = raw.match(pattern);
    if (match) add(id, match[0]);
  }
}
