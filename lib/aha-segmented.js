/**
 * @ahaslides-product/design/aha-segmented — the shared Segmented control.
 *
 *   import '@ahaslides-product/design/aha-segmented';   // registers <aha-segmented>
 *   <aha-segmented options="Day|Week|Month" value="Week"></aha-segmented>
 *   <aha-segmented aria-label="Billing period" options="Monthly|Yearly"></aha-segmented>   // the host aria-label names the inner tablist
 *
 * A single-choice switch between a few mutually-exclusive options, laid out inline. The DS V3
 * Segmented is a family, not a flat pill row: each item can be a label, a leading icon + label, or
 * an icon-only glyph (an aria-label is then required); an option can be disabled, or the whole
 * control disabled; it comes in three app `size`s (small · medium · large), a `canvas` size for the
 * presenter slide canvas (48px track, 40px segments, 18px labels, inked by applyCanvasDeck's --aha-deck-*
 * ladder), and a `block` mode that stretches it full-width with flex-equal options.
 *
 * `options` accepts two forms:
 *   "Day|Week|Month"                                              a pipe-separated list of labels
 *   [{value,label?,icon?,disabled?,ariaLabel?,testid?,shortcut?}, …]   a JSON array (richer per-item API)
 *
 * An option's `shortcut` ("1", "2", "Mod+K") draws the shared DS keyboard chip (lib/shortcut-key.js)
 * inside that option's button, after its label, scaled to the size: 18px / 12px at small and medium,
 * 24px / 14px at large and canvas. Display only: the chip binds no key (the host app handles the
 * keydown) and is aria-hidden; the button carries the key as aria-keyshortcuts, and the option's
 * `ariaLabel`, when given, names it ("Whole quiz (1)").
 *
 * ONE element, shadow-DOM CSS, themed only by --aha-* tokens → byte-identical in React and Vue.
 * Zero dependencies. Selection slides a PERSISTENT thumb (transform on a node that is never rebuilt),
 * so it animates. Icons are summoned by name from the DS icon library via <aha-icon> — never an
 * inline glyph. Emits a composed `change` CustomEvent<{value,index}>.
 */
import { upgradeProperties } from './upgrade-properties.js';
import { SHORTCUT_CHIP_STYLE, fillShortcutChip, ariaKeyShortcuts } from './shortcut-key.js';
const toggleAttr = (node, name, value) => (value == null ? node.removeAttribute(name) : node.setAttribute(name, value));
const STYLE = `
  :host{ display:inline-flex; font-family:var(--aha-deck-font, var(--aha-font-product,"Plus Jakarta Sans",sans-serif)) }
  :host([block]){ display:flex; width:100% }
  .track{ position:relative; display:inline-flex; box-sizing:border-box; padding:2px; gap:0;
    background:var(--aha-gray-20,#F7F7F7); border-radius:var(--aha-radius-default,8px);
    font-family:inherit }
  :host([block]) .track{ display:flex; width:100% }
  /* a field in a stacked settings row gets --aha-field-width:100%, so the track fills the row; unset (inline) it stays content-sized */
  .track{ width:var(--aha-field-width,auto) }
  .thumb{ position:absolute; top:2px; bottom:2px; left:2px; width:0;
    background:var(--aha-bg-container,#FFFFFF); border-radius:var(--aha-radius-xs,4px);
    box-shadow:0 1px 2px color-mix(in srgb, var(--aha-gray-100,#1A1A1A) 12%, transparent);
    transition:transform var(--aha-motion-mid,.2s) var(--aha-ease-in-out-circ,cubic-bezier(0.78,0.14,0.15,0.86)) }
  .seg{ position:relative; z-index:1; box-sizing:border-box; border:0; background:none; cursor:pointer;
    display:inline-flex; align-items:center; justify-content:center; gap:6px;
    padding:0 16px; height:32px; min-width:0; flex:1 1 auto; white-space:nowrap;
    font-family:inherit; font-size:14px; font-weight:400; color:var(--aha-text-secondary,#4A4A4A);
    border-radius:var(--aha-radius-sm,6px); outline:2px solid transparent; outline-offset:-2px;
    transition:color var(--aha-motion-mid,.2s) var(--aha-ease-in-out,cubic-bezier(0.645,0.045,0.355,1)) }
  .seg aha-icon{ flex:0 0 auto; color:currentColor }
  :host([block]) .seg{ flex:1 1 0 }
  .seg.icon-only{ padding:0 8px }
  .seg:not([disabled]):hover{ color:var(--aha-text-default,#1A1A1A) }
  .seg.on{ color:var(--aha-text-default,#1A1A1A) }
  .seg:focus-visible{ outline-color:var(--aha-color-primary,#E70E68) }
  .seg[disabled]{ color:var(--aha-text-disabled,#B5B5B5); cursor:not-allowed }

  /* sizes — height / padding / font / radius from the token scale */
  :host([size="small"]) .track{ border-radius:var(--aha-radius-sm,6px) }
  :host([size="small"]) .thumb{ border-radius:var(--aha-radius-xs,4px) }
  :host([size="small"]) .seg{ height:24px; padding:0 12px; font-size:12px; border-radius:var(--aha-radius-xs,4px) }
  :host([size="small"]) .seg.icon-only{ padding:0 6px }
  :host([size="large"]) .track{ border-radius:var(--aha-radius-lg,12px) }
  :host([size="large"]) .thumb{ border-radius:var(--aha-radius-default,8px) }
  :host([size="large"]) .seg{ height:40px; padding:0 20px; font-size:16px; border-radius:var(--aha-radius-default,8px) }
  :host([size="large"]) .seg.icon-only{ padding:0 12px }
  /* canvas: the slide-canvas step, inked by the applyCanvasDeck ladder; with no deck applied it falls back to the product colours */
  :host([size="canvas"]) .track{ padding:var(--aha-space-4,4px); border-radius:var(--aha-deck-container-radius-lg, var(--aha-radius-lg,12px));
    background:var(--aha-deck-container-fill, var(--aha-gray-20,#F7F7F7)) }
  :host([size="canvas"]) .thumb{ top:var(--aha-space-4,4px); bottom:var(--aha-space-4,4px); left:var(--aha-space-4,4px); border-radius:var(--aha-deck-container-radius-sm, var(--aha-radius-default,8px));
    background:var(--aha-deck-fill-active, var(--aha-bg-container,#FFFFFF));
    box-shadow:inset 0 0 0 1px var(--aha-deck-stroke-chip, color-mix(in srgb, var(--aha-gray-100,#1A1A1A) 12%, transparent)) }
  :host([size="canvas"]) .seg{ height:40px; padding:0 var(--aha-space-24,24px); gap:var(--aha-space-8,8px); font-size:18px; font-weight:600;
    border-radius:var(--aha-deck-container-radius-sm, var(--aha-radius-default,8px));
    color:var(--aha-deck-ink-secondary, var(--aha-text-secondary,#4A4A4A)) }
  :host([size="canvas"]) .seg.icon-only{ padding:0 var(--aha-space-10,10px) }
  :host([size="canvas"]) .seg:not([disabled]):hover,
  :host([size="canvas"]) .seg.on{ color:var(--aha-deck-ink, var(--aha-text-default,#1A1A1A)) }
  :host([size="canvas"]) .seg:focus-visible{ outline-color:var(--aha-button-focus-ring, var(--aha-color-primary,#E70E68)) }
  :host([size="canvas"]) .seg[disabled]{ color:var(--aha-deck-line, var(--aha-text-disabled,#B5B5B5)) }

  .seg .shortcut{ height:18px; min-width:18px; padding:0 var(--aha-space-4,4px); font-size:var(--aha-size-sm,12px) }
  .seg .shortcut.square{ padding:0; width:18px }
  :host([size="large"]) .seg .shortcut, :host([size="canvas"]) .seg .shortcut{ height:24px; min-width:24px; padding:0 var(--aha-space-6,6px); font-size:var(--aha-size-default,14px) }
  :host([size="large"]) .seg .shortcut.square, :host([size="canvas"]) .seg .shortcut.square{ padding:0; width:24px }

  :host([disabled]){ opacity:.4 }
  :host([disabled]) .seg{ cursor:not-allowed }
  @media (prefers-reduced-motion: reduce){ *{ transition:none !important } }
`;

const SEGMENT_MARKUP = '<span class="txt"></span><kbd class="shortcut" part="shortcut" aria-hidden="true" hidden></kbd>';

export class AhaSegmented extends HTMLElement {
  static get observedAttributes() { return ['options', 'value', 'size', 'block', 'disabled', 'aria-label']; }
  attributeChangedCallback(name) {
    if (!this.shadowRoot) return;
    // value alone is a per-state toggle on persistent nodes (no rebuild → the thumb transition fires);
    // options/size/block/disabled/aria-label update the persistent segment nodes in place.
    if (name === 'value') this._select(this._values.indexOf(this.value), false);
    else this._render();
  }

  // options: pipe-string OR JSON array of {value,label?,icon?,disabled?,ariaLabel?,testid?,shortcut?}. Normalised to objects.
  get options() {
    const raw = this.getAttribute('options') || '';
    if (raw.trim().startsWith('[')) {
      try {
        return JSON.parse(raw).map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
          .filter((o) => o && o.value != null);
      } catch { return []; }
    }
    return raw.split('|').map((s) => s.trim()).filter(Boolean).map((s) => ({ value: s, label: s }));
  }
  set options(v) { v ? this.setAttribute('options', typeof v === 'string' ? v : JSON.stringify(v)) : this.removeAttribute('options'); }
  get _values() { return this.options.map((o) => String(o.value)); }
  get value() { return this.getAttribute('value') || this._values[0] || ''; }
  set value(v) { this.setAttribute('value', String(v)); }
  get disabled() { return this.hasAttribute('disabled'); }

  connectedCallback() {
    upgradeProperties(this, ['value', 'options']);
    if (!this.shadowRoot) this._build();
    this._render();
  }

  _build() {
    this.attachShadow({ mode: 'open' }).innerHTML =
      `<style>${STYLE}${SHORTCUT_CHIP_STYLE}</style><span class="track" part="track" role="tablist"><span class="thumb" part="thumb"></span></span>`;
    this._track = this.shadowRoot.querySelector('.track');
    this._thumb = this.shadowRoot.querySelector('.thumb');
    this._segs = [];
    this._track.addEventListener('click', (e) => {
      const seg = e.target.closest && e.target.closest('.seg');
      if (!seg || seg.hasAttribute('disabled')) return;
      const i = Number(seg.dataset.i);
      this.setAttribute('value', this._values[i]);
      this._select(i, true);
    });
    this._track.addEventListener('keydown', (e) => this._onKey(e));
  }

  disconnectedCallback() {
    if (this._resizeObserver) this._resizeObserver.disconnect();
  }

  _render() {
    const opts = this.options;
    const wholeDisabled = this.disabled;
    const iconSize = this.getAttribute('size') === 'canvas' ? '20' : '16';
    if (this.hasAttribute('aria-label')) this._track.setAttribute('aria-label', this.getAttribute('aria-label'));
    else this._track.removeAttribute('aria-label');
    while (this._segs.length > opts.length) this._segs.pop().remove();
    while (this._segs.length < opts.length) {
      const seg = document.createElement('button');
      seg.type = 'button';
      seg.setAttribute('part', 'segment');
      seg.setAttribute('role', 'tab');
      seg.innerHTML = SEGMENT_MARKUP;
      this._track.append(seg);
      this._segs.push(seg);
    }
    opts.forEach((o, i) => {
      const seg = this._segs[i];
      const label = o.label != null ? String(o.label) : '';
      const iconOnly = !!o.icon && !label;
      const shortcut = !iconOnly && typeof o.shortcut === 'string' ? o.shortcut.trim() : '';
      const txt = seg.querySelector('.txt');
      const chip = seg.querySelector('.shortcut');
      seg.className = `seg${iconOnly ? ' icon-only' : ''}`;
      seg.dataset.i = String(i);
      toggleAttr(seg, 'data-testid', o.testid ? String(o.testid) : null);
      toggleAttr(seg, 'aria-label', iconOnly ? String(o.ariaLabel || o.value) : (shortcut && o.ariaLabel ? String(o.ariaLabel) : null));
      toggleAttr(seg, 'aria-keyshortcuts', shortcut ? ariaKeyShortcuts(shortcut) : null);
      seg.disabled = wholeDisabled || !!o.disabled;
      let icon = seg.querySelector(':scope > aha-icon');
      if (o.icon && !icon) {
        icon = document.createElement('aha-icon');
        icon.setAttribute('aria-hidden', 'true');
        seg.prepend(icon);
      } else if (!o.icon && icon) icon.remove();
      if (o.icon) {
        icon.setAttribute('name', String(o.icon));
        icon.setAttribute('size', iconSize);
      }
      txt.textContent = label;
      txt.hidden = iconOnly;
      fillShortcutChip(chip, shortcut);
    });
    const cur = this._values.indexOf(this.value);
    this._select(cur >= 0 ? cur : this._firstEnabled(), false);
    this._observeSizes();
  }

  _observeSizes() {
    if (typeof ResizeObserver === 'undefined') return;
    if (!this._resizeObserver) this._resizeObserver = new ResizeObserver(() => this._placeThumb());
    this._resizeObserver.disconnect();
    this._resizeObserver.observe(this._track);
    this._segs.forEach((seg) => this._resizeObserver.observe(seg));
  }

  _placeThumb() {
    const seg = this._segs && this._segs.find((s) => s.classList.contains('on'));
    if (!seg || !this._thumb) return;
    this._thumb.style.width = seg.offsetWidth + 'px';
    const inset = this.getAttribute('size') === 'canvas' ? 4 : 2;
    this._thumb.style.transform = `translateX(${seg.offsetLeft - inset}px)`;
  }

  _firstEnabled() { return this.options.findIndex((o) => !o.disabled && !this.disabled); }
  _enabledIndexes() { return this.options.map((o, i) => (o.disabled || this.disabled) ? -1 : i).filter((i) => i >= 0); }

  _onKey(e) {
    const enabled = this._enabledIndexes();
    if (!enabled.length) return;
    const cur = this._values.indexOf(this.value);
    const pos = Math.max(0, enabled.indexOf(cur));
    let next;
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': next = enabled[(pos + 1) % enabled.length]; break;
      case 'ArrowLeft': case 'ArrowUp': next = enabled[(pos - 1 + enabled.length) % enabled.length]; break;
      case 'Home': next = enabled[0]; break;
      case 'End': next = enabled[enabled.length - 1]; break;
      default: return;
    }
    e.preventDefault();
    this.setAttribute('value', this._values[next]);
    this._select(next, true, true);
  }

  _select(index, emit, focus) {
    if (!this._segs || index < 0 || index >= this._segs.length) return;
    this._segs.forEach((s, i) => {
      const on = i === index;
      s.classList.toggle('on', on);
      s.setAttribute('aria-selected', String(on));
      s.tabIndex = on && !s.hasAttribute('disabled') ? 0 : -1;
    });
    const seg = this._segs[index];
    this._placeThumb();
    if (focus && seg) seg.focus();
    if (emit) this.dispatchEvent(new CustomEvent('change', { bubbles: true, composed: true, detail: { value: this._values[index], index } }));
  }
}

export function defineAhaSegmented(tag = 'aha-segmented') {
  if (typeof customElements === 'undefined') return false;
  if (!customElements.get(tag)) customElements.define(tag, AhaSegmented);
  return true;
}
if (typeof window !== 'undefined') defineAhaSegmented();

export default { AhaSegmented, defineAhaSegmented };
