/**
 * keyboard.mjs — the keyboard contract every component declares in `a11y.keyboard`.
 *
 * "Keyboard accessible" alone tells an agent nothing. Each contract names the keys that work,
 * what each does, where focus goes, and the keys that do not work yet:
 *
 *   "a11y": {
 *     "role": "…",                                   (optional prose)
 *     "keyboard": {
 *       "focusable": true,
 *       "keys": [ { "keys": ["Enter", "Space"], "action": "toggles the switch", "when": "optional context" } ],
 *       "focus": { "tab": "…", "open": "…", "close": "…", "disabled": "…" },
 *       "notSupported": [ { "keys": ["Escape"], "note": "…" } ],
 *       "basis": "where this was read from: lib/<file>.js handlers, native element, AntD 6 source"
 *     },
 *     "note": "…"                                    (optional prose)
 *   }
 *
 * A component with nothing to focus says so: { "focusable": false, "basis": "…" }.
 */

const NAMED = 'Tab|Enter|Space|Escape|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Home|End|PageUp|PageDown|Backspace|Delete|Insert|Plus|Minus|F[1-9]|F1[0-2]|Characters|[A-Z0-9]';
export const KEY_RE = new RegExp(`^((Shift|Alt|Ctrl|Meta)\\+)*(${NAMED})$`);
export const FOCUS_SLOTS = ['tab', 'open', 'close', 'disabled'];

const stripComments = (src) => String(src || '')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');

const SIGNALS = [
  ['native control', /<(button|input|textarea|select)\b/i],
  ['link', /<a\b[^>]*\shref\b/i],
  ['tabindex', /tabindex|\.tabIndex\b/i],
  ['key handler', /addEventListener\(\s*['"]key(down|up)['"]|onkeydown|onKeyDown/],
  ['focus delegation', /delegatesFocus\s*:\s*true/],
];

export function interactiveSignals(src) {
  const code = stripComments(src);
  return SIGNALS.filter(([, re]) => re.test(code)).map(([name]) => name);
}

const hasDisabledProp = (ct) => (ct.props || []).some(p => /^disabled\b/.test(String(p.name)));

export function keyboardIssues(ct, src) {
  const kb = ct.a11y && ct.a11y.keyboard;
  if (!kb || typeof kb !== 'object' || Array.isArray(kb)) return ['add a11y.keyboard: { focusable, keys, focus, notSupported, basis } (keyboard.mjs)'];
  const out = [];
  if (typeof kb.focusable !== 'boolean') out.push('a11y.keyboard.focusable must be true or false');
  if (typeof kb.basis !== 'string' || !kb.basis.trim()) out.push('a11y.keyboard.basis: say where the keys were read from (lib/ handler, native element, AntD 6 source)');
  const badKeys = (list, field) => {
    if (!Array.isArray(list)) { out.push(`a11y.keyboard.${field} must be a list`); return; }
    list.forEach((k, i) => {
      if (!k || typeof k !== 'object') { out.push(`a11y.keyboard.${field}[${i}] must be an object`); return; }
      if (!Array.isArray(k.keys) || !k.keys.length) out.push(`a11y.keyboard.${field}[${i}].keys must be a non-empty list`);
      else for (const key of k.keys) if (!KEY_RE.test(key)) out.push(`a11y.keyboard.${field}[${i}]: "${key}" is not a key name (${NAMED.replace(/\|/g, ' ')}, with Shift+ Alt+ Ctrl+ Meta+)`);
      const text = field === 'keys' ? k.action : k.note;
      if (typeof text !== 'string' || !text.trim()) out.push(`a11y.keyboard.${field}[${i}] needs ${field === 'keys' ? 'an action' : 'a note'}`);
    });
  };
  if (kb.focusable === true) {
    badKeys(kb.keys, 'keys');
    if (Array.isArray(kb.keys) && !kb.keys.length) out.push('a11y.keyboard.keys: a focusable component names at least one key');
    if (kb.notSupported !== undefined) badKeys(kb.notSupported, 'notSupported');
    else out.push('a11y.keyboard.notSupported: list the keys that do not work yet, or [] when none');
    const f = kb.focus || {};
    if (typeof f.tab !== 'string' || !f.tab.trim()) out.push('a11y.keyboard.focus.tab: say how it sits in the tab order');
    for (const k of Object.keys(f)) if (!FOCUS_SLOTS.includes(k)) out.push(`a11y.keyboard.focus.${k} is not one of ${FOCUS_SLOTS.join(', ')}`);
    if (hasDisabledProp(ct) && !(typeof f.disabled === 'string' && f.disabled.trim())) out.push('a11y.keyboard.focus.disabled: the component has a disabled prop, so say what disabled does to focus');
  } else if (kb.focusable === false) {
    if ((kb.keys || []).length) out.push('a11y.keyboard: focusable false cannot list keys');
    const sig = src == null ? [] : interactiveSignals(src);
    if (/composite/.test(ct.tier || '')) sig.push('an AntD component behind it');
    if (sig.length && !(typeof kb.note === 'string' && kb.note.trim()))
      out.push(`a11y.keyboard says not focusable, but it has ${sig.join(', ')}: name the keys, or add a11y.keyboard.note saying why none apply`);
  }
  return out;
}

const keyLabel = (keys) => keys.map(k => k.replace(/\+/g, ' + ')).join(' / ');

export function keyboardLines(ct) {
  const a = ct.a11y || {};
  const kb = a.keyboard;
  if (!kb || typeof kb !== 'object') return null;
  const lines = [];
  if (a.role) lines.push(`Role: ${a.role}`);
  if (!kb.focusable) {
    lines.push(`Not focusable: nothing to operate by keyboard.${kb.note ? ' ' + kb.note : ''}`);
  } else {
    const f = kb.focus || {};
    if (f.tab) lines.push(`Tab order: ${f.tab}`);
    for (const k of kb.keys || []) lines.push(`- ${keyLabel(k.keys)}: ${k.action}${k.when ? ` (${k.when})` : ''}`);
    for (const slot of ['open', 'close', 'disabled']) if (f[slot]) lines.push(`Focus ${slot === 'disabled' ? 'when disabled' : 'on ' + slot}: ${f[slot]}`);
    const ns = kb.notSupported || [];
    lines.push(ns.length ? 'Not supported yet:' : 'Not supported yet: none known.');
    for (const k of ns) lines.push(`- ${keyLabel(k.keys)}: ${k.note}`);
    if (kb.note) lines.push(kb.note);
  }
  lines.push(`Source: ${kb.basis}`);
  if (a.note) lines.push(a.note);
  return lines;
}

export function keyboardMd(ct) {
  const lines = keyboardLines(ct);
  return lines ? `\n## Keyboard\n${lines.join('\n')}\n` : '';
}

export function keyboardHtml(ct, { esc, docTable, heading = '<h2>Keyboard</h2>' }) {
  const a = ct.a11y || {};
  const kb = a.keyboard;
  if (!kb || typeof kb !== 'object') return '';
  const p = (label, text) => `<p class="body"><b>${esc(label)}</b> ${esc(text)}</p>`;
  let body = a.role ? p('Role:', a.role) : '';
  if (!kb.focusable) {
    body += p('Not focusable:', `nothing to operate by keyboard.${kb.note ? ' ' + kb.note : ''}`);
  } else {
    const f = kb.focus || {};
    if (f.tab) body += p('Tab order:', f.tab);
    const when = (kb.keys || []).some(k => k.when);
    const rows = (kb.keys || []).map(k => `<tr><td>${k.keys.map(x => `<code>${esc(x)}</code>`).join(' / ')}</td><td>${esc(k.action)}</td>${when ? `<td>${esc(k.when || '')}</td>` : ''}</tr>`).join('');
    body += docTable(`<th>Keys</th><th>Action</th>${when ? '<th>When</th>' : ''}`, rows);
    for (const slot of ['open', 'close', 'disabled']) if (f[slot]) body += p(slot === 'disabled' ? 'Focus when disabled:' : `Focus on ${slot}:`, f[slot]);
    const ns = kb.notSupported || [];
    body += ns.length
      ? `<p class="body"><b>Not supported yet:</b></p><ul>${ns.map(k => `<li>${k.keys.map(x => `<code>${esc(x)}</code>`).join(' / ')} — ${esc(k.note)}</li>`).join('')}</ul>`
      : p('Not supported yet:', 'none known.');
    if (kb.note) body += p('Note:', kb.note);
  }
  body += p('Source:', kb.basis);
  if (a.note) body += p('Screen readers:', a.note);
  return heading + body;
}

export function keyboardLlms(ct) {
  const lines = keyboardLines(ct);
  return lines ? `Keyboard:\n${lines.join('\n')}\n` : '';
}
