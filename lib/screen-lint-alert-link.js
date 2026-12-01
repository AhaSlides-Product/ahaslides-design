export const ALERT_LINK_RULE_GROUPS = { 'alert-button-link': ['alert-button-link'] };

const ALERT_BLOCK = /<(aha-alert|aha-info-box)\b[^>]*>([\s\S]*?)<\/\1>/gi;
const ACTION_SLOT = /<([a-z][\w-]*)\b[^>]*\bslot\s*=\s*["']action["'][^>]*>[\s\S]*?<\/\1>/gi;
const MESSAGE_BUTTON = /<aha-button\b/i;
// A tag named in prose (an HTML comment, a // note after an import) is not markup.
const LINE_NOTE = /(^|[^:'"])\/\/[^\n]*/g;
const blank = (s) => s.replace(/[^\n]/g, ' ');

function withoutComments(text) {
  let out = '';
  let at = 0;
  for (let open = text.indexOf('<!--'); open >= 0; open = text.indexOf('<!--', at)) {
    const close = text.indexOf('-->', open + 4);
    const end = close < 0 ? text.length : close + 3;
    out += text.slice(at, open) + blank(text.slice(open, end));
    at = end;
  }
  return (out + text.slice(at)).replace(LINE_NOTE, (note, before) => before + blank(note.slice(before.length)));
}
const MESSAGE_LINK_RULE = 'a link in an Alert or info box message is a plain <a href> in the standard inline style, never an <aha-button> in the sentence (it renders as a button and breaks the line spacing); a separate action goes in slot="action"';

export function alertButtonLinkFindings(text) {
  const findings = [];
  const markup = withoutComments(text);
  for (const block of markup.matchAll(ALERT_BLOCK)) {
    const message = block[2].replace(ACTION_SLOT, (action) => action.replace(/[^\n]/g, ' '));
    const hit = MESSAGE_BUTTON.exec(message);
    if (!hit) continue;
    const bodyStart = block.index + block[0].indexOf('>') + 1;
    const line = markup.slice(0, bodyStart + hit.index).split('\n').length;
    findings.push({ line, endLine: line, rule: 'alert-button-link', message: MESSAGE_LINK_RULE, severity: 'hard' });
  }
  return findings;
}
