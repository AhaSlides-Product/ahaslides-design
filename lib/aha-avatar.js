/**
 * @ahaslides-product/design/aha-avatar — the shared Avatar primitive (+ aha-avatar-group).
 *
 *   import '@ahaslides-product/design/aha-avatar';   // registers <aha-avatar> + <aha-avatar-group>
 *   <aha-avatar name="Ada Lovelace"></aha-avatar>                 // initials
 *   <aha-avatar src="/u/ada.jpg" size="56"></aha-avatar>          // photo
 *   <aha-avatar icon="system-user"></aha-avatar>                  // glyph
 *   <aha-avatar-group max="3"> …avatars… </aha-avatar-group>      // stacked, +N overflow
 *   <aha-avatar-group max="3" add add-label="Invite"> … </aha-avatar-group>  // + a round add button (fires aha-add)
 *   <aha-avatar name="Ada Lovelace" tooltip="Ada Lovelace"></aha-avatar>  // the shared Tooltip on hover and keyboard focus
 *   <aha-avatar-group max="3" overflow-tooltip> …avatars with tooltip… </aha-avatar-group>  // the +N chip lists the hidden names
 *
 * A compact identity marker. The DS V3 Avatar is a small MATRIX, not a single shape:
 *   • shape — circle (pill radius, default) or square (radius 8)
 *   • size  — small (24) · default (40) · large (64) named steps, OR any numeric px
 *   • content — THREE modes: an image `src`, the initials of `name`, or an `<aha-icon>` glyph;
 *     an image that fails to load falls back to the no-src content until `src` changes
 *   • color — the initials/icon ground tint (a --aha-* token name; defaults to the brand tint)
 *   • tooltip — opt-in: wraps the avatar in the shared <aha-tooltip> (top, flipping when there is no room) with this text,
 *     or `name` when the attribute is empty. The avatar then joins the tab order (tabindex 0, the 2px focus ring) and the
 *     bubble shows on mouse hover and :focus-visible, never on a tap. Without `tooltip` the avatar is not focusable, as before.
 * A stacked <aha-avatar-group> overlaps its children and collapses the overflow past `max`
 * into a trailing "+N" avatar; its opt-in `add` appends a round "+" button that fires `aha-add`. ONE element, shadow-DOM CSS, themed only by --aha-* tokens →
 * byte-identical in React and Vue. Icons are summoned by name from the DS icon library via
 * <aha-icon> — never an inline glyph. The avatar is a static display marker with no motion; the
 * group's add button animates its hover, press and focus states on the shared motion tokens.
 */
import './icons.js';
import './aha-tooltip.js';
import { upgradeProperties } from './upgrade-properties.js';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SIZES = { small: 24, default: 40, large: 64 };
const TYPE_SCALE = [12, 14, 16, 18, 20, 24, 32, 40, 48, 56, 64];
const initialsSize = (size) => TYPE_SCALE.reduce((best, step) => (Math.abs(step - size * 0.38) < Math.abs(best - size * 0.38) ? step : best));
const STYLE = `
  :host{ display:inline-flex; font-family:var(--aha-font-product,"Plus Jakarta Sans",sans-serif) }
  .avatar{ box-sizing:border-box; display:inline-flex; align-items:center; justify-content:center; overflow:hidden;
    width:40px; height:40px; border-radius:var(--aha-radius-pill,999px);
    position:relative; background:var(--aha-bg-container,#FFFFFF); color:var(--aha-ink,var(--aha-text-default,#1A1A1A));
    font-family:inherit; font-weight:600; font-size:var(--aha-size-l,16px); line-height:1;
    user-select:none }
  :host([shape="square"]) .avatar{ border-radius:var(--aha-radius-default,8px) }
  .avatar::before{ content:""; position:absolute; inset:0; background:var(--aha-ground,var(--aha-bg-accent,#E70E680D)) }
  .avatar > *{ position:relative }
  .avatar img{ width:100%; height:100%; object-fit:cover; display:block }
  .avatar:focus-visible{ outline:2px solid var(--aha-border-focus,#E70E68); outline-offset:2px }
  aha-icon{ color:currentColor }
`;

export class AhaAvatar extends HTMLElement {
  static get observedAttributes() { return ['name', 'src', 'icon', 'size', 'shape', 'color', 'tooltip']; }
  get name() { return this.getAttribute('name') || ''; }
  set name(v) { v ? this.setAttribute('name', v) : this.removeAttribute('name'); }
  get src() { return this.getAttribute('src') || ''; }
  set src(v) { v ? this.setAttribute('src', v) : this.removeAttribute('src'); }
  get icon() { return this.getAttribute('icon') || ''; }
  get tooltip() { const text = this.getAttribute('tooltip'); return text === null ? '' : text || this.name; }
  set tooltip(v) { v || v === '' ? this.setAttribute('tooltip', v === true ? '' : v) : this.removeAttribute('tooltip'); }
  get size() {
    const raw = this.getAttribute('size') || 'default';
    return SIZES[raw] || parseInt(raw, 10) || 40;
  }
  set size(v) { v ? this.setAttribute('size', v) : this.removeAttribute('size'); }

  connectedCallback() {
    upgradeProperties(this, ['name', 'src', 'size', 'tooltip']);
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this._render();
  }
  attributeChangedCallback(attr) {
    if (!this.shadowRoot) return;
    // a rebuild would drop the bubble mid-hover, so a text-only change updates the persistent tooltip in place
    if (attr === 'tooltip' && this._tip && this.tooltip) { this._tip.setAttribute('text', this.tooltip); return; }
    this._render();
  }

  _render() {
    const size = this.size;
    const ground = this.getAttribute('color');   // a --aha-* token name, e.g. "bg-positive"
    const groundVar = ground ? `--aha-ground:var(--aha-${esc(ground)});` : '';
    const src = this.src === this._failedSrc ? '' : this.src;
    const inner = src
      ? `<img src="${esc(src)}" alt="${esc(this.name)}"/>`
      : this.icon
        ? `<aha-icon name="${esc(this.icon)}" size="${(size <= 28 ? 12 : size <= 48 ? 24 : 32)}" aria-hidden="true"></aha-icon>`
        : `<span part="initials">${esc(initials(this.name))}</span>`;
    const tip = this.tooltip;
    const avatar = `<span class="avatar" part="avatar" role="img" aria-label="${esc(this.name || (this.icon ? 'avatar' : 'avatar'))}" ` +
      `${tip ? 'tabindex="0" ' : ''}style="width:${size}px;height:${size}px;font-size:${initialsSize(size)}px;${groundVar}">${inner}</span>`;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>` +
      (tip ? `<aha-tooltip part="tooltip" text="${esc(tip)}">${avatar}</aha-tooltip>` : avatar);
    this._tip = tip ? this.shadowRoot.querySelector('aha-tooltip') : null;
    const img = src && this.shadowRoot.querySelector('img');
    if (img) img.addEventListener('error', () => {
      if (this.src !== src) return;
      this._failedSrc = src;
      this._render();
    });
  }
}

/**
 * <aha-avatar-group max="3"> — overlaps stacked <aha-avatar> children and collapses everything
 * past `max` into a trailing "+N" avatar. Untinted children cycle pale pink then three light greys
 * (never a solid pink); an avatar with its own `color` keeps it. Children keep their own size/shape; the group only
 * sets the overlap and the overflow chip (inheriting the first child's size/shape).
 *
 *   <aha-avatar-group max="3" add add-label="Invite people"> …avatars… </aha-avatar-group>
 *   group.addEventListener('aha-add', () => openInvite());
 *
 * `add` appends a round "+" button after the avatars (and after the +N chip) and tightens the overlap
 * to an eighth of the size (3px at 24, 5px at 40, 8px at 64): the group's size and
 * shape, the same 2px container ring, drawn like the secondary Button (white fill, grey
 * edge, pink on hover and press, the 2px pink focus ring). It is a real <button>: click, Enter and
 * Space fire a bubbling, composed `aha-add` event; `add-label` names it (default "Add person");
 * `add-disabled` disables it. The shadow tree is built once and updated in place, so a child added
 * by the `aha-add` handler keeps keyboard focus on the button.
 *
 * Tooltips: give each child its own `tooltip` (see aha-avatar); the group still counts, tints and hides it as before, and
 * a keyboard-focused avatar rises above its neighbours so its focus ring shows whole. `overflow-tooltip` gives the +N chip
 * the same Tooltip and makes it focusable: empty lists the hidden avatars' `tooltip` (else `name`) joined by ", ",
 * any other value is used as written. Without it the chip has no tooltip and is not focusable.
 * `add-tooltip` gives the add button the same Tooltip on hover and :focus-visible: its value, or `add-label` (else
 * "Add person") when empty. Without it the button has no tooltip, as before.
 */
const GROUP_STYLE = `
  :host{ display:inline-flex }
  .stack{ display:inline-flex; align-items:center }
  ::slotted(aha-avatar), .overflow{ box-shadow:0 0 0 2px var(--aha-bg-container,#FFFFFF); border-radius:var(--aha-radius-pill,999px) }
  ::slotted(aha-avatar[shape="square"]), .overflow[shape="square"]{ border-radius:var(--aha-radius-default,8px) }
  ::slotted(aha-avatar:not(:first-child)), .overflow, .add.after{ margin-left:calc(-1px * var(--aha-avatar-overlap,10)) }
  .stack.slight ::slotted(aha-avatar:not(:first-child)), .stack.slight .overflow, .stack.slight .add.after{ margin-left:calc(var(--aha-avatar-px,40) * -.125px) }
  .stack.slight ::slotted(aha-avatar), .stack.slight .overflow, .stack.slight .add{ z-index:var(--aha-z,auto) }
  ::slotted(aha-avatar:nth-child(4n+1):not([color])){ --aha-ground:var(--aha-vivid-pink-5,#E70E680D); --aha-ink:var(--aha-text-default,#1A1A1A) }
  ::slotted(aha-avatar:nth-child(4n+2):not([color])){ --aha-ground:var(--aha-gray-40,#E3E3E3); --aha-ink:var(--aha-text-default,#1A1A1A) }
  ::slotted(aha-avatar:nth-child(4n+3):not([color])){ --aha-ground:var(--aha-gray-25,#F3F3F3); --aha-ink:var(--aha-text-default,#1A1A1A) }
  ::slotted(aha-avatar:nth-child(4n):not([color])){ --aha-ground:var(--aha-gray-50,#D4D4D4); --aha-ink:var(--aha-text-default,#1A1A1A) }
  .overflow{ --aha-ground:var(--aha-gray-60,#B5B5B5); --aha-ink:var(--aha-text-default,#1A1A1A) }
  .stack ::slotted(aha-avatar[tooltip]:focus-within), .stack.slight ::slotted(aha-avatar[tooltip]:focus-within), .stack .overflow[tooltip]:focus-within{ z-index:999 }
  .add{ box-sizing:border-box; flex:none; display:inline-flex; align-items:center; justify-content:center; position:relative; padding:0; margin:0;
    width:40px; height:40px; border:1px solid var(--aha-button-default-border,#E3E3E3); border-radius:var(--aha-radius-pill,999px);
    background:var(--aha-button-default-bg,#FFFFFF); color:var(--aha-button-default-text,#1A1A1A); font:inherit; line-height:0; cursor:pointer;
    box-shadow:0 0 0 2px var(--aha-bg-container,#FFFFFF);
    transition-property:background,border-color,box-shadow,color; transition-duration:var(--aha-motion-mid,.2s); transition-timing-function:var(--aha-ease-in-out,cubic-bezier(0.645,0.045,0.355,1)) }
  .add[data-shape="square"]{ border-radius:var(--aha-radius-default,8px) }
  .add[hidden], .add-tip[hidden]{ display:none }
  .add-tip{ flex:none }
  .add-tip.after{ margin-left:calc(-1px * var(--aha-avatar-overlap,10)) }
  .stack.slight .add-tip.after{ margin-left:calc(var(--aha-avatar-px,40) * -.125px) }
  .stack.slight .add-tip{ z-index:1 }
  .stack.slight .add-tip:hover, .stack.slight .add-tip:focus-within{ z-index:999 }
  .stack.slight .add:not(:disabled):hover, .stack.slight .add:focus-visible{ z-index:999 }
  .add:not(:disabled):hover, .add:not(:disabled):active{ border-color:var(--aha-button-default-border-hover,#E70E68); color:var(--aha-button-default-text-hover,#DB005B);
    box-shadow:inset 0 0 0 100vmax var(--aha-button-default-bg-hover,#E70E680D), 0 0 0 2px var(--aha-bg-container,#FFFFFF) }
  .add:not(:disabled):focus-visible{ outline:var(--aha-button-focus-outline,2px solid var(--aha-button-focus-ring,#E70E68)); outline-offset:var(--aha-button-focus-outline-offset,2px) }
  .add:disabled{ cursor:not-allowed; background:var(--aha-button-disabled-bg,#E3E3E3); border-color:var(--aha-button-disabled-bg,#E3E3E3); color:var(--aha-button-disabled-text,#B5B5B5) }
  @media (prefers-reduced-motion: reduce){ .add{ transition:none } }
`;
// every set re-renders the chip, which would drop its tooltip mid-hover
const setChanged = (el, attr, value) => { if (el.getAttribute(attr) !== value) el.setAttribute(attr, value); };
const ADD_ICON_SIZE = (px) => (px <= 28 ? 12 : px <= 48 ? 16 : 24);

export class AhaAvatarGroup extends HTMLElement {
  static get observedAttributes() { return ['max', 'overlap', 'size', 'shape', 'add', 'add-label', 'add-disabled', 'overflow-tooltip', 'add-tooltip']; }
  connectedCallback() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this._build();
    this._update();
    if (!this._obs) {
      this._obs = new MutationObserver(() => this._update());
      this._obs.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['name', 'tooltip'] });
    }
  }
  disconnectedCallback() { if (this._obs) { this._obs.disconnect(); this._obs = null; } }
  attributeChangedCallback() { if (this._stack) this._update(); }

  _build() {
    if (this._stack) return;
    const root = this.shadowRoot;
    const style = document.createElement('style');
    style.textContent = GROUP_STYLE;
    const stack = document.createElement('span');
    stack.className = 'stack';
    stack.setAttribute('part', 'stack');
    stack.setAttribute('role', 'group');
    stack.appendChild(document.createElement('slot'));
    const chip = document.createElement('aha-avatar');
    chip.className = 'overflow';
    chip.setAttribute('part', 'overflow');
    chip.style.display = 'none';
    const add = document.createElement('button');
    add.className = 'add';
    add.type = 'button';
    add.setAttribute('part', 'add');
    add.hidden = true;
    const icon = document.createElement('aha-icon');
    icon.setAttribute('name', 'system-plus');
    icon.setAttribute('aria-hidden', 'true');
    add.appendChild(icon);
    add.addEventListener('click', () => {
      if (!add.disabled) this.dispatchEvent(new CustomEvent('aha-add', { bubbles: true, composed: true }));
    });
    stack.append(chip, add);
    root.append(style, stack);
    Object.assign(this, { _stack: stack, _chip: chip, _add: add, _addIcon: icon });
  }

  _update() {
    const overlap = parseInt(this.getAttribute('overlap') || '10', 10);
    const max = parseInt(this.getAttribute('max') || '0', 10);
    const kids = [...this.children].filter((c) => c.tagName === 'AHA-AVATAR');
    const total = kids.length;
    const size = this.getAttribute('size') || (kids[0] && kids[0].getAttribute('size')) || 'default';
    const shape = this.getAttribute('shape') || (kids[0] && kids[0].getAttribute('shape')) || 'circle';
    let shownCount = total, overflow = 0;
    if (max > 0 && total > max) { shownCount = max; overflow = total - max; }
    kids.forEach((c, i) => { c.style.display = i < shownCount ? '' : 'none'; });
    this._stack.style.setProperty('--aha-avatar-overlap', String(overlap));

    const chip = this._chip;
    if (overflow > 0) {
      setChanged(chip, 'size', size);
      setChanged(chip, 'shape', shape);
      setChanged(chip, 'name', `+${overflow}`);
      chip.style.display = '';
    } else chip.style.display = 'none';
    const overflowTip = this.getAttribute('overflow-tooltip');
    const hiddenNames = kids.slice(shownCount).map((c) => c.getAttribute('tooltip') || c.getAttribute('name')).filter(Boolean).join(', ');
    const chipTip = overflow > 0 && overflowTip !== null ? overflowTip || hiddenNames : '';
    if (chipTip) setChanged(chip, 'tooltip', chipTip); else if (chip.hasAttribute('tooltip')) chip.removeAttribute('tooltip');

    const add = this._add;
    const wantAdd = this.hasAttribute('add') && this.getAttribute('add') !== 'false';
    add.hidden = !wantAdd;
    if (this._addTip) this._addTip.hidden = !wantAdd;
    this._stack.classList.toggle('slight', wantAdd);
    kids.forEach((c, i) => c.style.setProperty('--aha-z', String(total - i + 2)));
    chip.style.setProperty('--aha-z', '2');
    add.style.setProperty('--aha-z', '1');
    this._stack.style.setProperty('--aha-avatar-px', String(SIZES[size] || parseInt(size, 10) || 40));
    if (!wantAdd) return;
    const px = SIZES[size] || parseInt(size, 10) || 40;
    add.style.width = add.style.height = `${px}px`;
    add.dataset.shape = shape === 'square' ? 'square' : 'circle';
    const label = this.getAttribute('add-label') || 'Add person';
    const addTip = this.getAttribute('add-tooltip');
    const tipText = addTip === null ? '' : addTip || label;
    this._wrapAdd(tipText);
    add.classList.toggle('after', total > 0 && !tipText);
    if (this._addTip) this._addTip.classList.toggle('after', total > 0);
    add.setAttribute('aria-label', label);
    add.disabled = this.hasAttribute('add-disabled') && this.getAttribute('add-disabled') !== 'false';
    this._addIcon.setAttribute('size', String(ADD_ICON_SIZE(px)));
  }
  // the button moves into the shared Tooltip only while add-tooltip is set, so a group without it keeps its exact tree
  _wrapAdd(text) {
    const add = this._add;
    if (text && !this._addTip) {
      const tip = document.createElement('aha-tooltip');
      tip.className = 'add-tip';
      tip.setAttribute('part', 'add-tooltip');
      add.replaceWith(tip);
      tip.appendChild(add);
      this._addTip = tip;
    } else if (!text && this._addTip) {
      this._addTip.replaceWith(add);
      this._addTip = null;
    }
    if (this._addTip && this._addTip.getAttribute('text') !== text) this._addTip.setAttribute('text', text);
  }
}

function initials(name) {
  const s = String(name).trim();
  if (s[0] === '+') return s;           // an overflow chip ("+3") shows verbatim
  const parts = s.split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function defineAhaAvatar(tag = 'aha-avatar', groupTag = 'aha-avatar-group') {
  if (typeof customElements === 'undefined') return false;
  if (!customElements.get(tag)) customElements.define(tag, AhaAvatar);
  if (!customElements.get(groupTag)) customElements.define(groupTag, AhaAvatarGroup);
  return true;
}
if (typeof window !== 'undefined') defineAhaAvatar();

export default { AhaAvatar, AhaAvatarGroup, defineAhaAvatar };
