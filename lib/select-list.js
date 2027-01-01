/**
 * select-list.js — the option rows of <aha-select>'s listbox, shared by the single-value list and the
 * multiple / tags list (select-multiple.js).
 *
 * An options entry `{ label, options: [...] }` is a group: a non-selectable header row, then its options,
 * inside a `role="group"` labelled by the header (the ARIA listbox group pattern). Keyboard moves only
 * between `.option` rows, so headers are skipped; `syncGroups` hides a group whose options are all
 * filtered out.
 */
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const isGroup = (o) => !!o && typeof o === 'object' && Array.isArray(o.options);
export const flatOptions = (opts) => (opts.some(isGroup) ? opts.flatMap((o) => (isGroup(o) ? o.options : [o])) : opts);
export const optionValue = (o) => (o && typeof o === 'object' ? o.value : o);

export const GROUP_STYLE = `
  .group-item{ display:block; margin:0; padding:0 }
  .group-item[hidden]{ display:none }
  .group{ margin:0; padding:0; list-style:none }
  .group-label{ padding:var(--aha-space-8,8px) var(--aha-space-12,12px) var(--aha-space-4,4px); font-size:var(--aha-size-sm,12px); line-height:18px;
    font-weight:600; color:var(--aha-text-tertiary,#616161); cursor:default; user-select:none;
    overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
`;

// Field names match aha-dropdown's items (icon, badge, badgeKind); count and dot draw <aha-badge> count / dot.
export function optionIcon(o) {
  return o && typeof o === 'object' && typeof o.icon === 'string' && o.icon.trim() !== ''
    ? `<aha-icon class="icon" part="option-icon" name="${esc(o.icon.trim())}" size="16" aria-hidden="true"></aha-icon>` : '';
}

function optionExtras(o) {
  const obj = o && typeof o === 'object' ? o : {};
  const badgeText = typeof obj.badge === 'string' ? obj.badge.trim() : '';
  const badgeKind = obj.badgeKind === 'new' || obj.badgeKind === 'beta' ? obj.badgeKind : (badgeText.toLowerCase() === 'new' ? 'new' : 'beta');
  const n = typeof obj.count === 'number' || typeof obj.count === 'string' ? Number(obj.count) : 0;
  const count = Number.isInteger(n) && n > 0 ? n : 0;
  return {
    icon: optionIcon(obj),
    badge: badgeText ? `<aha-badge class="badge" part="option-badge" kind="${badgeKind}" text="${esc(badgeText)}" aria-hidden="true"></aha-badge>` : '',
    badgeName: (badgeText ? `<span class="assistive">, ${esc(badgeText)}</span>` : '') + (count ? `<span class="assistive">, ${count}</span>` : ''),
    count: count ? `<aha-badge class="count" part="option-count" count="${count}" aria-hidden="true"></aha-badge>` : '',
    dot: obj.dot ? `<aha-badge class="dot" part="option-dot" dot status="active" aria-hidden="true"></aha-badge>` : '',
  };
}

export const OPTION_EXTRAS_STYLE = `
  .option > .icon{ flex:0 0 auto; color:var(--aha-icon-default,#4A4A4A) }
  .value > .icon, .sizer .icon{ vertical-align:-3px; margin-inline-end:var(--aha-space-8,8px); color:var(--aha-icon-default,#4A4A4A) }
  .option[aria-selected="true"] > .icon{ color:currentColor }
  .option[aria-disabled="true"] > .icon, :host([disabled]) .value > .icon{ color:var(--aha-icon-disabled,#B5B5B5) }
  .option.badged > .label, .option .label-line > .label{ flex:0 1 auto }
  .option .label-line{ display:flex; align-items:center; gap:var(--aha-space-8,8px); min-width:0 }
  .option .badge, .option > .count, .option > .dot{ flex:0 0 auto }
  .option > .badge{ margin-inline-end:auto }
  .assistive{ position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap }
`;

export function optionRow(o, i, id, sel) {
  const ov = optionValue(o);
  const ol = o && typeof o === 'object' ? (o.label ?? o.value) : o;
  const dis = o && typeof o === 'object' && o.disabled ? ' aria-disabled="true"' : '';
  const description = o && typeof o === 'object' && o.description != null && o.description !== '' ? o.description : null;
  const title = o && typeof o === 'object' && o.title != null && o.title !== '' ? ` title="${esc(o.title)}"` : '';
  const name = o && typeof o === 'object' && o.ariaLabel != null && o.ariaLabel !== '' ? ` aria-label="${esc(o.ariaLabel)}"` : '';
  const prefix = o && typeof o === 'object' && o.prefix != null && o.prefix !== '' ? o.prefix : null;
  const suffix = o && typeof o === 'object' && o.suffix != null && o.suffix !== '' ? o.suffix : null;
  const { icon, badge, badgeName, count, dot } = optionExtras(o);
  const label = `<span class="label">${esc(ol)}</span>`;
  const text = description == null ? label + badge
    : `<span class="text">${badge ? `<span class="label-line">${label}${badge}</span>` : label}<span class="description" part="description">${esc(description)}</span></span>`;
  return `<li class="option${badge ? ' badged' : ''}" part="option" id="${id}-o${i}" role="option" data-value="${esc(ov)}" aria-selected="${sel}"${dis}${title}${name}>` +
    icon + (prefix == null ? '' : `<span class="prefix" part="option-prefix" aria-hidden="true">${esc(prefix)}</span>`) +
    text + badgeName + (suffix == null ? '' : `<span class="suffix" part="option-suffix">${esc(suffix)}</span>`) + count + dot + `</li>`;
}

// Row ids count across groups, so the nth `.option` in the list is the nth entry of flatOptions(opts).
export function listRows(opts, id, isSelected) {
  let i = 0;
  const row = (o) => { const html = optionRow(o, i, id, isSelected(optionValue(o))); i++; return html; };
  return opts.map((o, g) => (isGroup(o)
    ? `<li class="group-item" role="none"><ul class="group" part="group" role="group" aria-labelledby="${id}-g${g}">` +
      `<li class="group-label" part="group-label" id="${id}-g${g}" role="presentation">${esc(o.label ?? '')}</li>` +
      o.options.map(row).join('') + `</ul></li>`
    : row(o))).join('');
}

// filter-prop names the option field type-to-filter matches (antd optionFilterProp); unset matches the label and the suffix.
export function matchText(row, option, prop) {
  const label = row.querySelector('.label')?.textContent || '';
  if (prop === 'label') return label;
  if (prop && option && typeof option === 'object') return option[prop] != null ? String(option[prop]) : '';
  if (prop) return label;
  return label + ' ' + (row.querySelector('.suffix')?.textContent || '');
}

export function syncGroups(list) {
  for (const group of list.querySelectorAll('.group-item')) group.hidden = !group.querySelector('.option:not([hidden])');
}
