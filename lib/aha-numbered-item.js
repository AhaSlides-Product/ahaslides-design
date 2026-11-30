/**
 * @ahaslides-product/design/aha-numbered-item — the numbered composite-item wrapper.
 *
 *   import '@ahaslides-product/design/aha-numbered-item';   // registers <aha-numbered-item>
 *   <aha-numbered-item n="1" label="Card" deletable>…the item's fields…</aha-numbered-item>
 *
 * The wrapper for a repeatable COMPOSITE item in a settings list — a Card, a Round, a Team: its own
 * body of fields (in the slot) under a number chip + "<Label> N" header + corner delete (SETTINGS-43).
 * It is NOT for a list of QUESTIONS (a prompt plus answer choices): that is always <aha-question-list>.
 * It wraps the WHOLE item — chip, header, delete AND body — inside ONE
 * secondary-fill grey card (never a header sitting above a separately-grey body); the number chip is a
 * MUTED GREY circle (never a radical-purple badge).
 *
 * Collapse and delete match a Question list item: with `collapsible` the whole header is the toggle
 * (a caret at its start, system-caret-right turning 90° when open, like <aha-collapse>); the delete is
 * the secondary small icon-only trash <aha-button> in an <aha-tooltip> on the card's top-right corner
 * (-14px), invisible at rest and revealed on card hover or focus, a Tab stop. It is hidden entirely for
 * a non-removable item (`deletable=false`) and disabled at the minimum count (`candelete=false`).
 * The corner button overhangs the card by 14px, so give the list a 14px gap or padding.
 * Tooltip text "Delete <label>" (override with `deletelabel`); aria-label "Delete <label> <n>", label lowercased ("Delete card 1").
 * Shadow-DOM CSS, themed only by --aha-* tokens. Emits composed `delete` CustomEvent<{n}> and `toggle`.
 */
import './icons.js';   // registers <aha-icon> for the caret and trash
import './aha-button.js';
import './aha-tooltip.js';

const STYLE = `
  :host{ display:block; font-family:var(--aha-font-product,"Plus Jakarta Sans",sans-serif) }
  .item{ position:relative; box-sizing:border-box; padding:12px; border-radius:var(--aha-radius-lg,12px);
    background:var(--aha-bg-container-secondary,#F7F7F7) }
  .head{ display:flex; align-items:center; gap:8px; min-height:24px; border-radius:var(--aha-radius-sm,6px) }
  :host([collapsible]) .head{ cursor:pointer }
  .head:focus-visible{ outline:2px solid var(--aha-border-focus,#E70E68); outline-offset:2px }
  .caret{ flex:none; display:none; color:var(--aha-icon-default,#4A4A4A);
    transition:transform var(--aha-motion-mid,.2s) var(--aha-ease-in-out,cubic-bezier(0.645,0.045,0.355,1)) }
  :host([collapsible]) .caret{ display:inline-flex }
  :host([collapsible]:not([_collapsed])) .caret{ transform:rotate(90deg) }
  .chip{ flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center;
    width:22px; height:22px; border-radius:var(--aha-radius-pill,999px);
    background:var(--aha-gray-40,#E3E3E3); color:var(--aha-text-secondary,#4A4A4A);
    font-size:12px; line-height:1; font-weight:600; font-variant-numeric:tabular-nums }
  .title{ flex:1 1 auto; min-width:0; font-size:14px; line-height:21px; font-weight:400; color:var(--aha-text-default,#1A1A1A) }
  .delete{ position:absolute; top:-14px; right:-14px; z-index:2; opacity:0;
    transition:opacity var(--aha-motion-fast,.1s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)) }
  .item:hover .delete, .item:focus-within .delete, .delete:focus-within{ opacity:1 }
  .delete[hidden]{ display:none }
  .body{ margin-top:8px }
  .body[hidden]{ display:none }
  @media (prefers-reduced-motion: reduce){ *{ transition:none !important } }
`;

export class AhaNumberedItem extends HTMLElement {
  static get observedAttributes() { return ['n', 'label', 'deletable', 'candelete', 'collapsible', 'deletelabel']; }
  get n() { return this.getAttribute('n') || ''; }
  set n(v) { this.setAttribute('n', v); }

  connectedCallback() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    if (!this._built) {
      this.shadowRoot.innerHTML = `<style>${STYLE}</style>` +
        `<div class="item" part="item">` +
          `<div class="head" part="head">` +
            `<aha-icon class="caret" part="caret" name="system-caret-right" size="16" aria-hidden="true"></aha-icon>` +
            `<span class="chip" part="chip" aria-hidden="true"></span>` +
            `<span class="title" part="title"></span>` +
          `</div>` +
          `<div class="body" part="body"><slot></slot></div>` +
          `<aha-tooltip class="delete" part="delete">` +
            `<aha-button variant="secondary" size="sm" icon-only>` +
              `<aha-icon name="system-trash" size="16" aria-hidden="true"></aha-icon></aha-button>` +
          `</aha-tooltip>` +
        `</div>`;
      this._built = true;
      const head = this._head;
      head.addEventListener('click', () => { if (this.hasAttribute('collapsible')) this._toggleCollapse(); });
      head.addEventListener('keydown', (e) => {
        if (!this.hasAttribute('collapsible') || e.target !== head) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this._toggleCollapse(); }
      });
      this._del.addEventListener('click', () => {
        if (this._canDelete()) this.dispatchEvent(new CustomEvent('delete', { bubbles: true, composed: true, detail: { n: Number(this.n) || this.n } }));
      });
    }
    this._sync();
  }
  attributeChangedCallback() { if (this._built) this._sync(); }

  _canDelete() { return this.getAttribute('candelete') !== 'false'; }
  get _head() { return this.shadowRoot.querySelector('.head'); }
  get _tip() { return this.shadowRoot.querySelector('.delete'); }
  get _del() { return this._tip.querySelector('aha-button'); }

  _sync() {
    this.shadowRoot.querySelector('.chip').textContent = this.n;
    const label = this.getAttribute('label') || '';
    this.shadowRoot.querySelector('.title').textContent = label ? `${label} ${this.n}`.trim() : (this.n ? `Item ${this.n}` : '');
    // deletable=false hides the control entirely; candelete=false only DISABLES it (the minimum-count case)
    this._tip.hidden = this.getAttribute('deletable') === 'false' || !this.hasAttribute('deletable');
    this._del.toggleAttribute('disabled', !this._canDelete());
    const noun = label.toLowerCase() || 'item';
    this._tip.setAttribute('text', this.getAttribute('deletelabel') || `Delete ${noun}`);
    this._del.setAttribute('aria-label', `Delete ${noun} ${this.n}`.trim());
    const collapsed = this.hasAttribute('_collapsed');
    this.shadowRoot.querySelector('.body').hidden = collapsed;
    const head = this._head;
    if (this.hasAttribute('collapsible')) {
      head.setAttribute('role', 'button');
      head.setAttribute('tabindex', '0');
      head.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    } else {
      head.removeAttribute('role');
      head.removeAttribute('tabindex');
      head.removeAttribute('aria-expanded');
    }
  }
  // Collapse toggles a reflected attribute on the persistent host — the body hides in place and the
  // caret's rotation transition fires (no subtree rebuild).
  _toggleCollapse() {
    if (this.hasAttribute('_collapsed')) this.removeAttribute('_collapsed'); else this.setAttribute('_collapsed', '');
    this._sync();
    this.dispatchEvent(new CustomEvent('toggle', { bubbles: true, composed: true, detail: { collapsed: this.hasAttribute('_collapsed') } }));
  }
}

export function defineAhaNumberedItem(tag = 'aha-numbered-item') {
  if (typeof customElements === 'undefined') return false;
  if (!customElements.get(tag)) customElements.define(tag, AhaNumberedItem);
  return true;
}
if (typeof window !== 'undefined') defineAhaNumberedItem();

export default { AhaNumberedItem, defineAhaNumberedItem };
