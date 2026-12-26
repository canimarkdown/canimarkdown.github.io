import { lexer } from 'marked';

const inline = { strong: 'bold', em: 'italic', del: 'strikethrough' };
const literal = ['code', 'codespan', 'html'];

export const fixable = Object.values(inline);

export function fixMessage(markdown, answers) {
  let fixed = '';
  let position = 0;

  const copyUntilAfter = (raw, replacement = raw) => {
    const start = markdown.indexOf(raw, position);
    if (start === -1) return;
    fixed += markdown.slice(position, start) + replacement;
    position = start + raw.length;
  };

  const visit = token => {
    if (token.type in inline) copyUntilAfter(token.raw, convert(token, answers));
    else if (literal.includes(token.type)) token.raw.split('\n').forEach(line => copyUntilAfter(line));
    else childrenOf(token).forEach(visit);
  };

  lexer(markdown).forEach(visit);
  return fixed + markdown.slice(position);
}

function childrenOf(token) {
  if (token.type === 'table') return [token.header, ...token.rows].flat().flatMap(cell => cell.tokens);
  return token.tokens ?? token.items ?? [];
}

function convert(token, answers) {
  if (!(token.type in inline)) return token.raw;
  const inner = token.tokens.map(child => convert(child, answers)).join('');
  const { write } = answers[inline[token.type]] ?? {};
  return write ? write.replace('text', () => inner) : token.raw.replace(token.text, () => inner);
}
