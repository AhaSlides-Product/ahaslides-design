/**
 * @ahaslides-product/design/aha-dropdown — the shared Dropdown primitive.
 *
 *   import '@ahaslides-product/design/aha-dropdown';   // registers <aha-dropdown> (+ <aha-icon>)
 *   <aha-dropdown label="Actions" items='[{"key":"rename","label":"Rename","icon":"system-pencil-simple"},{"type":"divider"},{"key":"delete","label":"Delete","icon":"system-trash","danger":true}]'></aha-dropdown>
 *
 * A trigger button that reveals a floating overlay of actions. The overlay is a Menu of the DS V3
 * item family, NOT a flat list: rows carry leading icons, a divider rules them off, an item can be
 * disabled or a red `danger` action, and a `{type:"group"}` splits sections. An item can ALSO carry
 * `children:[…]` — a submenu-parent: hovering it (or ArrowRight / Enter; ArrowLeft under dir="rtl") opens a SECOND floating
 * panel to the side (a flyout), positioned adjacent to the parent row, with edge-collision handling
 * (it flips to the other side when there's no room). ArrowLeft (ArrowRight under dir="rtl") / Escape closes the flyout back to the
 * parent. `items` is a list of:
 *   { key, label, description?, shortcut?, icon?, badge?, badgeKind?, disabled?, danger?, selected?, testid?, attrs? }   a leaf action row; `selected` makes its list a radio set (see Per-row selection below); `testid` is rendered as data-testid on the row; `attrs` passes `data-*` (except data-key) and `aria-label` through to the row, any other name is dropped; `description` is a smaller muted second line; `shortcut` draws the action's key (see Shortcuts below)
 *   { key, label, locked:true, plan?, featureKey?, upgradeBody?, … }    a plan-gated leaf (see Locked rows below)
 *   { key, label, icon?, children:[…], disabled?, testid?, attrs? }    a submenu-parent → adjacent flyout panel
 *   { type:"switch", key, label, checked?, description?, icon?, badge?, badgeKind?, disabled?, testid?, attrs? }   a setting row with a trailing DS Switch (see Switch rows below)
 *   { type:"divider" }                                a separator line
 *   { type:"group", label, children:[…] }             a titled section
 *
 * `slot="trigger"` replaces the default button with your own control (an icon-only `aha-button` for a kebab menu). The dropdown sets `aria-haspopup="menu"` and `aria-expanded` on it, opens on click, Enter, Space and ArrowDown, and returns focus to it; give it an accessible name.
 *
 * `placement` positions the overlay (bottomLeft default · bottomRight · topLeft · topRight) and
 * `trigger` is click (default) or hover. Open/close animates via the shared motion tokens on a
 * PERSISTENT panel (a class toggles — the subtree is never rebuilt on open), the caret rotates, and
 * every flyout fades/scales in on its own persistent node. It closes on outside-click, Escape (focus
 * returns to the trigger), or Tab past the last item. Tab from the trigger enters the menu; Tab / Shift+Tab step through the items. The trigger caret, the submenu caret, and every leading glyph are
 * summoned by name from the DS icon library via <aha-icon> — never inline.
 * ONE element, shadow-DOM CSS, themed only by --aha-* tokens → byte-identical in React and Vue.
 * Emits a composed `select` event (detail { key }), and `change` (detail { key, checked }) from a switch row. WAI-ARIA menu button with roving arrow nav.
 *
 * `loading` swaps the caret for the DS spinner and blocks opening, as aha-button's loading does.
 *
 * The open panel is shown in the browser top layer (Popover API, popover="manual") and placed with
 * position:fixed from the trigger's measured rect, so an `overflow:hidden` card, a transform or a
 * z-index ancestor cannot clip or cover it. It follows scroll and resize while open, opens on the
 * other vertical side when its own side lacks room, and stays 8px inside the viewport edges. Without
 * the Popover API the fixed panel still escapes an overflow ancestor (not a transformed one).
 *
 * Shortcuts: `shortcut` ("Mod+D", "Del", "Shift+Enter") on a leaf draws the shared DS shortcut chip (lib/shortcut-key.js:
 * ⌘D on a Mac, Ctrl D elsewhere) pinned to the row's trailing edge on the label line, also when the row has a
 * `description`, and before the crown on a locked row. Display only: the chip binds no key and is aria-hidden; the row
 * carries the key as aria-keyshortcuts ("Meta+D" on a Mac, "Control+D" elsewhere). The chip draws on gray-35 (#EBEBEB),
 * lighter than the Button and Tooltip wash, in the row's muted text colour, the disabled colour on a disabled row and
 * the row colour on a danger row.
 *
 * Badges: `badge` ("Beta", "New") on a leaf or a switch row draws the shared <aha-badge> kind tag right after the label,
 * before a shortcut chip or the crown: "New" takes kind="new" (Vivid Pink 5%), any other text kind="beta" (grey). The
 * chip is aria-hidden and the row's accessible name gains ", Beta" from visually hidden text. `badgeKind` ("new" or
 * "beta") sets the kind outright, so a translated label ("Neu", "Mới") keeps the New tag; without it the text decides.
 *
 * Switch rows: `{type:"switch"}` is role="menuitemcheckbox" with aria-checked and draws the shared <aha-switch> at its
 * trailing edge (inert and aria-hidden: the row is the control). Click, Enter or Space flips it in place: the menu stays
 * open, focus stays on the row, and a composed `change` event fires with detail { key, checked } (never `select`).
 * `checked` is controllable: re-setting `items` with only switch `checked` values changed updates the switches in
 * place, without rebuilding the menu.
 *
 * Locked rows: a leaf with `locked:true` keeps its normal look and shows the shared <aha-paywall> crown at its
 * trailing edge. Clicking it, or Enter / Space on it, opens that row's Paywall popover beside the row (below or
 * above when there is no room to the side, via fitPaywall) and never emits `select`. `plan` (pro default ·
 * essential), `featureKey` and `upgradeBody` feed the paywall's required-plan, feature-key and body; the label is
 * its title. Tab from the row moves into the popover's Upgrade button (a row's popover never shows See all plans: the dropdown does not pass `show-plans`); Escape closes the popover
 * first (focus back on the row), a second Escape closes the menu. The paywall's composed `paywall-shown`,
 * `paywall-upgrade` and `paywall-plans` events bubble out of the dropdown; choosing Upgrade also
 * closes the menu. `disabled` wins over `locked`.
 *
 * `open` (attribute and property) reflects the panel state: set it to open or close the panel from
 * code. A composed `open` / `close` event (no detail) fires whenever the user opens or closes it
 * (trigger, keyboard, hover, outside-click, Escape, Tab out, choosing an item: `close` then `select`);
 * setting `open` yourself fires neither, as on aha-popover. open="false" (what React 18 writes for open={false}) counts as closed; React 18: open={isOpen ? '' : undefined}, React 19: open={isOpen}.
 *
 * `value` turns the dropdown into a short single-choice picker (a role picker with descriptions):
 * the leaf whose `key` equals `value` is the selected row (brand-tinted, semibold, no check mark),
 * leaf rows become `menuitemradio` with `aria-checked`, and choosing a leaf sets `value`, closes the
 * panel and emits `select`. Without a `label`, the trigger shows the selected row's label; an explicit
 * `label` wins. Opening focuses the selected row. With no `value` attribute every row stays a plain
 * `menuitem` action. For a form field use Select, not this.
 *
 * Per-row selection: `selected` (true or false) on a leaf marks the current choice inside ONE list (the root
 * `items`, a group's `children` or a submenu's `children`), such as a Visibility submenu. Every plain leaf of that
 * list becomes `menuitemradio` with `aria-checked`, the `selected:true` row takes the same selected look as `value`,
 * and rows in other lists stay plain `menuitem`. Choosing a row emits `select` as usual but never moves the mark:
 * re-set `items` with the new `selected` to move it. `value` never touches these rows, and opening the menu does not
 * focus them. Switch, locked and submenu-parent rows are never part of the set.
 */
const SPINNER = '<svg class="spin" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="28" stroke-dashoffset="10"/></svg>'; // ds-lint-allow: svg (animated loading spinner — motion chrome, not a static catalogue glyph)
const PLACEMENTS = ['bottomLeft', 'bottomRight', 'topLeft', 'topRight'];
const GAP = 6;
const EDGE = 8;
const LOCK_GAP = 8;
const PLAN_DESCRIPTION = { pro: 'Requires the Pro plan.', essential: 'Requires the Essential plan.' };
const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
const supportsTopLayer = typeof HTMLElement !== 'undefined' && typeof HTMLElement.prototype.showPopover === 'function';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PASSTHROUGH_ATTRIBUTE = /^(data-(?!key$)[a-z0-9-]+|aria-label)$/;
const rowAttributes = (it) => {
  let out = it.testid ? ` data-testid="${esc(it.testid)}"` : '';
  if (it.attrs && typeof it.attrs === 'object') {
    for (const [name, value] of Object.entries(it.attrs)) {
      if (!PASSTHROUGH_ATTRIBUTE.test(name) || value == null || value === false) continue;
      if (name === 'data-testid' && it.testid) continue;
      out += ` ${name}="${esc(value === true ? '' : value)}"`;
    }
  }
  return out;
};
import './icons.js';   // registers <aha-icon> so the trigger caret + leading glyphs resolve from the DS library
import { fitPaywall } from './aha-paywall.js';
import './aha-switch.js';
import './aha-badge.js';
import { SHORTCUT_CHIP_STYLE, fillShortcutChip, ariaKeyShortcuts } from './shortcut-key.js';

// Kept out of the CSS string, which ships unminified. Hover is a neutral grey wash, not a brand tint: an action row is not a selection.
// The top-layer [popover] reset drops the UA inset, margin and overflow (which would clip the flyouts); a closed panel is display:none (the .panel display:flex
// would otherwise override the UA rule and keep it laid out), so its enter fade starts from @starting-style. Each flyout is a persistent node toggled by .open, so its transition fires.
const STYLE = `
  :host{ display:inline-block; font-family:var(--aha-font-product,"Plus Jakarta Sans",sans-serif); font-size:14px }
  .dd{ position:relative; display:inline-block }
  .trigger{ display:inline-flex; align-items:center; gap:8px; height:40px; padding:0 14px;
    border:1px solid var(--aha-border-default,#E3E3E3); border-radius:var(--aha-radius-default,8px);
    background:var(--aha-bg-container,#FFFFFF); color:var(--aha-text-default,#1A1A1A); font:inherit; font-weight:600; cursor:pointer;
    transition:border-color var(--aha-motion-fast,.1s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)), background var(--aha-motion-fast,.1s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)) }
  .trigger:hover{ border-color:var(--aha-border-hover,#E70E68) }
  .trigger:focus-visible{ outline:2px solid var(--aha-border-focus,#E70E68); outline-offset:2px }
  .trigger .spin{ flex:none; width:16px; height:16px; animation:aha-spin .35s linear infinite }
  @keyframes aha-spin{ to{ transform:rotate(360deg) } }
  :host([loading]) .trigger{ cursor:progress }
  .caret{ display:inline-flex; color:var(--aha-icon-muted,#8A8A8A);
    transition:transform var(--aha-motion-mid,.2s) var(--aha-ease-in-out,cubic-bezier(0.645,0.045,0.355,1)) }
  .dd.open .caret{ transform:rotate(180deg) }
  .dd.custom-trigger .trigger{ display:none }
  .probe{ position:fixed; top:0; left:0; width:0; height:0; pointer-events:none; visibility:hidden }
  .panel{ position:absolute; width:max-content; min-width:210px; max-width:min(320px, 90vw); box-sizing:border-box; z-index:20;
    display:flex; flex-direction:column; gap:2px; padding:4px;
    border:1px solid var(--aha-border-default,#E3E3E3); border-radius:var(--aha-radius-default,8px);
    background:var(--aha-bg-elevated,#FFFFFF); box-shadow:0 6px 20px rgba(0,0,0,.10);
    opacity:0; visibility:hidden; transform:translateY(-4px);
    transition:opacity var(--aha-motion-mid,.2s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)), transform var(--aha-motion-mid,.2s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)), visibility var(--aha-motion-mid,.2s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)) }
  .dd.open > .panel{ opacity:1; visibility:visible; transform:translateY(0) }
  .dd.open > .panel, .flyout-host.open > .flyout{ transition-property:opacity,transform }
  .dd.bottomLeft > .panel{ top:calc(100% + 6px); left:0; transform-origin:top left }
  .dd.bottomRight > .panel{ top:calc(100% + 6px); right:0; transform-origin:top right }
  .dd.topLeft > .panel{ bottom:calc(100% + 6px); left:0; transform-origin:bottom left; transform:translateY(4px) }
  .dd.topRight > .panel{ bottom:calc(100% + 6px); right:0; transform-origin:bottom right; transform:translateY(4px) }
  .dd.topLeft.open > .panel, .dd.topRight.open > .panel{ transform:translateY(0) }
  .panel[popover]:not(:popover-open){ display:none }
  .dd:not(.open) > .panel:not([popover]){ display:none }
  .panel[popover]{ inset:auto; margin:0; overflow:visible; color:var(--aha-text-default,#1A1A1A) }
  @starting-style{
    .dd.open > .panel{ opacity:0; visibility:hidden; transform:translateY(-4px) }
    .dd.topLeft.open > .panel, .dd.topRight.open > .panel{ transform:translateY(4px) }
  }
  .item{ display:flex; align-items:center; gap:10px; min-height:40px; padding:8px 12px; border:0; text-align:start; width:100%;
    box-sizing:border-box; border-radius:var(--aha-radius-xs,4px); background:transparent; color:var(--aha-text-default,#1A1A1A);
    font:inherit; font-weight:var(--aha-weight-regular,400); cursor:pointer;
    transition:background var(--aha-motion-fast,.1s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)), color var(--aha-motion-fast,.1s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)) }
  .item:not(.selected):not([disabled]):hover{ background:var(--aha-bg-hover,#F7F7F7) }
  .item.selected{ background:var(--aha-bg-accent,#E70E680D); color:var(--aha-text-default,#1A1A1A); font-weight:var(--aha-weight-semibold,600) }
  .item:focus-visible{ outline:2px solid var(--aha-border-focus,#E70E68); outline-offset:-2px }
  .item[disabled]{ color:var(--aha-text-disabled,#B5B5B5); cursor:not-allowed }
  .item.danger{ color:var(--aha-color-error,#1A1A1A) }
  .item.parent[aria-expanded="true"]{ background:var(--aha-bg-accent,#E70E680D); color:var(--aha-text-default,#1A1A1A) }
  .label{ flex:1 1 auto; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
  .text{ flex:1 1 auto; min-width:0; display:flex; flex-direction:column; gap:var(--aha-space-6,6px) }
  .description{ overflow-wrap:anywhere; font-size:var(--aha-size-sm,12px); line-height:16px; font-weight:var(--aha-weight-regular,400);
    color:var(--aha-text-secondary,#4A4A4A) }
  .item[disabled] .description{ color:var(--aha-text-disabled,#B5B5B5) }
  aha-icon{ flex:0 0 auto; color:currentColor }
  .item > aha-icon{ color:var(--aha-icon-default,#4A4A4A) }
  .item.danger > aha-icon, .item[disabled] > aha-icon{ color:currentColor }
  .item .shortcut{ margin-inline-start:auto; color:var(--aha-text-secondary,#4A4A4A); background:var(--aha-gray-35,#EBEBEB) }
  .item.danger:not([disabled]) .shortcut{ color:inherit }
  .item[disabled] .shortcut{ color:var(--aha-text-disabled,#B5B5B5) }
  .label-line{ display:flex; align-items:center; gap:var(--aha-space-10,10px); min-width:0 }
  .label-line > .shortcut{ margin-block:calc(-1 * var(--aha-space-4,4px)) }
  .sub-caret{ flex:0 0 auto; display:inline-flex; color:var(--aha-icon-muted,#8A8A8A) }
  :host(:dir(rtl)) .sub-caret aha-icon{ transform:scaleX(-1) }
  .item.parent[aria-expanded="true"] .sub-caret{ color:currentColor }
  .group-title{ padding:8px 12px 4px; font-size:11px; font-weight:600; letter-spacing:.4px; text-transform:uppercase;
    color:var(--aha-text-tertiary,#616161) }
  .divider{ height:1px; margin:4px 8px; background:var(--aha-border-disabled,#EBEBEB); border:0 }
  .flyout-host{ position:relative; display:block }
  .flyout{ position:absolute; top:-7px; inset-inline-start:100%; margin-inline-start:4px; width:max-content; min-width:190px; max-width:min(320px, 90vw); box-sizing:border-box; z-index:21;
    display:flex; flex-direction:column; gap:2px; padding:4px;
    border:1px solid var(--aha-border-default,#E3E3E3); border-radius:var(--aha-radius-default,8px);
    background:var(--aha-bg-elevated,#FFFFFF); box-shadow:0 6px 20px rgba(0,0,0,.10);
    opacity:0; visibility:hidden; transform:scale(.96); transform-origin:top left;
    transition:opacity var(--aha-motion-mid,.2s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)), transform var(--aha-motion-mid,.2s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)), visibility var(--aha-motion-mid,.2s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)) }
  .flyout.flip{ inset-inline-start:auto; inset-inline-end:100%; margin-inline-start:0; margin-inline-end:4px; transform-origin:top right }
  :host(:dir(rtl)) .flyout{ transform-origin:top right }
  :host(:dir(rtl)) .flyout.flip{ transform-origin:top left }
  .flyout-host.open > .flyout{ opacity:1; visibility:visible; transform:scale(1) }
  .lock-host{ position:relative; display:block }
  .item.locked{ padding-inline-end:calc(var(--aha-space-12,12px) + var(--aha-space-16,16px) + var(--aha-space-10,10px)) }
  .item.locked[aria-expanded="true"]{ background:var(--aha-bg-hover,#F7F7F7) }
  .lock-host > .lock{ position:absolute; top:0; bottom:0; inset-inline-end:var(--aha-space-12,12px); display:flex; align-items:center; cursor:pointer }
  .lock-host > .lock::part(anchor){ pointer-events:none }
  .lock-host > .lock[placement="right"]{ inset-inline-end:calc(-1 * (var(--aha-space-4,4px) + 1px)); padding-inline-end:calc(var(--aha-space-12,12px) + var(--aha-space-4,4px) + 1px) }
  .item.badged .label{ flex:0 1 auto }
  .item > .badge, .label-line > .badge{ flex:0 0 auto }
  .item.switch > aha-switch{ flex:0 0 auto; margin-inline-start:auto; pointer-events:none }
  .assistive{ position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap }
`;

export class AhaDropdown extends HTMLElement {
  static get observedAttributes() { return ['label', 'items', 'placement', 'trigger', 'value', 'loading', 'open']; }
  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', v === '' || (v !== 'false' && !!v)); }
  connectedCallback() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    if (this.getAttribute('open') === 'false') this.removeAttribute('open');
    this._onDocClick = (e) => { if (!this.contains(e.target)) this._setOpen(false); };
    this._onOutsidePointer = (e) => { if (!e.composedPath().includes(this)) this._setOpen(false); };
    this._onHostKey ??= (e) => this._onKey(e);
    this.addEventListener('keydown', this._onHostKey);
    document.addEventListener('click', this._onDocClick);
    document.addEventListener('pointerdown', this._onOutsidePointer, true);
    this._render();
  }
  disconnectedCallback() {
    document.removeEventListener('click', this._onDocClick);
    document.removeEventListener('pointerdown', this._onOutsidePointer, true);
    this._track(false, true);
    if (this._lockWatch) this._lockWatch.disconnect();
  }
  attributeChangedCallback(name, _old, value) {
    if (!this.shadowRoot) return;
    if (name === 'open' && value === 'false') { this.removeAttribute('open'); return; }
    if (name === 'open') { if (this.open !== this._isOpen()) this._setOpen(this.open, false, false); return; }
    if (name === 'value') this._syncValue();
    else if (name === 'items' && this._syncSwitches()) return;
    else this._render();
  }
  _syncValue() {
    const root = this.shadowRoot;
    if (!root) return;
    const picker = this.hasAttribute('value');
    const value = this.getAttribute('value');
    let selectedLabel = '';
    root.querySelectorAll('.item:not(.parent):not(.locked):not(.switch):not([data-choice])').forEach((row) => {
      const on = picker && row.getAttribute('data-key') === value;
      row.classList.toggle('selected', on);
      row.setAttribute('role', picker ? 'menuitemradio' : 'menuitem');
      if (picker) row.setAttribute('aria-checked', String(on)); else row.removeAttribute('aria-checked');
      if (on && !selectedLabel) selectedLabel = row.querySelector('.label').textContent;
    });
    const triggerLabel = root.querySelector('.trigger-label');
    if (triggerLabel) triggerLabel.textContent = this.getAttribute('label') || selectedLabel || 'Menu';
  }
  // switch `checked` is left out, so a host re-setting items to drive a switch keeps the persistent rows
  _shape(items) {
    return JSON.stringify(items, (_key, v) => (v && v.type === 'switch' ? { ...v, checked: undefined } : v));
  }
  _switchItems(items, out = []) {
    items.forEach((it) => {
      if (!it) return;
      if (it.type === 'switch') out.push(it);
      else if (Array.isArray(it.children)) this._switchItems(it.children, out);
    });
    return out;
  }
  _syncSwitches() {
    const items = this._items();
    if (this._renderedShape === undefined || this._shape(items) !== this._renderedShape) return false;
    const rows = this.shadowRoot.querySelectorAll('.item.switch');
    this._switchItems(items).forEach((it, i) => { if (rows[i]) this._setSwitch(rows[i], !!it.checked); });
    return true;
  }
  _setSwitch(row, checked) {
    row.setAttribute('aria-checked', String(checked));
    const toggle = row.querySelector(':scope > aha-switch');
    if (toggle) toggle.toggleAttribute('checked', checked);
  }
  _toggleSwitch(row) {
    const checked = row.getAttribute('aria-checked') !== 'true';
    this._setSwitch(row, checked);
    this._roveTo(row, true);
    this.dispatchEvent(new CustomEvent('change', { bubbles: true, composed: true, detail: { key: row.getAttribute('data-key'), checked } }));
  }
  _selectedRow() { return this.shadowRoot.querySelector('.item.selected:not([disabled]):not([data-choice])'); }
  _items() { try { return JSON.parse(this.getAttribute('items') || '[]'); } catch { return []; } }
  _placement() { const p = this.getAttribute('placement'); return PLACEMENTS.includes(p) ? p : 'bottomLeft'; }
  _isOpen() { const dd = this.shadowRoot.querySelector('.dd'); return !!(dd && dd.classList.contains('open')); }
  // enabled rows that belong DIRECTLY to a panel scope (root menu or a flyout) — groups and
  // flyout-hosts pass through, but a nested flyout's own rows do NOT (they're a separate panel).
  _enabledIn(scope) {
    return [...scope.querySelectorAll('.item:not([disabled])')].filter((b) => {
      const fly = b.closest('.flyout');
      const own = fly || this._rootPanel();
      return own === scope;
    });
  }
  _slottedTrigger() { const slot = this.shadowRoot.querySelector('slot[name="trigger"]'); return slot ? slot.assignedElements()[0] || null : null; }
  _trigger() { return this._slottedTrigger() || this.shadowRoot.querySelector('.trigger'); }
  _focusTrigger() {
    const t = this._trigger();
    if (!t) return;
    const inner = t.shadowRoot && t.shadowRoot.querySelector('button, a');
    (inner || t).focus();
  }
  _syncTrigger() {
    const custom = this._slottedTrigger();
    this.shadowRoot.querySelector('.dd').classList.toggle('custom-trigger', !!custom);
    if (custom) {
      custom.setAttribute('aria-haspopup', 'menu');
      custom.setAttribute('aria-expanded', String(this._isOpen()));
    }
  }
  _rootPanel() { return this.shadowRoot.querySelector('.panel'); }
  _enabled() { return this._rootPanel() ? this._enabledIn(this._rootPanel()) : []; }
  _setOpen(open, focusItem, emit = true) {
    const dd = this.shadowRoot.querySelector('.dd');
    if (!dd) return;
    if (open && this.hasAttribute('loading')) return;
    const changed = open !== dd.classList.contains('open');
    if (open && changed) this._showPanel();
    dd.classList.toggle('open', open);
    if (changed) { this._track(open); this.toggleAttribute('open', open); }
    const t = this._trigger();
    if (t) t.setAttribute('aria-expanded', String(open));
    if (!open) this._closeAllFlyouts();           // collapse every open flyout when the overlay closes
    if (!open) this._closeLocks(this.shadowRoot);
    // the closing menu stays painted during its fade, so a roved tabindex=0 item would catch the browser's default Tab
    if (!open) this.shadowRoot.querySelectorAll('.item').forEach((b) => { b.tabIndex = -1; });
    if (open && focusItem) this._roveTo(this._selectedRow() || this._enabled()[0], true);
    if (changed && emit) this.dispatchEvent(new CustomEvent(open ? 'open' : 'close', { bubbles: true, composed: true }));
  }
  _showPanel() {
    const panel = this._rootPanel();
    clearTimeout(this._hideTimer);
    this._hideTimer = 0;
    if (panel && panel.hasAttribute('popover') && panel.isConnected && !panel.matches(':popover-open')) panel.showPopover();
  }
  // stays in the top layer until the exit fade ends, or the panel would vanish mid-transition
  _hidePanel(immediately) {
    const panel = this._rootPanel();
    if (!panel || !panel.hasAttribute('popover')) return;
    const hide = () => { this._hideTimer = 0; if (panel.matches(':popover-open')) panel.hidePopover(); };
    clearTimeout(this._hideTimer);
    const fadeSeconds = parseFloat(getComputedStyle(panel).transitionDuration) || 0;
    if (immediately || !fadeSeconds) hide();
    else this._hideTimer = setTimeout(hide, fadeSeconds * 1000 + 50);
  }
  _track(on, immediately) {
    if (on && !this._tracking) {
      this._tracking = true;
      this._schedulePlace = this._schedulePlace || (() => {
        if (this._placeFrame) return;
        this._placeFrame = requestAnimationFrame(() => { this._placeFrame = 0; this._place(); });
      });
      window.addEventListener('resize', this._schedulePlace);
      window.addEventListener('scroll', this._schedulePlace, true);
      this._place();
    } else if (!on && this._tracking) {
      this._tracking = false;
      window.removeEventListener('resize', this._schedulePlace);
      window.removeEventListener('scroll', this._schedulePlace, true);
      cancelAnimationFrame(this._placeFrame);
      this._placeFrame = 0;
      this._hidePanel(immediately);
    } else if (!on && immediately) this._hidePanel(true);
  }
  // Without the Popover API a transformed ancestor becomes the fixed containing block; the probe cancels its offset.
  _place() {
    const panel = this._rootPanel();
    const dd = this.shadowRoot.querySelector('.dd');
    const probe = this.shadowRoot.querySelector('.probe');
    if (!panel || !dd || !probe || !this._tracking) return;
    const preferred = this._placement();
    const anchor = dd.getBoundingClientRect();
    const width = panel.offsetWidth, height = panel.offsetHeight;
    const viewportWidth = document.documentElement.clientWidth, viewportHeight = window.innerHeight;
    const below = viewportHeight - anchor.bottom - GAP - EDGE, above = anchor.top - GAP - EDGE;
    let onTop = preferred.startsWith('top');
    if (!onTop && height > below && above > below) onTop = true;
    else if (onTop && height > above && below > above) onTop = false;
    const alignRight = preferred.endsWith('Right');
    const top = clamp(onTop ? anchor.top - GAP - height : anchor.bottom + GAP, EDGE, Math.max(EDGE, viewportHeight - height - EDGE));
    const left = clamp(alignRight ? anchor.right - width : anchor.left, EDGE, Math.max(EDGE, viewportWidth - width - EDGE));
    const origin = panel.hasAttribute('popover') && panel.matches(':popover-open') ? { top: 0, left: 0 } : probe.getBoundingClientRect();
    Object.assign(panel.style, { position: 'fixed', top: `${top - origin.top}px`, left: `${left - origin.left}px`, right: 'auto', bottom: 'auto' });
    const side = (onTop ? 'top' : 'bottom') + (alignRight ? 'Right' : 'Left');
    PLACEMENTS.forEach((p) => dd.classList.toggle(p, p === side));
    const lock = this._openLock();
    if (lock) { this._fitLock(lock); lock._position(); }
  }
  _closeAllFlyouts() {
    this.shadowRoot.querySelectorAll('.flyout-host.open').forEach((h) => {
      h.classList.remove('open');
      const p = h.querySelector(':scope > .item.parent');
      if (p) p.setAttribute('aria-expanded', 'false');
    });
  }
  // open the flyout owned by a parent row; measure to flip when it would overflow the viewport
  _openFlyout(parent) {
    const host = parent.parentElement;
    if (!host || !host.classList.contains('flyout-host')) return null;
    const fly = host.querySelector(':scope > .flyout');
    if (!fly) return null;
    host.classList.add('open');
    parent.setAttribute('aria-expanded', 'true');
    fly.classList.remove('flip');
    // edge-collision: if the flyout runs past the viewport on its opening side, flip it to the other side when that side has more room
    const r = fly.getBoundingClientRect(), m = host.getBoundingClientRect();
    const vw = window.innerWidth || document.documentElement.clientWidth;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const overflows = rtl ? r.left < 4 : r.right > vw - 4;
    const roomAhead = rtl ? m.left : vw - m.right, roomBehind = rtl ? vw - m.right : m.left;
    if (overflows && roomBehind > roomAhead) fly.classList.add('flip');
    return fly;
  }
  _closeFlyout(parent) {
    const host = parent.parentElement;
    if (!host || !host.classList.contains('flyout-host')) return;
    host.classList.remove('open');
    parent.setAttribute('aria-expanded', 'false');
    this._closeLocks(host);
  }
  _lockOf(row) {
    const host = row && row.classList.contains('locked') ? row.parentElement : null;
    return host ? host.querySelector(':scope > .lock') : null;
  }
  _openLock() { return this.shadowRoot.querySelector('.lock[open]'); }
  _closeLocks(scope) { scope.querySelectorAll('.lock[open]').forEach((lock) => { lock.open = false; }); }
  _toggleLock(row) {
    const lock = this._lockOf(row);
    if (!lock || typeof lock.togglePopover !== 'function') return;
    if (!lock.open) this._fitLock(lock);
    lock.togglePopover({ source: row });
    this._roveTo(row, true);
  }
  _fitLock(lock) {
    const pop = lock.shadowRoot && lock.shadowRoot.querySelector('.pop');
    if (!pop) return;
    lock.setAttribute('placement', 'right');
    const anchor = lock.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth, viewportHeight = document.documentElement.clientHeight;
    const middle = anchor.top + anchor.height / 2;
    const fitsBeside = anchor.right + LOCK_GAP + pop.offsetWidth + EDGE <= viewportWidth
      && middle - pop.offsetHeight / 2 >= EDGE && middle + pop.offsetHeight / 2 <= viewportHeight - EDGE;
    if (!fitsBeside) { lock.setAttribute('placement', 'bottom'); fitPaywall(lock); return; }
    lock.removeAttribute('align');
    lock.style.removeProperty('--aha-paywall-shift');
  }
  _focusLockButton(lock, which) {
    const button = lock.shadowRoot && lock.shadowRoot.querySelector(which);
    if (!button) return;
    (button.shadowRoot && button.shadowRoot.querySelector('button') || button).focus();
  }
  _onLockTab(e, lock) {
    const row = lock.parentElement.querySelector(':scope > .item');
    const path = e.composedPath();
    const on = (which) => path.includes(lock.shadowRoot.querySelector(which));
    if (e.shiftKey && on('.upgrade')) { e.preventDefault(); this._roveTo(row, true); return; }
    const last = lock.shadowRoot.querySelector('.plans').hidden ? '.upgrade' : '.plans';
    if (!e.shiftKey && on(last)) { lock.open = false; this._onTab(e, row, false); }
  }
  _roveTo(target, focus) {
    if (!target) return;
    // scope roving to the panel the target lives in so tabIndex within a flyout is independent
    const panel = target.closest('.flyout') || this._rootPanel();
    if (!panel) return;
    const lock = this._openLock();
    if (lock && lock.parentElement !== target.parentElement) lock.open = false;
    this._enabledIn(panel).forEach((b) => { b.tabIndex = b === target ? 0 : -1; });
    if (focus) target.focus();
  }
  _move(from, delta) {
    const panel = from.closest('.flyout') || this._rootPanel();
    if (!panel) return;
    const enabled = this._enabledIn(panel);
    if (!enabled.length) return;
    const i = enabled.indexOf(from);
    this._roveTo(enabled[(i + delta + enabled.length) % enabled.length], true);
  }
  _onKey(e) {
    const origin = e.composedPath()[0];
    const item = origin.closest && origin.closest('.item');
    const custom = this._slottedTrigger();
    const onTrigger = !!(origin.closest && origin.closest('.trigger')) || !!(custom && e.composedPath().includes(custom));
    const inLock = e.composedPath().find((node) => node.classList && node.classList.contains('lock') && node.localName === 'aha-paywall');
    if (e.key === 'Escape' && this._openLock()) {
      e.preventDefault();
      const lock = this._openLock();
      lock.open = false;
      this._roveTo(lock.parentElement.querySelector(':scope > .item'), true);
      return;
    }
    if (inLock) { if (e.key === 'Tab') this._onLockTab(e, inLock); return; }
    if (e.key === 'Escape') {
      // Escape inside an open flyout closes the flyout first (back to its parent), not the whole menu
      if (item) {
        const fly = item.closest('.flyout');
        if (fly) { e.preventDefault(); const parent = fly.parentElement.querySelector(':scope > .item.parent'); this._closeFlyout(parent); this._roveTo(parent, true); return; }
      }
      if (this._isOpen()) { e.preventDefault(); this._setOpen(false); this._focusTrigger(); }
      return;
    }
    if (e.key === 'Tab') { this._onTab(e, item, onTrigger); return; }
    if (onTrigger && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault(); this._setOpen(true, true); return;
    }
    if (!item) return;
    const isParent = item.classList.contains('parent');
    const inlineKey = getComputedStyle(this).direction === 'rtl' ? ({ ArrowRight: 'ArrowLeft', ArrowLeft: 'ArrowRight' }[e.key] || e.key) : e.key;
    switch (inlineKey) {
      case 'ArrowDown': e.preventDefault(); this._move(item, 1); break;
      case 'ArrowUp': e.preventDefault(); this._move(item, -1); break;
      case 'Home': e.preventDefault(); { const p = item.closest('.flyout') || this._rootPanel(); this._roveTo(this._enabledIn(p)[0], true); } break;
      case 'End': { e.preventDefault(); const p = item.closest('.flyout') || this._rootPanel(); const en = this._enabledIn(p); this._roveTo(en[en.length - 1], true); break; }
      case 'ArrowRight':
        if (isParent) { e.preventDefault(); const fly = this._openFlyout(item); if (fly) { const first = this._enabledIn(fly)[0]; if (first) this._roveTo(first, true); } }
        break;
      case 'ArrowLeft': {
        const fly = item.closest('.flyout');
        if (fly) { e.preventDefault(); const parent = fly.parentElement.querySelector(':scope > .item.parent'); this._closeFlyout(parent); this._roveTo(parent, true); }
        break;
      }
      case 'Enter': case ' ':
        e.preventDefault();
        if (isParent) { const fly = this._openFlyout(item); if (fly) { const first = this._enabledIn(fly)[0]; if (first) this._roveTo(first, true); } }
        else this._activate(item);
        break;
    }
  }
  _onTab(e, item, onTrigger) {
    if (!this._isOpen()) return;
    const lock = this._lockOf(item);
    if (lock && lock.open && !e.shiftKey) { e.preventDefault(); this._focusLockButton(lock, '.upgrade'); return; }
    const enabled = this._enabled();
    if (onTrigger) {
      if (e.shiftKey || !enabled.length) { this._setOpen(false); return; }
      e.preventDefault();
      this._roveTo(enabled[0], true);
      return;
    }
    const index = item && !item.closest('.flyout') ? enabled.indexOf(item) : -1;
    const step = e.shiftKey ? -1 : 1;
    if (index !== -1 && enabled[index + step]) { e.preventDefault(); this._roveTo(enabled[index + step], true); return; }
    if (index !== -1 && e.shiftKey) { e.preventDefault(); this._focusTrigger(); return; }
    this._setOpen(false);
    this._focusTrigger();
  }
  _activate(b) {
    if (b.hasAttribute('disabled')) return;
    if (b.classList.contains('locked')) { this._toggleLock(b); return; }
    this._closeLocks(this.shadowRoot);
    if (b.classList.contains('parent')) { const fly = this._openFlyout(b); if (fly) { const first = this._enabledIn(fly)[0]; if (first) this._roveTo(first, true); } return; }
    if (b.classList.contains('switch')) { this._toggleSwitch(b); return; }
    if (this.hasAttribute('value') && !b.hasAttribute('data-choice')) this.setAttribute('value', b.getAttribute('data-key'));
    this._setOpen(false);
    this._focusTrigger();
    this.dispatchEvent(new CustomEvent('select', { bubbles: true, composed: true, detail: { key: b.getAttribute('data-key') } }));
  }
  _isChoiceLeaf(it) {
    return !!it && it.type !== 'divider' && it.type !== 'group' && it.type !== 'switch'
      && !(Array.isArray(it.children) && it.children.length) && !(it.locked && !it.disabled);
  }
  _listHtml(list) {
    const choice = list.some((it) => this._isChoiceLeaf(it) && typeof it.selected === 'boolean');
    return list.map((it) => this._rowHtml(it, choice && this._isChoiceLeaf(it))).join('');
  }
  _rowHtml(it, choice = false) {
    if (it && it.type === 'divider') return `<div class="divider" role="separator"></div>`;
    if (it && it.type === 'group') {
      const gid = 'g' + Math.abs(this._hash(it.label || '')).toString(36);
      const kids = this._listHtml(it.children || []);
      return `<div role="group" aria-labelledby="${gid}"><div class="group-title" id="${gid}">${esc(it.label || '')}</div>${kids}</div>`;
    }
    const icon = it.icon ? `<aha-icon name="${esc(it.icon)}" size="16" aria-hidden="true"></aha-icon>` : '';
    const isParent = Array.isArray(it.children) && it.children.length;
    if (isParent) {
      // submenu-parent: a menuitem that opens a flyout. The flyout is a PERSISTENT sibling built here
      // once — open/close toggles a class on the host, so the fade/scale transition fires.
      const caret = `<span class="sub-caret"><aha-icon name="system-caret-right" size="16" aria-hidden="true"></aha-icon></span>`;
      const kids = this._listHtml(it.children);
      return `<div class="flyout-host">` +
        `<button class="item parent" part="item" role="menuitem" aria-haspopup="menu" aria-expanded="false" tabindex="-1"` +
        ` data-key="${esc(it.key)}"${rowAttributes(it)}${it.disabled ? ' disabled' : ''}>${icon}<span class="label">${esc(it.label)}</span>${caret}</button>` +
        `<div class="flyout" part="flyout" role="menu">${kids}</div>` +
        `</div>`;
    }
    const isSwitch = it.type === 'switch';
    const badgeText = typeof it.badge === 'string' ? it.badge.trim() : '';
    const badgeKind = it.badgeKind === 'new' || it.badgeKind === 'beta' ? it.badgeKind : (badgeText.toLowerCase() === 'new' ? 'new' : 'beta');
    const badge = badgeText ? `<aha-badge class="badge" part="badge" kind="${badgeKind}" text="${esc(badgeText)}" aria-hidden="true"></aha-badge>` : '';
    const badgeName = badgeText ? `<span class="assistive">, ${esc(badgeText)}</span>` : '';
    const hasDescription = typeof it.description === 'string' && it.description !== '';
    const descriptionId = hasDescription ? 'd' + Math.abs(this._hash(String(it.key))).toString(36) : '';
    const shortcut = !isSwitch && typeof it.shortcut === 'string' && it.shortcut.trim() !== '' ? it.shortcut : '';
    const chip = shortcut ? `<kbd class="shortcut" part="shortcut" aria-hidden="true" data-shortcut="${esc(shortcut)}"></kbd>` : '';
    const label = `<span class="label">${esc(it.label)}</span>${badgeName}`;
    const text = hasDescription
      ? `<span class="text">${chip || badge ? `<span class="label-line">${label}${badge}${chip}</span>` : label}<span class="description" part="description" id="${descriptionId}">${esc(it.description)}</span></span>`
      : label + badge + chip;
    if (isSwitch) {
      return `<button class="item switch${badge ? ' badged' : ''}" part="item" role="menuitemcheckbox" aria-checked="${it.checked ? 'true' : 'false'}"` +
        `${descriptionId ? ` aria-describedby="${descriptionId}"` : ''} tabindex="-1" data-key="${esc(it.key)}"${rowAttributes(it)}${it.disabled ? ' disabled' : ''}>` +
        `${icon}${text}<aha-switch part="switch" inert aria-hidden="true"${it.checked ? ' checked' : ''}${it.disabled ? ' disabled' : ''}></aha-switch></button>`;
    }
    const locked = !!it.locked && !it.disabled;
    const plan = it.plan === 'essential' ? 'essential' : 'pro';
    const lockId = locked ? 'l' + Math.abs(this._hash(String(it.key))).toString(36) : '';
    const describedBy = [descriptionId, lockId].filter(Boolean).join(' ');
    const role = choice ? ` role="menuitemradio" aria-checked="${it.selected === true}" data-choice` : ' role="menuitem"';
    const row = `<button class="item${it.danger ? ' danger' : ''}${locked ? ' locked' : ''}${badge ? ' badged' : ''}${choice && it.selected === true ? ' selected' : ''}" part="item"${role}` +
      `${locked ? ' aria-haspopup="dialog" aria-expanded="false"' : ''}${describedBy ? ` aria-describedby="${describedBy}"` : ''}${shortcut ? ` aria-keyshortcuts="${esc(ariaKeyShortcuts(shortcut))}"` : ''} tabindex="-1" data-key="${esc(it.key)}"${rowAttributes(it)}${it.disabled ? ' disabled' : ''}>` +
      `${icon}${text}${locked ? `<span class="assistive" id="${lockId}">${PLAN_DESCRIPTION[plan]}</span>` : ''}</button>`;
    if (!locked) return row;
    const paywall = `<aha-paywall class="lock" part="lock" placement="right" required-plan="${plan}" feature-label="${esc(it.label)}"` +
      `${it.featureKey ? ` feature-key="${esc(it.featureKey)}"` : ''}${it.upgradeBody ? ` body="${esc(it.upgradeBody)}"` : ''}></aha-paywall>`;
    return `<div class="lock-host">${row}${paywall}</div>`;
  }
  _render() {
    const items = this._items();
    this._renderedShape = this._shape(items);
    const rows = this._listHtml(items);
    const place = this._placement();
    const hover = this.getAttribute('trigger') === 'hover';
    const loading = this.hasAttribute('loading');
    this._track(false, true);
    if (this._lockWatch) this._lockWatch.disconnect();
    // Build via a fragment (ShadowRoot has no insertAdjacentHTML) so the shadow tree is assembled
    // cleanly; flyout open/close never rebuilds — it only toggles a class on a persistent node.
    while (this.shadowRoot.firstChild) this.shadowRoot.removeChild(this.shadowRoot.firstChild);
    const frag = document.createRange().createContextualFragment(
      `<style>${SHORTCUT_CHIP_STYLE}${STYLE}</style>
      <div class="dd ${place}" part="dd">
        <button class="trigger" part="trigger" aria-haspopup="menu" aria-controls="aha-dd-panel" aria-expanded="false"${loading ? ' aria-busy="true"' : ''}>
          <span class="trigger-label">${esc(this.getAttribute('label') || 'Menu')}</span>
          <span class="caret" part="caret">${loading ? SPINNER : '<aha-icon name="system-caret-down" size="16" decorative></aha-icon>'}</span>
        </button>
        <div class="panel" part="panel" id="aha-dd-panel" role="menu"${supportsTopLayer ? ' popover="manual"' : ''}>${rows}</div>
        <slot name="trigger"></slot>
        <span class="probe" aria-hidden="true"></span>
      </div>`);
    this.shadowRoot.appendChild(frag);
    this.shadowRoot.querySelectorAll('.panel .shortcut').forEach((chip) => fillShortcutChip(chip, chip.dataset.shortcut));
    this._syncValue();
    const dd = this.shadowRoot.querySelector('.dd');
    this.shadowRoot.querySelector('.trigger').addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.hasAttribute('loading')) return;
      const opening = !this._isOpen();
      this._setOpen(opening, opening && !!this._selectedRow());
    });
    const slot = this.shadowRoot.querySelector('slot[name="trigger"]');
    slot.addEventListener('slotchange', () => this._syncTrigger());
    slot.addEventListener('click', (e) => {
      if (!this._slottedTrigger()) return;
      e.stopPropagation();
      const opening = !this._isOpen();
      this._setOpen(opening, opening && !!this._selectedRow());
    });
    this._syncTrigger();
    if (hover) {
      dd.addEventListener('mouseenter', () => this._setOpen(true));
      dd.addEventListener('mouseleave', () => this._setOpen(false));
    }
    this._wireLocks();
    this.shadowRoot.querySelectorAll('.item').forEach((b) => {
      b.addEventListener('click', (e) => { e.stopPropagation(); this._activate(b); });
      // hover a submenu-parent → open its flyout; leaving the host → close it (mouse affordance)
      if (b.classList.contains('parent')) {
        const host = b.parentElement;
        host.addEventListener('mouseenter', () => { if (this._isOpen()) this._openFlyout(b); });
        host.addEventListener('mouseleave', () => this._closeFlyout(b));
      }
    });
    if (this.open) { this._setOpen(true, false, false); if (!this._isOpen()) this.removeAttribute('open'); }
  }
  // the row is the control and carries the plan as its description, so the crown is hidden from the tab order and AT
  _wireLocks() {
    const locks = [...this.shadowRoot.querySelectorAll('.lock')];
    if (!locks.length) return;
    locks.forEach((lock) => {
      const row = lock.parentElement.querySelector(':scope > .item');
      const mark = lock.shadowRoot && lock.shadowRoot.querySelector('.anchor .mark');
      if (mark) { mark.tabIndex = -1; mark.setAttribute('aria-hidden', 'true'); }
      lock.addEventListener('click', (e) => {
        if (lock.shadowRoot && e.composedPath().includes(lock.shadowRoot.querySelector('.pop'))) return;
        e.stopPropagation();
        this._toggleLock(row);
      });
    });
    const panel = this._rootPanel();
    const closeMenu = () => { this._setOpen(false); this._focusTrigger(); };
    panel.addEventListener('paywall-upgrade', closeMenu);
    panel.addEventListener('paywall-plans', closeMenu);
    this._lockWatch = new MutationObserver((records) => records.forEach(({ target }) => {
      const row = target.parentElement && target.parentElement.querySelector(':scope > .item.locked');
      if (row) row.setAttribute('aria-expanded', String(target.hasAttribute('open')));
    }));
    locks.forEach((lock) => this._lockWatch.observe(lock, { attributes: true, attributeFilter: ['open'] }));
  }
  _hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i) | 0; return h; }
}

export function defineAhaDropdown(tag = 'aha-dropdown') {
  if (typeof customElements === 'undefined') return false;
  if (!customElements.get(tag)) customElements.define(tag, AhaDropdown);
  return true;
}
if (typeof window !== 'undefined') defineAhaDropdown();

export default { AhaDropdown, defineAhaDropdown };
