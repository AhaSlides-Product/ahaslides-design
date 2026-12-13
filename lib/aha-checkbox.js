/**
 * @ahaslides-product/design/aha-checkbox — the shared Checkbox primitive.
 *
 *   import '@ahaslides-product/design/aha-checkbox';   // registers <aha-checkbox>
 *   <aha-checkbox checked>Let participants join anonymously</aha-checkbox>
 *
 * ONE element, shadow-DOM CSS, themed only by --aha-* tokens → byte-identical in React and Vue.
 * Zero dependencies (no Lit). Emits a composed `change` CustomEvent<{checked}>.
 */
import { upgradeProperties } from './upgrade-properties.js';
import { ADORNMENT_ATTRIBUTES, ADORNMENT_MARKUP, ADORNMENT_STYLE, wireAdornment, syncAdornment, consumeAdornmentClick, consumeAdornmentKey } from './option-adornment.js';
const STYLE = `
  :host{ display:inline-block; font-family:var(--aha-font-product,"Plus Jakarta Sans",sans-serif) }
  label{ display:inline-flex; align-items:flex-start; gap:8px;
    font-family:inherit; font-size:14px; line-height:21px;
    color:var(--aha-text-default,#1A1A1A); cursor:pointer; user-select:none }
  :host([disabled]) label{ cursor:not-allowed; color:var(--aha-text-disabled,#B5B5B5) }
  :host(:empty) .box{ margin-top:0 }
  .box{ position:relative; flex:0 0 auto; width:16px; height:16px; margin-top:2.5px; /* ds-lint-allow: spacing (2.5px centres the 16px box on the first 21px label line) */ box-sizing:border-box;
    border:1px solid var(--aha-border-default,#E3E3E3); border-radius:4px;
    background:var(--aha-bg-container,#FFFFFF); transition:all var(--aha-motion-mid,.2s) var(--aha-ease-in-out,cubic-bezier(0.645,0.045,0.355,1)) }
  label:hover .box{ border-color:var(--aha-border-hover,#E70E68) }
  :host([disabled]) label:hover .box{ border-color:var(--aha-border-default,#E3E3E3) }
  :host([checked]) .box, :host([indeterminate]) .box{ background:var(--aha-color-primary,#E70E68); border-color:var(--aha-color-primary,#E70E68) }
  :host([disabled]) .box, :host([disabled][checked]) .box, :host([disabled][indeterminate]) .box{ background:var(--aha-bg-container-disabled,#F1F1F1); border-color:var(--aha-border-disabled,#EBEBEB) }
  :host([disabled]) .bar{ background:var(--aha-text-disabled,#B5B5B5) }
  svg{ position:absolute; inset:0; margin:auto; width:12px; height:12px; display:none }
  .bar{ position:absolute; inset:0; margin:auto; width:8px; height:2px; border-radius:1px; background:var(--aha-button-primary-text,var(--aha-text-inverse,#FFFFFF)); display:none } /* ds-lint-allow: radius (decorative 2px indeterminate bar, sub-scale rounding) */
  :host([checked]) svg{ display:block }
  :host([indeterminate]) svg{ display:none }
  :host([indeterminate]) .bar{ display:block }
  svg{ color:var(--aha-button-primary-text,#FFFFFF) } /* ds-lint-allow: hex (matches the default primary label) */
  svg path{ stroke:currentColor }
  :host([disabled]) svg{ color:var(--aha-text-disabled,#B5B5B5) }
  :host(:focus-visible){ outline:none }
  :host(:focus-visible) .box{ outline:2px solid var(--aha-color-primary,#E70E68); outline-offset:2px }
  .line{ display:inline-flex; align-items:flex-start; gap:var(--aha-space-6,6px) }
  .help, .lock{ margin-top:2.5px /* ds-lint-allow: spacing (centres the 16px glyph on the first 21px label line, like the box) */ }
  ${ADORNMENT_STYLE}
  @media (prefers-reduced-motion: reduce){ *{ transition:none !important } }
`;
const TICK = '<svg viewBox="0 0 12 12" fill="none"><path d="M2.5 6.3 4.7 8.5 9.5 3.7" stroke="#fff" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>'; // ds-lint-allow: hex,svg (checkmark tick — sub-glyph chrome drawn on the primary fill, not a catalogue icon)

export class AhaCheckbox extends HTMLElement {
  static get observedAttributes() { return ['checked', 'indeterminate', 'disabled', ...ADORNMENT_ATTRIBUTES]; }
  get checked() { return this.hasAttribute('checked'); }
  set checked(v) { v ? this.setAttribute('checked', '') : this.removeAttribute('checked'); }
  get indeterminate() { return this.hasAttribute('indeterminate'); }
  set indeterminate(v) { v ? this.setAttribute('indeterminate', '') : this.removeAttribute('indeterminate'); }
  get locked() { return this.hasAttribute('locked'); }
  set locked(v) { v ? this.setAttribute('locked', '') : this.removeAttribute('locked'); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { v ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }

  connectedCallback() {
    upgradeProperties(this, ['checked', 'indeterminate', 'disabled', 'locked']);
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    if (!this._built) this._build();
    this._sync();
  }
  attributeChangedCallback() { if (this._built) this._sync(); }

  _build() {
    // Build ONCE with both glyphs baked in; checked/indeterminate then drive :host([checked])/
    // :host([indeterminate]) CSS on the persistent .box and toggle which glyph shows. Rebuilding the
    // subtree on toggle gives the new .box no "from" state and it snaps (the Switch-click trap), so
    // nothing here is re-created on a state change — the live node keeps its transition's "from".
    // No native <input> inside: the HOST is the only interactive node (role=checkbox + aria-checked),
    // since a focusable descendant under role=checkbox fails axe nested-interactive (WCAG 4.1.2).
    this.shadowRoot.append(document.createRange().createContextualFragment(
      `<style>${STYLE}</style><span class="line"><label><span class="box">${TICK}<span class="bar"></span></span><slot></slot></label>${ADORNMENT_MARKUP}</span>`));
    wireAdornment(this);
    this.addEventListener('click', (e) => { if (!this.disabled && !consumeAdornmentClick(this, e)) this._toggle(!this.checked); });
    if (!this.hasAttribute('tabindex')) this.tabIndex = this.disabled ? -1 : 0;
    this.addEventListener('keydown', (e) => {
      if (this.disabled || consumeAdornmentKey(this, e)) return;
      if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); this._toggle(!this.checked); }
    });
    this._built = true;
  }
  _toggle(next) {
    this.checked = next;
    this.indeterminate = false;
    this.dispatchEvent(new CustomEvent('change', { bubbles: true, composed: true, detail: { checked: this.checked } }));
  }
  _sync() {
    syncAdornment(this, this.textContent.trim());
    this.setAttribute('role', 'checkbox');
    this.setAttribute('aria-checked', this.indeterminate ? 'mixed' : (this.checked ? 'true' : 'false'));
    this.setAttribute('aria-disabled', this.disabled ? 'true' : 'false');
    this.tabIndex = this.disabled ? -1 : 0;
  }
}

export function defineAhaCheckbox(tag = 'aha-checkbox') {
  if (typeof customElements === 'undefined') return false;
  if (!customElements.get(tag)) customElements.define(tag, AhaCheckbox);
  return true;
}
if (typeof window !== 'undefined') defineAhaCheckbox();

export default { AhaCheckbox, defineAhaCheckbox };
