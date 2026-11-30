/**
 * @ahaslides-product/design/aha-counted-textarea — the multi-line sibling of CountedInput.
 *
 *   import '@ahaslides-product/design/aha-counted-textarea';   // registers <aha-counted-textarea>
 *   <aha-counted-textarea maxlength="150" minrows="2" maxrows="5" placeholder="Answer"></aha-counted-textarea>
 *
 * `inputmode` and `dir` pass to the inner field: `dir="auto"` reads a right-to-left answer right to left.
 * While the field has focus, setting `value` to one the field already sent (a late or trimmed echo) keeps the typed text: see `typed-value.js`.
 *
 * Defaults (the settings-lab defaults): maxlength 150, minrows 2, maxrows 5. Pass `maxlength="none"`
 * to drop the cap and hide the counter. A settings panel uses the default size only; `lg` and `touch` are
 * the audience field's sizes, inside <aha-audience-field> only.
 *
 * A multi-line settings field whose character counter is REVEALED ONLY WHILE FOCUSED and hidden at
 * rest (SETTINGS-21 / SETTINGS-42). The field autogrows from `minrows` to `maxrows`, then scrolls
 * internally rather than growing unbounded (SETTINGS-21). The counter is a PERSISTENT overlay pinned
 * to the field's bottom-right — never a sibling that steals width, never remounted on focus. Focus
 * toggles an attribute on a persistent node, so the opacity transition actually fires. Bottom padding
 * on the wrap is always reserved for the counter, so revealing it never shifts the text. ONE element, shadow-DOM
 * CSS, themed only by --aha-* tokens → byte-identical in React and Vue. Zero deps. Emits composed
 * `input` / `change` CustomEvent<{value}>.
 */
import { syncFieldError, isInvalid } from './aha-field-error.js';
import { upgradeProperties } from './upgrade-properties.js';
import { syncTypedValue } from './typed-value.js';
const STYLE = `
  :host{ display:inline-flex; flex-direction:column; width:var(--aha-field-width,240px); font-family:var(--aha-font-product,"Plus Jakarta Sans",sans-serif) }
  .wrap{ box-sizing:border-box; position:relative; width:100%; display:flex;
    padding:6px 12px;
    color:var(--aha-text-default,#1A1A1A); background:var(--aha-bg-container,#FFFFFF);
    border:1px solid var(--aha-border-default,#E3E3E3); border-radius:var(--aha-radius-default,8px);
    transition:border-color var(--aha-motion-mid,.2s) var(--aha-ease-in-out,cubic-bezier(0.645,0.045,0.355,1)), box-shadow var(--aha-motion-mid,.2s) var(--aha-ease-in-out,cubic-bezier(0.645,0.045,0.355,1)) }

  .field{ box-sizing:border-box; flex:1 1 auto; min-width:0; width:100%; padding:0; margin:0;
    font-family:inherit; font-size:14px; line-height:21px;
    color:inherit; background:transparent; border:0; outline:none; resize:none; overflow-y:auto;
    display:block }
  .field::placeholder{ color:var(--aha-text-placeholder,#616161) }
  :host([disabled]) .field::placeholder{ color:var(--aha-text-disabled,#B5B5B5) }
  /* the counter's room is padding on .wrap, not .field: padding inside the scrolling textarea lets scrolled text pass under the count (and WebKit caret scrolling ignores it) */
  :host([_counted]) .wrap{ padding-bottom:var(--aha-space-28,28px) }
  /* borderless (the compact OptionRow/answer-row case): don't reserve the full gutter — the focus-only
     counter overlays the bottom-right corner, so a single-line answer stays compact (no 2-line-tall row) */
  :host([borderless][_counted]) .wrap{ padding-bottom:var(--aha-space-8,8px) }

  /* the counter — a PERSISTENT overlay in the field's bottom-right, revealed only on focus (opacity, no remount) */
  .counter{ position:absolute; right:12px; bottom:6px;
    font-family:inherit; font-size:12px; line-height:18px;
    color:var(--aha-text-secondary,#4A4A4A); pointer-events:none; opacity:0;
    background:var(--aha-bg-container,#FFFFFF); padding-left:6px;
    transition:opacity var(--aha-motion-fast,.1s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)) }
  :host([_focused][_counted]) .counter{ opacity:1 }
  .counter[hidden]{ display:none }

  .wrap:hover{ border-color:var(--aha-border-hover,#E70E68) }
  :host([_focused]) .wrap{ border-color:var(--aha-color-primary,#E70E68); box-shadow:0 0 0 2px var(--aha-focus-ring-soft,rgba(231,14,104,.3)) }

  :host([status="error"]) .wrap, :host([status="warning"]) .wrap{ border-color:var(--aha-border-error,#1A1A1A) }
  :host([status="error"][_focused]) .wrap, :host([status="warning"][_focused]) .wrap{
    border-color:var(--aha-border-error,#1A1A1A); box-shadow:0 0 0 2px var(--aha-border-error,#1A1A1A) }

  :host([disabled]) .wrap{ background:var(--aha-bg-container-disabled,#F1F1F1); color:var(--aha-text-disabled,#B5B5B5);
    border-color:var(--aha-border-disabled,#EBEBEB); cursor:not-allowed; box-shadow:none }
  :host([disabled]) .field{ cursor:not-allowed }
  :host([disabled]) .counter{ background:var(--aha-bg-container-disabled,#F1F1F1) }
  :host([readonly]) .wrap{ background:var(--aha-bg-container-secondary,#F7F7F7) }
  :host([size="lg"]) .field, :host([size="large"]) .field{ font-size:var(--aha-size-l,16px); line-height:24px }
  :host([size="touch"]) .wrap{ padding:var(--aha-space-12,12px) var(--aha-space-16,16px); border-radius:var(--aha-radius-default,8px) }
  :host([size="touch"]) .field{ font-size:16px; line-height:24px }
  :host([size="touch"]) .counter{ right:var(--aha-space-16,16px); bottom:var(--aha-space-12,12px); line-height:12px }
  :host([size="touch"][_counted]) .wrap{ padding-bottom:var(--aha-space-28,28px) }
  :host([readonly]) .counter{ background:var(--aha-bg-container-secondary,#F7F7F7) }
  :host([size="touch"]) .counter{ background:transparent }

  /* borderless — the field sits transparently inside a parent that carries the one border
     (the OptionRow case, SETTINGS-34): no own border, ring, fill or side padding to double up */
  :host([borderless]) .wrap{ border:0; background:transparent; padding:6px 0; box-shadow:none }
  :host([borderless][_focused]) .wrap{ border:0; box-shadow:none }
  :host([borderless]) .counter{ right:0; background:transparent }

  @media (prefers-reduced-motion: reduce){ *{ transition:none !important } }
`;

export class AhaCountedTextarea extends HTMLElement {
  static get observedAttributes() {
    return ['value', 'placeholder', 'maxlength', 'disabled', 'readonly', 'status', 'minrows', 'maxrows', 'aria-label', 'size', 'error-message', 'info-message', 'invalid', 'aria-describedby', 'inputmode', 'dir', 'aria-required'];
  }
  get value() { return this.getAttribute('value') ?? ''; }
  set value(v) { this.setAttribute('value', v ?? ''); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { v ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }

  connectedCallback() {
    upgradeProperties(this, ['value', 'disabled']);
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this._render();
  }
  attributeChangedCallback() {
    // every change is a cheap sync — the DOM shape never changes, so the counter transition stays alive
    if (this.shadowRoot) this._sync();
  }

  _render() {
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>` +
      `<div class="wrap" part="wrap">` +
        `<textarea class="field" part="field" rows="1"></textarea>` +
        `<span class="counter" part="counter" aria-hidden="true"></span>` +
      `</div>` +
      `<aha-field-error class="error" part="error" icon></aha-field-error>`;
    const f = this.shadowRoot.querySelector('.field');
    f.addEventListener('input', () => {
      this.setAttribute('value', f.value);
      this._autogrow();
      this._syncCounter();
      this.dispatchEvent(new CustomEvent('input', { bubbles: true, composed: true, detail: { value: f.value } }));
    });
    f.addEventListener('change', () => {
      this.dispatchEvent(new CustomEvent('change', { bubbles: true, composed: true, detail: { value: f.value } }));
    });
    f.addEventListener('focus', () => this.setAttribute('_focused', ''));
    f.addEventListener('blur', () => this.removeAttribute('_focused'));
    this._sync();
  }
  // Grow from minRows to maxRows, then scroll internally — never grow unbounded (SETTINGS-21).
  _autogrow() {
    const f = this.shadowRoot && this.shadowRoot.querySelector('.field');
    if (!f) return;
    const line = parseFloat(getComputedStyle(f).lineHeight) || 21;
    const min = Math.max(1, parseInt(this.getAttribute('minrows') || '2', 10));
    const max = Math.max(min, parseInt(this.getAttribute('maxrows') || '5', 10));
    // The field carries no padding of its own; subtracting it stays correct if a consumer adds some via ::part(field).
    const pad = getComputedStyle(f);
    const padY = (parseFloat(pad.paddingTop) || 0) + (parseFloat(pad.paddingBottom) || 0);
    f.style.height = 'auto';
    const rows = Math.min(max, Math.max(min, Math.round((f.scrollHeight - padY) / line)));
    const boxHeight = rows * line + padY;
    f.style.height = boxHeight + 'px';
    f.style.overflowY = f.scrollHeight > boxHeight ? 'auto' : 'hidden';
  }
  // maxlength defaults to 150 (the settings-lab default); `maxlength="none"` drops the cap + counter.
  _maxLength() {
    const raw = this.getAttribute('maxlength');
    if (raw === 'none') return null;
    if (raw == null) return '150';
    return raw;
  }
  _syncCounter() {
    const max = this._maxLength();
    const counter = this.shadowRoot.querySelector('.counter');
    if (max) {
      this.setAttribute('_counted', '');
      counter.hidden = false;
      const used = (this.value || '').length;
      counter.textContent = String(Math.max(0, Number(max) - used));
    } else {
      this.removeAttribute('_counted');
      counter.hidden = true;
    }
  }
  _sync() {
    const f = this.shadowRoot && this.shadowRoot.querySelector('.field');
    if (!f) return;
    for (const name of ['inputmode', 'dir', 'aria-required']) {
      const value = this.getAttribute(name);
      if (value) f.setAttribute(name, value); else f.removeAttribute(name);
    }
    f.placeholder = this.getAttribute('placeholder') || '';
    const name = this.getAttribute('aria-label');
    if (name) f.setAttribute('aria-label', name); else f.removeAttribute('aria-label');
    f.disabled = this.disabled;
    f.readOnly = this.hasAttribute('readonly');
    const max = this._maxLength();
    if (max) f.setAttribute('maxlength', max); else f.removeAttribute('maxlength');
    if (isInvalid(this)) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid');
    syncFieldError(this, f);
    syncTypedValue(this, f);
    this._syncCounter();
    this._autogrow();
  }
}

export function defineAhaCountedTextarea(tag = 'aha-counted-textarea') {
  if (typeof customElements === 'undefined') return false;
  if (!customElements.get(tag)) customElements.define(tag, AhaCountedTextarea);
  return true;
}
if (typeof window !== 'undefined') defineAhaCountedTextarea();

export default { AhaCountedTextarea, defineAhaCountedTextarea };
