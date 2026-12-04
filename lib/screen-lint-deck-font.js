export const DECK_FONT_RULE_GROUPS = { 'deck-font': ['canvas-deck-font'] };

const COMPONENT = /<(aha-[a-z0-9-]+)\b|\b(?:createElement|el)\(\s*['"`](aha-[a-z0-9-]+)['"`]/g;
const TEXTLESS = new Set(['aha-icon', 'aha-illustration', 'aha-status-icon', 'aha-answer-mark', 'aha-canvas-play', 'aha-live-region', 'aha-skeleton', 'aha-divider', 'aha-image', 'aha-flex', 'aha-grid', 'aha-space']);
const FONT_VARIABLE_SET = /(?<!var\(\s*)--aha-(?:deck-font|font-product)\b['"`]?\s*[:,]/;
const APPLY_CANVAS_DECK = /\bapplyCanvasDeck\s*\(/g;
const FONT_KEY = /(?:^|[{,\s])font\s*[:,}]/;

const blank = (s) => s.replace(/[^\n]/g, ' ');

function withoutComments(source) {
  const html = source.replace(/<!--[\s\S]*?(?:-->|$)/g, blank);
  let out = '';
  let quote = '';
  for (let i = 0; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (ch === '\\') { out += ch + (html[i + 1] ?? ''); i++; continue; }
      if (ch === quote || (ch === '\n' && quote !== '`')) quote = '';
    } else if (ch === '"' || ch === "'" || ch === '`') quote = ch;
    else if (ch === '/' && (html[i + 1] === '/' || html[i + 1] === '*')) {
      const block = html[i + 1] === '*';
      const stop = block ? html.indexOf('*/', i + 2) : html.indexOf('\n', i);
      const to = stop < 0 ? html.length : stop + (block ? 2 : 0);
      out += blank(html.slice(i, to));
      i = to - 1;
      continue;
    }
    out += ch;
  }
  return out;
}

function callArguments(text, open) {
  let depth = 1, end = open;
  while (end < text.length && depth) depth += text[end] === '(' ? 1 : text[end] === ')' ? -1 : 0, end++;
  return text.slice(open, end - 1);
}

function bindsDeckFont(text) {
  if (FONT_VARIABLE_SET.test(text)) return true;
  for (const call of text.matchAll(APPLY_CANVAS_DECK))
    if (FONT_KEY.test(callArguments(text, call.index + call[0].length))) return true;
  return false;
}

export function deckFontFindings(source) {
  const text = withoutComments(source);
  if (bindsDeckFont(text)) return [];
  const used = [];
  let first = -1;
  for (const match of text.matchAll(COMPONENT)) {
    const tag = match[1] || match[2];
    if (TEXTLESS.has(tag)) continue;
    if (first < 0) first = match.index;
    if (!used.includes(tag)) used.push(tag);
  }
  if (first < 0) return [];
  const line = text.slice(0, first).split('\n').length;
  const tags = used.map((tag) => `<${tag}>`).join(', ');
  return [{
    line, endLine: line, rule: 'canvas-deck-font', severity: 'hard',
    message: `${tags} on the canvas with no deck-font binding in this file: a DS element sets its font inside its shadow root, so a font-family on the page or an ancestor never reaches it and it renders in Plus Jakarta Sans, not the deck font (C1). Pass the deck font once, applyCanvasDeck(root, { …, font: xprops.presentation.fontFamily }), which writes --aha-deck-font, or set --aha-deck-font on the element or an ancestor. Bound in another file (a child component of the root that calls applyCanvasDeck): ds-lint-allow: deck-font (bound in <file>)`,
  }];
}
