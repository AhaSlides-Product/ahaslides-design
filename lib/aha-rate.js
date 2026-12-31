/**
 * @ahaslides-product/design/aha-rate — the shared Rate primitive.
 *
 *   import '@ahaslides-product/design/aha-rate';   // registers <aha-rate>
 *   <aha-rate value="3"></aha-rate>
 *   <aha-rate value="3.5" allow-half></aha-rate>
 *   <aha-rate value="4" icon="system-heart-straight"></aha-rate>   // custom DS character
 *   <aha-rate value="4.8" size="sm" readonly precision="exact"></aha-rate>   // 16px stars, 4.8 fills 80% of the fifth
 *   <aha-rate value="4" size="lg"></aha-rate>   // 32px stars, 44px tap target each
 *   <aha-rate value="7" count="10" character="number"></aha-rate>   // numbers only: cells 1..10, whole steps
 *   <aha-rate value="0" count="10" character="number" min="0" readonly></aha-rate>   // a 0 to 10 score: cells 0..10, 0 fills the first cell
 *   <aha-rate value="4.5" brand="g2" readonly precision="exact"></aha-rate>   // G2 rating badge on hover or focus only: filled stars in --aha-g2-orange (colour rule 2.6c)
 *   <aha-rate value="3" surface="deck"></aha-rate>   // on an audience deck: empty glyphs and focus follow the --aha-deck-* ladder
 *
 * A star rating for capturing or displaying a score out of `count`. ONE element, shadow-DOM CSS,
 * themed only by --aha-* tokens → byte-identical in React and Vue. Selection and hover-preview
 * toggle a class / set a --fill width on PERSISTENT star nodes (no subtree rebuild), so the fill
 * animates. Each star is two stacked glyphs — an empty base + a clipped filled overlay — which lets
 * a value fill a star to 50% (`allow-half`). Supply `icon` to swap the star for any DS icon by name
 * (drawn as an outline glyph tinted by the brand fill). `size="sm"` draws 16px stars (default 24px); `size="lg"` draws 32px glyphs inside a 44px hit area per star, wrapping onto further centred rows when the host is narrower than the row (numbers: 44px cells that wrap instead of shrinking).
 * `precision="exact"` on a `readonly` rate fills the last star by the exact fraction (4.8 → 80%) instead of
 * rounding to a half. `character="number"` draws numbered cells (1..count) instead of a glyph, whole steps
 * only: the empty cell is outlined with the number in the default ink, a filled cell is the brand fill with a
 * white number. `min="0"` (numbers only) adds a 0 cell before 1, so a 0 to 10 scale reads as eleven cells and `value="0"`
 * fills the 0 cell; with no `value` attribute nothing is filled. `surface="deck"` reads the deck ladder that applyDeck / applyDeckTokens write (empty glyph and
 * cell outline --aha-deck-stroke-chip, number --aha-deck-ink, number on a fill --aha-deck-accent-ink, focus
 * ring --aha-deck-ink); with no deck tokens it renders exactly like the default. Emits a composed `change`
 * CustomEvent<{value}>.
 */
import { upgradeProperties } from './upgrade-properties.js';
import { escapeHtml } from './escape-html.js';
const STYLE = `
  :host{ display:inline-flex; color:var(--aha-color-primary,#E70E68); font-family:var(--aha-font-product,"Plus Jakarta Sans",sans-serif) }
  .stars{ display:inline-flex; gap:4px; font-family:inherit }
  .star{ position:relative; display:inline-flex; padding:0; border:0; background:none; cursor:pointer; line-height:0; color:inherit;
    outline:2px solid transparent; outline-offset:2px; border-radius:var(--aha-radius-xs,4px);
    transition:transform var(--aha-motion-fast,.1s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)) }
  .glyph{ display:inline-flex; line-height:0 }
  .glyph svg{ width:24px; height:24px }
  :host([size="sm"]) .stars, :host([size="small"]) .stars{ gap:var(--aha-space-2,2px) }
  :host([size="sm"]) .glyph svg, :host([size="small"]) .glyph svg{ width:16px; height:16px }
  :host([size="lg"]){ max-width:100% }
  :host([size="lg"]) .stars{ flex-wrap:wrap; justify-content:center; max-width:100% }
  :host([size="lg"]) .star{ padding:var(--aha-space-6,6px) }
  :host([size="lg"]) .fill{ inset:var(--aha-space-6,6px) }
  :host([size="lg"]) .glyph svg{ width:32px; height:32px }
  /* solid star (default character): empty base + pink overlay */
  .star svg path{ fill:var(--aha-gray-40,#E3E3E3);
    transition:fill var(--aha-motion-mid,.2s) var(--aha-ease-in-out,cubic-bezier(0.645,0.045,0.355,1)) }
  /* reveal via clip-path (compositor-friendly), not width — no layout thrash */
  .fill{ position:absolute; inset:0; clip-path:inset(0 100% 0 0);
    transition:clip-path var(--aha-motion-mid,.2s) var(--aha-ease-in-out,cubic-bezier(0.645,0.045,0.355,1)) }
  .fill svg path{ fill:currentColor }
  .star.on .fill{ clip-path:inset(0 0 0 0) }
  .star.half .fill{ clip-path:inset(0 50% 0 0) }
  .star.exact .fill{ clip-path:inset(0 calc((1 - var(--fraction,0)) * 100%) 0 0) }
  /* custom-icon character (outline glyph): empty grey base, filled overlay in the brand colour */
  .star aha-icon{ color:var(--aha-gray-40,#E3E3E3);
    transition:color var(--aha-motion-mid,.2s) var(--aha-ease-in-out,cubic-bezier(0.645,0.045,0.355,1)) }
  .fill aha-icon{ color:currentColor }
  :host([brand="g2"]){ color:var(--aha-g2-orange,#FF492C) }
  :host([brand="g2"]) .star:focus-visible{ outline-color:var(--aha-g2-orange,#FF492C) }
  .star:hover{ transform:scale(1.12) }
  .star:focus-visible{ outline-color:var(--aha-color-primary,#E70E68) }
  :host([readonly]) .star, :host([disabled]) .star{ cursor:default }
  :host([readonly]) .star:hover, :host([disabled]) .star:hover{ transform:none }
  :host([disabled]){ opacity:.4 }
  :host([surface="deck"]) .base svg path{ fill:var(--aha-deck-stroke-chip, var(--aha-gray-40,#E3E3E3)) }
  :host([surface="deck"]) .base aha-icon{ color:var(--aha-deck-stroke-chip, var(--aha-gray-40,#E3E3E3)) }
  :host([surface="deck"]) .star:focus-visible{ outline-color:var(--aha-deck-ink, var(--aha-color-primary,#E70E68)) }
  :host([character="number"]){ max-width:100% }
  :host([character="number"]) .stars{ display:flex; max-width:100%; gap:var(--aha-space-4,4px) }
  :host([character="number"]) .star{ flex:0 1 32px; min-width:24px; border-radius:var(--aha-radius-default,8px) }
  :host([character="number"]) .glyph{ box-sizing:border-box; width:100%; aspect-ratio:1; align-items:center; justify-content:center;
    border:1px solid currentColor; border-radius:var(--aha-radius-default,8px); line-height:1;
    font-size:var(--aha-size-default,14px); font-weight:var(--aha-weight-semibold,600); font-variant-numeric:tabular-nums }
  :host([character="number"]) .base{ border-color:var(--aha-gray-40,#E3E3E3); color:var(--aha-text-default,#1A1A1A);
    transition:border-color var(--aha-motion-mid,.2s) var(--aha-ease-in-out,cubic-bezier(0.645,0.045,0.355,1)) }
  :host([character="number"]) .fill{ background:currentColor }
  :host([character="number"]) .fill .digit{ color:var(--aha-white,#FFFFFF) }
  :host([character="number"][size="sm"]) .star, :host([character="number"][size="small"]) .star{ flex-basis:24px; border-radius:var(--aha-radius-sm,6px) }
  :host([character="number"][size="sm"]) .glyph, :host([character="number"][size="small"]) .glyph{ border-radius:var(--aha-radius-sm,6px); font-size:var(--aha-size-sm,12px) }
  :host([character="number"][size="lg"]) .stars{ flex-wrap:wrap }
  :host([character="number"][size="lg"]) .star{ flex:0 0 44px; min-width:44px; padding:0; border-radius:var(--aha-radius-lg,12px) }
  :host([character="number"][size="lg"]) .fill{ inset:0 }
  :host([character="number"][size="lg"]) .glyph{ border-radius:var(--aha-radius-lg,12px); font-size:var(--aha-size-l,16px) }
  :host([character="number"]) .star.half .fill, :host([character="number"]) .star.exact .fill{ clip-path:inset(0 100% 0 0) }
  :host([character="number"][surface="deck"]) .base{ border-color:var(--aha-deck-stroke-chip, var(--aha-gray-40,#E3E3E3)); color:var(--aha-deck-ink, var(--aha-text-default,#1A1A1A)) }
  :host([character="number"][surface="deck"]) .fill .digit{ color:var(--aha-deck-accent-ink, var(--aha-white,#FFFFFF)) }
  @media (prefers-reduced-motion: reduce){ *{ transition:none !important } }
`;
const STAR = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M18.3203 8.93578L14.7969 12.0108L15.8524 16.5889C15.9082 16.8282 15.8923 17.0787 15.8065 17.309C15.7208 17.5394 15.5691 17.7393 15.3703 17.8839C15.1716 18.0284 14.9346 18.1112 14.6891 18.1218C14.4436 18.1324 14.2004 18.0704 13.9899 17.9436L9.99689 15.5217L6.01252 17.9436C5.80203 18.0704 5.55881 18.1324 5.31328 18.1218C5.06775 18.1112 4.83079 18.0284 4.63204 17.8839C4.4333 17.7393 4.28157 17.5394 4.19584 17.309C4.1101 17.0787 4.09417 16.8282 4.15002 16.5889L5.20392 12.0155L1.6797 8.93578C1.49331 8.77502 1.35852 8.5628 1.29225 8.32574C1.22598 8.08868 1.23117 7.83733 1.30718 7.60321C1.38319 7.36909 1.52663 7.16262 1.71952 7.0097C1.9124 6.85678 2.14614 6.76421 2.39142 6.74359L7.03674 6.34125L8.85002 2.01625C8.94471 1.78931 9.10443 1.59546 9.30907 1.45911C9.51371 1.32276 9.75411 1.25 10 1.25C10.2459 1.25 10.4863 1.32276 10.691 1.45911C10.8956 1.59546 11.0553 1.78931 11.15 2.01625L12.9688 6.34125L17.6125 6.74359C17.8578 6.76421 18.0915 6.85678 18.2844 7.0097C18.4773 7.16262 18.6208 7.36909 18.6968 7.60321C18.7728 7.83733 18.778 8.08868 18.7117 8.32574C18.6454 8.5628 18.5106 8.77502 18.3242 8.93578H18.3203Z"/></svg>'; // ds-lint-allow: svg (star glyph — sub-glyph chrome drawn on the rating fill, not a catalogue icon)

export class AhaRate extends HTMLElement {
  static get observedAttributes() { return ['value', 'count', 'max', 'min', 'icon', 'character', 'allow-half', 'size', 'precision', 'disabled', 'readonly']; }
  attributeChangedCallback(name) {
    // count/icon/allow-half change the glyph set → rebuild; value/state changes just repaint.
    if (name === 'count' || name === 'max' || name === 'min' || name === 'icon' || name === 'character' || name === 'allow-half' || name === 'size' || name === 'precision') { this._render(); return; }
    this._paint(this._shown()); this._syncState();
  }

  get count() { return Math.max(1, parseInt(this.getAttribute('count') || this.getAttribute('max') || '5', 10)); }
  get max() { return this.count; }   // DS V3 names it `count`; `max` kept as an alias
  get value() { return parseFloat(this.getAttribute('value') || '0') || 0; }
  get min() { return this.numbers && this.getAttribute('min') === '0' ? 0 : 1; }
  get _rated() { return this.min === 1 || (this.getAttribute('value') ?? '') !== ''; }
  _shown() { return this._rated ? this.value : null; }
  set value(v) { this.setAttribute('value', String(v)); }
  get allowHalf() { return this.hasAttribute('allow-half') && !this.numbers; }
  get allowClear() { return this.hasAttribute('allow-clear'); }
  get icon() { return this.getAttribute('icon') || ''; }
  get numbers() { return this.getAttribute('character') === 'number'; }
  get large() { return this.getAttribute('size') === 'lg'; }
  get small() { return ['sm', 'small'].includes(this.getAttribute('size')); }
  get exact() { return this.getAttribute('precision') === 'exact' && this.readonly; }
  get readonly() { return this.hasAttribute('readonly'); }
  set readonly(v) { this.toggleAttribute('readonly', v === '' || !!v); }
  get disabled() { return this.hasAttribute('disabled'); }

  connectedCallback() { upgradeProperties(this, ['value', 'readonly']); this._render(); }

  _render() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    const glyphFor = this.numbers
      ? (i) => `<span class="digit">${i}</span>`
      : () => (this.icon
        ? `<aha-icon name="${escapeHtml(this.icon)}" size="${this.small ? 16 : this.large ? 32 : 24}" decorative></aha-icon>`
        : STAR);
    const stars = Array.from({ length: this.count - this.min + 1 }, (_, i) => i + this.min).map((i) =>
      `<button class="star" type="button" part="star" role="radio" aria-label="${i} of ${this.count}" data-i="${i}">` +
      `<span class="glyph base">${glyphFor(i)}</span><span class="glyph fill" aria-hidden="true">${glyphFor(i)}</span></button>`).join('');
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><span class="stars" role="radiogroup">${stars}</span>`;
    this._buttons = Array.from(this.shadowRoot.querySelectorAll('.star'));
    this._paint(this._shown());
    this._syncState();
    if (this.readonly || this.disabled) {
      this._buttons.forEach((btn) => { btn.tabIndex = -1; });
      return;
    }
    this._buttons.forEach((btn) => {
      const n = Number(btn.dataset.i);
      btn.addEventListener('mousemove', (e) => this._paint(this._hoverValue(btn, n, e)));
      btn.addEventListener('mouseenter', (e) => this._paint(this._hoverValue(btn, n, e)));
      btn.addEventListener('click', (e) => this._commit(this._hoverValue(btn, n, e)));
    });
    const group = this.shadowRoot.querySelector('.stars');
    group.addEventListener('mouseleave', () => this._paint(this._shown()));
    group.addEventListener('keydown', (e) => this._onKey(e));
  }

  // The value a pointer over star `n` represents — its left half is n-0.5 when allow-half is on.
  _hoverValue(btn, n, e) {
    if (!this.allowHalf) return n;
    const r = btn.getBoundingClientRect();
    return (e && (e.clientX - r.left) < r.width / 2) ? n - 0.5 : n;
  }

  _commit(v) {
    // allow-clear: clicking the current value again clears the rating.
    const clear = this.allowClear && this._rated && v === this.value;
    const next = clear && this.min === 0 ? null : clear ? 0 : v;
    if (next === null) this.removeAttribute('value'); else this.setAttribute('value', String(next));
    this._paint(next);
    this._syncState();
    this.dispatchEvent(new CustomEvent('change', { bubbles: true, composed: true, detail: { value: next } }));
  }

  _onKey(e) {
    const max = this.count;
    const step = this.allowHalf ? 0.5 : 1;
    const min = this.min;
    let v = this._rated ? this.value : min - step;
    switch (e.key) {
      case 'ArrowRight': case 'ArrowUp': v = Math.min(max, v + step); break;
      case 'ArrowLeft': case 'ArrowDown': v = Math.max(0, v - step); break;
      case 'Home': v = min === 0 ? 0 : step; break;
      case 'End': v = max; break;
      default: return;
    }
    e.preventDefault();
    this._commit(v);
    const focusIdx = Math.max(0, Math.ceil(v) - this.min);
    if (this._buttons[focusIdx]) this._buttons[focusIdx].focus();
  }

  // Visual fill only — also used for hover preview, so it must not touch aria.
  _paint(n) {
    if (!this._buttons) return;
    this._buttons.forEach((btn, i) => {
      const filled = n !== null && i + this.min <= n;
      const exact = this.exact && !filled && n > i;
      const half = !this.exact && !filled && (i + 0.5) <= n;
      btn.classList.toggle('on', filled);
      btn.classList.toggle('half', half);
      btn.classList.toggle('exact', exact);
      if (exact) btn.style.setProperty('--fraction', String(n - i)); else btn.style.removeProperty('--fraction');
    });
  }

  _syncState() {
    if (!this._buttons) return;
    const v = this._shown();
    let checkedIdx = -1;
    this._buttons.forEach((btn, i) => {
      const checked = v !== null && Math.ceil(v) === (i + this.min);
      if (checked) checkedIdx = i;
      btn.setAttribute('aria-checked', checked ? 'true' : 'false');
      btn.tabIndex = checked ? 0 : -1;
    });
    if (checkedIdx === -1 && this._buttons[0]) this._buttons[0].tabIndex = 0;
  }
}

export function defineAhaRate(tag = 'aha-rate') {
  if (typeof customElements === 'undefined') return false;
  if (!customElements.get(tag)) customElements.define(tag, AhaRate);
  return true;
}
if (typeof window !== 'undefined') defineAhaRate();

export default { AhaRate, defineAhaRate };
