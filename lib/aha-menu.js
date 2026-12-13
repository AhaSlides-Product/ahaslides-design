/**
 * @ahaslides-product/design/aha-menu — the shared Menu primitive.
 *
 *   import '@ahaslides-product/design/aha-menu';   // registers <aha-menu>
 *   <aha-menu value="poll" items='[{"key":"poll","label":"Poll","icon":"system-chart-bar"}]'></aha-menu>
 *
 * A list of selectable options — a side nav, a settings list, an overflow menu. The DS V3 Menu is a
 * FAMILY, not a flat list: it carries leading icons, group titles, dividers, danger items, disabled
 * rows, and nestable submenus, in three modes — `vertical` (compact popover list, the default),
 * `inline` (indented sidebar tree), and `horizontal` (a top-level nav bar).
 *
 * `items` is a tree of nodes:
 *   { key, label, href?, description?, shortcut?, icon?, disabled?, danger?, testid?, attrs?, slot?, badge? }   a leaf row; `description` is a smaller muted second line
 *   { key, label, icon?, children:[…], disabled?, testid?, attrs?, slot? }    a submenu (expand/collapse, inline)
 *   { type:"group", label, children:[…] }             a titled section
 *   { type:"divider" }                                a separator line
 *
 * The selected row is brand-tinted; hover, selection, submenu expand and the caret all animate via
 * the shared motion tokens on PERSISTENT nodes (a class/attribute toggles — the subtree is never
 * rebuilt on a state change, so the transition actually fires). ONE element, shadow-DOM CSS, themed
 * only by --aha-* tokens → byte-identical in React and Vue. Emits a composed `select` (detail {key}).
 * Icons are summoned by name from the DS icon library via <aha-icon> — never an inline glyph.
 *
 * Per-row extras, all optional: `testid` is rendered as data-testid on the row; `attrs` passes `data-*`
 * (except data-key) and `aria-label` through to the row; `slot` names a light-DOM child
 * (`<span slot="…">`) that replaces the label inside the row — text, badges and icons only, never a
 * button or link, since the row is itself a button or a link. The label stays as the slot's fallback.
 *
 * A leaf's `href` makes the row a real <a>. A plain click emits `select` and the browser follows the link,
 * unless the host calls preventDefault() on `select`; a modified or middle click is left to the browser.
 *
 * `shortcut` ("Mod+D", "Del", "Shift+Enter") draws the action's key as the shared DS shortcut chip
 * (lib/shortcut-key.js: ⌘D on a Mac, Ctrl D elsewhere) pinned to the row's trailing edge on the label
 * line, also when the row has a `description`. Display only: the chip binds no key and is aria-hidden;
 * the row carries the key as aria-keyshortcuts ("Meta+D" on a Mac, "Control+D" elsewhere). The chip
 * draws on gray-35 (#EBEBEB), lighter than the Button and Tooltip wash, in the row's muted text colour, the disabled
 * colour on a disabled row and the row colour on a danger row.
 *
 * `nav-rail` (boolean attribute) is the app-shell side nav: no frame (the shell column frames it), and
 * group titles become sentence-case section headers, 14px SemiBold 600, never uppercase. A leaf's
 * `badge` names a light-DOM child (`<aha-badge slot="…" count="3">`) projected at the row's trailing
 * edge, for a count or a New marker. A host whose markup the DS cannot own (a Discourse sidebar)
 * takes the same look from lib/discourse-sidebar.css instead.
 */
import { SHORTCUT_CHIP_STYLE, fillShortcutChip, ariaKeyShortcuts } from './shortcut-key.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PASSTHROUGH_ATTRIBUTE = /^(data-(?!key$)[a-z0-9-]+|aria-label)$/;
const SLOT_NAME = /^[A-Za-z0-9_-]+$/;
const LINK_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'];
const isLinkRow = (row) => row.localName === 'a';
const linkOf = (it) => {
  if (it.disabled || typeof it.href !== 'string' || it.href.trim() === '') return '';
  try { return LINK_PROTOCOLS.includes(new URL(it.href, 'https://base.invalid').protocol) ? it.href : ''; } catch { return ''; }
};
const rowAttributes = (it) => {
  let out = it.testid ? ` data-testid="${esc(it.testid)}"` : '';
  if (it.attrs && typeof it.attrs === 'object') {
    for (const [name, value] of Object.entries(it.attrs)) {
      if (!PASSTHROUGH_ATTRIBUTE.test(name) || value == null || value === false) continue;
      if (name === 'data-testid' && it.testid) continue;
      out += ` ${name}="${esc(value === true ? '' : value)}"`;
    }
  }
  return out + (it.disabled ? ' disabled aria-disabled="true"' : '');
};
const hasSlot = (it) => typeof it.slot === 'string' && SLOT_NAME.test(it.slot);
const labelHtml = (it) => hasSlot(it)
  ? `<span class="rich" part="rich"><slot name="${esc(it.slot)}"><span class="label">${esc(it.label)}</span></slot></span>`
  : `<span class="label">${esc(it.label)}</span>`;
const badgeHtml = (it) => typeof it.badge === 'string' && SLOT_NAME.test(it.badge)
  ? `<span class="badge" part="badge"><slot name="${esc(it.badge)}"></slot></span>` : '';
const shortcutOf = (it) => (typeof it.shortcut === 'string' && it.shortcut.trim() !== '' ? it.shortcut : '');
const shortcutChipHtml = (shortcut) => shortcut ? `<kbd class="shortcut" part="shortcut" aria-hidden="true" data-shortcut="${esc(shortcut)}"></kbd>` : '';
const STYLE = `
  :host{ display:block; font-family:var(--aha-font-product,"Plus Jakarta Sans",sans-serif); font-size:14px }
  .menu{ display:flex; flex-direction:column; gap:2px; padding:6px; min-width:200px;
    border:1px solid var(--aha-border-default,#E3E3E3); border-radius:var(--aha-radius-default,8px); background:var(--aha-bg-container,#FFFFFF) }
  /* horizontal mode — a top-level nav bar */
  :host([mode="horizontal"]) .menu{ flex-direction:row; align-items:center; gap:4px; min-width:0; width:max-content }
  :host([mode="horizontal"]) .item{ width:auto }
  /* borderless — the host surface (a modal's side column, a sidebar) already frames the list */
  :host([borderless]) .menu, :host([nav-rail]) .menu{ border:0; border-radius:0; background:transparent; padding:0 }
  :host([nav-rail]) .group-title{ padding:var(--aha-space-16,16px) var(--aha-space-12,12px) var(--aha-space-4,4px);
    font-size:var(--aha-size-default,14px); line-height:20px; letter-spacing:0; text-transform:none }
  :host([nav-rail]) .menu > [role="group"]:first-child > .group-title{ padding-top:var(--aha-space-4,4px) }
  .badge{ flex:0 0 auto; display:inline-flex; align-items:center; margin-inline-start:auto }

  .item{ display:flex; align-items:center; gap:10px; height:36px; padding:0 12px; border:0; text-align:left; width:100%;
    box-sizing:border-box; border-radius:var(--aha-radius-default,8px); background:transparent; color:var(--aha-text-default,#1A1A1A);
    font:inherit; font-weight:var(--aha-weight-regular,400); cursor:pointer;
    transition:background var(--aha-motion-fast,.1s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)), color var(--aha-motion-fast,.1s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)) }
  .item:not(.selected):not([disabled]):not(.danger):hover{ background:var(--aha-bg-hover,#F7F7F7) }
  .item:focus-visible{ outline:2px solid var(--aha-border-focus,#E70E68); outline-offset:-2px }
  .item.selected{ background:var(--aha-bg-accent,#E70E680D); color:var(--aha-text-default,#1A1A1A); font-weight:var(--aha-weight-semibold,600) }
  .item[disabled]{ color:var(--aha-text-disabled,#B5B5B5); cursor:not-allowed }
  .item.danger:not([disabled]){ color:var(--aha-color-error,#1A1A1A) }
  .item.danger:not([disabled]):hover{ background:color-mix(in srgb, var(--aha-color-error,#1A1A1A) 8%, transparent) }
  /* what a <button> resets by default and an <a> would inherit or underline */
  a.item{ text-decoration:none; letter-spacing:normal; word-spacing:normal; text-transform:none; text-indent:0; text-shadow:none }

  .label{ flex:1 1 auto; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
  .rich{ flex:1 1 auto; min-width:0; display:flex; align-items:center }
  .item.has-rich{ height:auto; min-height:36px; padding-top:var(--aha-space-6,6px); padding-bottom:var(--aha-space-6,6px) }
  .item.has-description{ height:auto; min-height:36px; padding-top:var(--aha-space-6,6px); padding-bottom:var(--aha-space-6,6px) }
  .text{ flex:1 1 auto; min-width:0; display:flex; flex-direction:column; gap:var(--aha-space-6,6px) }
  .description{ overflow-wrap:anywhere; font-size:var(--aha-size-sm,12px); line-height:16px;
    font-weight:var(--aha-weight-regular,400); color:var(--aha-text-secondary,#4A4A4A) }
  .item[disabled] .description{ color:var(--aha-text-disabled,#B5B5B5) }
  aha-icon{ flex:0 0 auto; color:currentColor }
  .item .shortcut{ margin-inline-start:auto; color:var(--aha-text-secondary,#4A4A4A); background:var(--aha-gray-35,#EBEBEB) }
  .item.danger:not([disabled]) .shortcut{ color:inherit }
  .item[disabled] .shortcut{ color:var(--aha-text-disabled,#B5B5B5) }
  .label-line{ display:flex; align-items:center; gap:var(--aha-space-10,10px); min-width:0 }
  .label-line > .shortcut{ margin-block:calc(-1 * var(--aha-space-4,4px)) }
  .caret{ flex:0 0 auto; display:inline-flex; transition:transform var(--aha-motion-mid,.2s) var(--aha-ease-in-out,cubic-bezier(0.645,0.045,0.355,1)) }
  .parent[aria-expanded="true"] > .caret{ transform:rotate(90deg) }

  /* group title — a non-interactive section header */
  .group-title{ padding:8px 12px 4px; font-size:11px; font-weight:600; letter-spacing:.4px; text-transform:uppercase;
    color:var(--aha-text-tertiary,#616161) }
  /* divider */
  .divider{ height:1px; margin:4px 8px; background:var(--aha-split,#F1F1F1); border:0 }

  /* submenu — a persistent node that animates open via grid-rows (never rebuilt on toggle) */
  .sub{ display:grid; grid-template-rows:0fr;
    transition:grid-template-rows var(--aha-motion-mid,.2s) var(--aha-ease-in-out,cubic-bezier(0.645,0.045,0.355,1)) }
  .sub.open{ grid-template-rows:1fr }
  .sub > .sub-inner{ overflow:hidden; min-height:0; display:flex; flex-direction:column; gap:2px }
  .sub .item{ padding-left:34px }
  :host([mode="inline"]) .sub .item{ padding-left:44px }
`;

export class AhaMenu extends HTMLElement {
  static get observedAttributes() { return ['items', 'value', 'mode']; }
  connectedCallback() { if (!this.shadowRoot) this.attachShadow({ mode: 'open' }); this._render(); }
  attributeChangedCallback(name) {
    if (!this.shadowRoot) return;
    if (name === 'value') this._select(this.getAttribute('value'), false);
    else this._render();   // items/mode change → full rebuild (not a per-state toggle, so no dead transition)
  }
  _items() { try { return JSON.parse(this.getAttribute('items') || '[]'); } catch { return []; } }

  // ---- rendering -------------------------------------------------------------
  _rowHtml(it, value) {
    if (it && it.type === 'divider') return `<div class="divider" role="separator"></div>`;
    if (it && it.type === 'group') {
      const gid = 'g' + Math.abs(this._hash(it.label || '')).toString(36);
      const kids = (it.children || []).map((k) => this._rowHtml(k, value)).join('');
      return `<div role="group" aria-labelledby="${gid}"><div class="group-title" id="${gid}">${esc(it.label || '')}</div>${kids}</div>`;
    }
    const icon = it.icon ? `<aha-icon name="${esc(it.icon)}" size="16" aria-hidden="true"></aha-icon>` : '';
    const isParent = Array.isArray(it.children) && it.children.length;
    if (isParent) {
      const caret = `<span class="caret"><aha-icon name="system-caret-right" size="16" aria-hidden="true"></aha-icon></span>`;
      const kids = it.children.map((k) => this._rowHtml(k, value)).join('');
      return `<button class="item parent${hasSlot(it) ? ' has-rich' : ''}" part="item" role="menuitem" aria-haspopup="true" aria-expanded="false" tabindex="-1"` +
        ` data-key="${esc(it.key)}"${rowAttributes(it)}>${icon}${labelHtml(it)}${caret}</button>` +
        `<div class="sub" role="group"><div class="sub-inner">${kids}</div></div>`;
    }
    const sel = it.key === value;
    const hasDescription = typeof it.description === 'string' && it.description !== '';
    const descriptionId = hasDescription ? 'd' + Math.abs(this._hash(String(it.key))).toString(36) : '';
    const shortcut = shortcutOf(it);
    const chip = shortcutChipHtml(shortcut);
    const badge = badgeHtml(it);
    const labelLine = hasDescription && (chip || badge) ? `<span class="label-line">${labelHtml(it)}${badge}${chip}</span>` : labelHtml(it);
    const text = hasDescription
      ? `<span class="text">${labelLine}<span class="description" part="description" id="${descriptionId}">${esc(it.description)}</span></span>`
      : labelHtml(it) + badge + chip;
    const href = linkOf(it);
    const tag = href ? 'a' : 'button';
    return `<${tag}${href ? ` href="${esc(href)}"` : ''} class="item${sel ? ' selected' : ''}${it.danger ? ' danger' : ''}${hasDescription ? ' has-description' : ''}${hasSlot(it) ? ' has-rich' : ''}" part="item" role="menuitemradio"` +
      ` aria-checked="${sel}"${hasDescription ? ` aria-describedby="${descriptionId}"` : ''}${shortcut ? ` aria-keyshortcuts="${esc(ariaKeyShortcuts(shortcut))}"` : ''} tabindex="-1" data-key="${esc(it.key)}"${rowAttributes(it)}>` +
      `${icon}${text}</${tag}>`;
  }
  _render() {
    const value = this.getAttribute('value');
    const mode = this.getAttribute('mode') || 'vertical';
    const rows = this._items().map((it) => this._rowHtml(it, value)).join('');
    this.shadowRoot.innerHTML = `<style>${SHORTCUT_CHIP_STYLE}${STYLE}</style><div class="menu" part="menu" role="menu" aria-orientation="${mode === 'horizontal' ? 'horizontal' : 'vertical'}">${rows}</div>`;
    this.shadowRoot.querySelectorAll('.shortcut').forEach((chip) => fillShortcutChip(chip, chip.dataset.shortcut));
    this.shadowRoot.querySelectorAll('.item').forEach((b) => b.addEventListener('click', (e) => this._activate(b, e)));
    this.shadowRoot.querySelector('.menu').addEventListener('keydown', (e) => this._onKey(e));
    this._roveTo(this.shadowRoot.querySelector('.item.selected') || this._focusables()[0]);
  }

  // ---- selection + submenu (persistent-node toggles, no rebuild) -------------
  _activate(btn, event) {
    if (btn.hasAttribute('disabled')) return;
    if (btn.classList.contains('parent')) { this._toggleSub(btn); this._roveTo(btn, true); return; }
    const link = isLinkRow(btn);
    if (link && event && (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
    const proceed = this._select(btn.getAttribute('data-key'), true);
    if (link && !proceed) event.preventDefault();
  }
  _toggleSub(btn, force) {
    const sub = btn.nextElementSibling;
    if (!sub || !sub.classList.contains('sub')) return;
    const open = force === undefined ? !sub.classList.contains('open') : force;
    sub.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  }
  _select(key, emit) {
    this.shadowRoot.querySelectorAll('.item[role="menuitemradio"]').forEach((b) => {
      const on = b.getAttribute('data-key') === key;
      b.classList.toggle('selected', on);
      b.setAttribute('aria-checked', String(on));
    });
    return !emit || this.dispatchEvent(new CustomEvent('select', { bubbles: true, composed: true, cancelable: true, detail: { key } }));
  }

  // ---- roving focus + keyboard (WAI-ARIA menu) -------------------------------
  _focusables() {
    // visible, enabled rows: skip disabled, skip children inside a collapsed submenu
    return [...this.shadowRoot.querySelectorAll('.item:not([disabled])')].filter((b) => {
      const sub = b.closest('.sub');
      return !sub || sub.classList.contains('open');
    });
  }
  _roveTo(target, focus) {
    const list = this._focusables();
    if (!list.length) return;
    const to = list.includes(target) ? target : list[0];
    this.shadowRoot.querySelectorAll('.item').forEach((b) => { b.tabIndex = b === to ? 0 : -1; });
    if (focus) to.focus();
  }
  _move(from, delta) {
    const list = this._focusables();
    if (!list.length) return;
    const i = list.indexOf(from);
    this._roveTo(list[(i + delta + list.length) % list.length], true);
  }
  _onKey(e) {
    const item = e.target.closest && e.target.closest('.item');
    if (!item) return;
    const horiz = (this.getAttribute('mode') || 'vertical') === 'horizontal';
    const next = horiz ? 'ArrowRight' : 'ArrowDown';
    const prev = horiz ? 'ArrowLeft' : 'ArrowUp';
    switch (e.key) {
      case next: e.preventDefault(); this._move(item, 1); break;
      case prev: e.preventDefault(); this._move(item, -1); break;
      case 'Home': e.preventDefault(); this._roveTo(this._focusables()[0], true); break;
      case 'End': { e.preventDefault(); const f = this._focusables(); this._roveTo(f[f.length - 1], true); break; }
      case 'ArrowRight': if (item.classList.contains('parent')) { e.preventDefault(); this._toggleSub(item, true); this._roveTo(item, true); } break;
      case 'ArrowLeft': if (item.classList.contains('parent')) { e.preventDefault(); this._toggleSub(item, false); this._roveTo(item, true); } break;
      case 'Enter': case ' ':
        // Enter on a link is left native: it clicks the anchor and follows it. Space would only scroll.
        if (e.key === 'Enter' && isLinkRow(item)) break;
        e.preventDefault();
        if (isLinkRow(item)) item.click(); else this._activate(item);
        item.focus();
        break;
    }
  }
  _hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i) | 0; return h; }
}

export function defineAhaMenu(tag = 'aha-menu') {
  if (typeof customElements === 'undefined') return false;
  if (!customElements.get(tag)) customElements.define(tag, AhaMenu);
  return true;
}
if (typeof window !== 'undefined') defineAhaMenu();

export default { AhaMenu, defineAhaMenu };
