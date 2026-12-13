export const ALERT_LINK_RULE_GROUPS = { 'alert-button-link': ['alert-button-link'] };

const ALERT_BLOCK = /<(aha-alert|aha-info-box)\b[^>]*>([\s\S]*?)<\/\1>/gi;
const ACTION_SLOT = /<([a-z][\w-]*)\b[^>]*\bslot\s*=\s*["']action["'][^>]*>[\s\S]*?<\/\1>/gi;
const MESSAGE_BUTTON = /<aha-button\b/i;
// A tag named in prose (an HTML comment, a // note after an import) is not markup.
const blank = (s) => s.replace(/[^\n]/g, ' ');

function withoutLineNotes(script) {
  let out = '';
  let quote = '';
  for (let i = 0; i < script.length; i++) {
    const ch = script[i];
    if (quote) {
      if (ch === '\\') { out += ch + (script[i + 1] ?? ''); i++; continue; }
      if (ch === quote || (ch === '\n' && quote !== '`')) quote = '';
    } else if (ch === '"' || ch === "'" || ch === '`') quote = ch;
    else if (ch === '/' && script[i + 1] === '/') {
      const stop = script.indexOf('\n', i);
      const to = stop < 0 ? script.length : stop;
      out += blank(script.slice(i, to));
      i = to - 1;
      continue;
    }
    out += ch;
  }
  return out;
}

function withoutComments(text) {
  let out = '';
  let at = 0;
  for (let open = text.indexOf('<!--'); open >= 0; open = text.indexOf('<!--', at)) {
    const close = text.indexOf('-->', open + 4);
    const end = close < 0 ? text.length : close + 3;
    out += text.slice(at, open) + blank(text.slice(open, end));
    at = end;
  }
  const html = out + text.slice(at);
  const lower = html.toLowerCase();
  let result = '';
  at = 0;
  for (let open = lower.indexOf('<script'); open >= 0; open = lower.indexOf('<script', at)) {
    const body = lower.indexOf('>', open);
    if (body < 0) break;
    const close = lower.indexOf('</script', body);
    const end = close < 0 ? html.length : close;
    result += html.slice(at, body + 1) + withoutLineNotes(html.slice(body + 1, end));
    at = end;
  }
  return result + html.slice(at);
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
