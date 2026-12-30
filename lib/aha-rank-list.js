/**
 * @ahaslides-product/design/aha-rank-list — "put these in the right order" on the audience phone.
 *
 *   import '@ahaslides-product/design/aha-rank-list';   // registers <aha-rank-list>
 *   <aha-rank-list group-label="Order the planets by size" lock-key="slide-42"
 *     options='[{"id":"j","label":"Jupiter"},{"id":"e","label":"Earth"},{"id":"m","label":"Mars"}]'></aha-rank-list>
 *   list.addEventListener('change', (e) => e.detail.value);   // ["e","j","m"], the ordered ids
 *
 * The sibling of <aha-answer-option>: the same frosted row, ink edge and 8px corners, so
 * a ranking list and a pick list read as one family. `group-label` names the list and shows above the rows as a caption; `hide-caption` keeps the name and hides the caption. `touch` makes the move buttons 44px, side by side 8px apart, and the disabled ones 55% opaque. Instead of a pick each row carries a position:
 * an ordinal badge in the deck accent (numeral in the deck accent ink, white without a deck) that renumbers live. Two ways to move a row:
 * the move-up / move-down buttons (the keyboard and switch path; disabled at the ends), and a pointer
 * drag where the row follows the finger and the others slide out of its way. Every move is announced
 * to a screen reader. Option images fill their slot (cover).
 *
 * `expandable` is the long-text variant, the same row as <aha-answer-option expandable>: the label clamps to 4 lines,
 * More shows when it is cut, and the picture (after the text) shows an expand overlay on hover. More and the picture emit
 * composed `expand` ({ detail: { id, source: 'more' | 'image' } }); open the slide's modal page in response.
 * On a list that is not `expandable`, a picture's expand button emits a cancelable, composed `picture-expand` ({ detail: { image, title } }):
 * call preventDefault() and open a modal page with openPluginModal, holding <aha-audience-modal image fit-image> with the option text. Uncancelled, the picture opens in a sheet inside the page (deprecated in a slide iframe). `disabled`, or a submission
 * through `lock-key`, locks the list and restores the submitted order after an iframe remount.
 */
import './icons.js';
import { AudienceElement, DECK_STYLE, escapeHtml, watchSubmissionLock } from './audience-deck.js';
import { PICTURE_EXPAND_STYLE, pictureExpandHtml, expandPicture } from './picture-expand.js';
import { EXPANDABLE_STYLE, SHADE_HTML, MORE_HTML, measureClamp, syncExpandPicture } from './expandable-option.js';
import { upgradeProperties } from './upgrade-properties.js';

/** The option ids in `order` first (unknown ids dropped), then any option it does not mention. */
export function resolveOrder(optionIds, order) {
  const known = new Set(optionIds);
  const kept = (Array.isArray(order) ? order : []).map(String).filter((id) => known.has(id));
  return [...kept, ...optionIds.filter((id) => !kept.includes(id))];
}

const STYLE = DECK_STYLE + `
  :host{ display:block }
  .caption{ margin:0 0 var(--aha-space-12, 12px); font-size:12px; line-height:18px; color:var(--_ink-secondary) }
  .caption:empty{ display:none }
  .list{ position:relative; display:flex; flex-direction:column; gap:var(--aha-space-8, 8px); margin-block:var(--aha-space-16, 16px) }
  .row{ position:relative; box-sizing:border-box; display:flex; align-items:center; gap:var(--aha-space-12, 12px);
    min-height:var(--aha-space-56, 56px); padding-block:var(--aha-space-4, 4px); padding-inline:var(--aha-space-16, 16px) var(--aha-space-8, 8px);
    border-radius:var(--aha-radius-default, 8px); color:var(--_ink); cursor:grab; touch-action:none;
    transition:transform var(--aha-motion-mid, .2s) var(--aha-ease-out, cubic-bezier(0.215,0.61,0.355,1)), box-shadow var(--aha-motion-mid, .2s) var(--aha-ease-out, cubic-bezier(0.215,0.61,0.355,1)) }
  .row[data-tall]{ padding-block:var(--aha-space-8, 8px) }
  .row[data-image]:not([data-image-only]){ padding-block:var(--aha-space-6, 6px) }
  .row[data-image]:not([data-image-only]) .picture{ margin-inline-end:calc(-1 * var(--aha-space-6, 6px)) }
  .row[data-image-only] .picture{ margin-inline-end:calc(-1 * var(--aha-space-4, 4px)) }
  .row[data-dragging]{ z-index:2; transition:none; box-shadow:0 8px 24px color-mix(in srgb, var(--_ink) 22%, transparent) }
  .row[data-settling]{ transition:transform var(--aha-motion-mid, .2s) var(--aha-ease-out, cubic-bezier(0.215,0.61,0.355,1)) }
  .surface{ position:absolute; inset:0; pointer-events:none; border:1px solid var(--_stroke); border-radius:inherit;
    background:var(--_surface); -webkit-backdrop-filter:var(--_frost); backdrop-filter:var(--_frost);
    transition:background var(--aha-motion-mid, .2s) var(--aha-ease-in-out, cubic-bezier(0.645,0.045,0.355,1)) }
  .row:hover .surface{ background:var(--_surface-hover) }
  :host([disabled]) .row, :host([data-locked]) .row{ cursor:default; touch-action:auto }
  :host([disabled]) .surface, :host([data-locked]) .surface{ background:var(--_surface-disabled) }
  .badge{ position:relative; flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center; width:var(--aha-space-24, 24px); height:var(--aha-space-24, 24px);
    border-radius:var(--aha-radius-pill, 999px); background:var(--aha-deck-accent, var(--_mark)); color:var(--aha-deck-accent-ink, var(--aha-white, #FFFFFF));
    font-size:var(--aha-size-sm, 12px); line-height:var(--aha-space-16, 16px); font-weight:600; font-variant-numeric:tabular-nums }
  .picture{ position:relative; flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center; overflow:hidden;
    width:var(--aha-space-44, 44px); height:var(--aha-space-44, 44px); border-radius:var(--aha-radius-default, 8px) }
  .row[data-image-only] .picture{ flex:1 1 auto; width:auto; height:auto; min-height:var(--aha-space-48, 48px); max-height:200px; background:var(--aha-gray-25, #F3F3F3) }
  .picture img{ width:100%; height:100%; object-fit:cover }
  .row[data-image-only] .picture img{ height:auto; max-height:200px; object-fit:contain }
  .label{ position:relative; flex:1 1 auto; min-width:0; font-size:16px; line-height:24px; font-weight:var(--aha-weight-regular, 400); overflow-wrap:anywhere;
    display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden }
  .controls{ position:relative; flex:0 0 auto; display:flex; align-items:center; gap:var(--aha-space-4, 4px); color:var(--_ink) }
  .moves{ display:flex; flex-direction:column; margin-block:calc(-1 * var(--aha-space-10, 10px)) }
  .move{ display:inline-flex; align-items:center; justify-content:center; width:24px; height:24px; padding:0; margin:0;
    border:0; border-radius:var(--aha-radius-xs, 4px); background:transparent; color:inherit; cursor:pointer;
    transition:background var(--aha-motion-fast, .1s) var(--aha-ease-out, cubic-bezier(0.215,0.61,0.355,1)), opacity var(--aha-motion-fast, .1s) var(--aha-ease-out, cubic-bezier(0.215,0.61,0.355,1)) }
  .move:hover:not(:disabled){ background:color-mix(in srgb, var(--_ink) 10%, transparent) }
  .move:focus-visible{ outline:2px solid var(--_ink); outline-offset:1px }
  .move:disabled{ cursor:default; opacity:.4 }
  :host([touch]) .moves{ flex-direction:row; gap:var(--aha-space-8, 8px); margin-block:0 }
  :host([touch]) .move{ width:var(--aha-space-44, 44px); height:var(--aha-space-44, 44px); border-radius:var(--aha-radius-default, 8px) }
  :host([touch]) .move:active:not(:disabled){ background:color-mix(in srgb, var(--_ink) 18%, transparent) }
  :host([touch]) .move:disabled{ opacity:.55 }
  :host([hide-caption]) .caption{ display:none }
  .grip{ display:inline-flex; align-items:center; justify-content:center; width:var(--aha-space-24, 24px); height:var(--aha-space-32, 32px); color:var(--_ink-secondary) }
  .body{ display:contents }
  .row[data-expandable][data-image-only] .body{ display:none }
  ${EXPANDABLE_STYLE}
  ${PICTURE_EXPAND_STYLE}
  .live{ position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap }
  @media (prefers-reduced-motion: reduce){ .row, .surface, .move{ transition:none } }
`;

const parseJson = (text, fallback) => { try { return text ? JSON.parse(text) : fallback; } catch { return fallback; } };

export class AhaRankList extends AudienceElement {
  static get observedAttributes() { return [...AudienceElement.deckAttributes, 'options', 'value', 'group-label', 'hide-caption', 'touch', 'disabled', 'lock-key', 'expandable', 'more-label', 'expand-label', 'expand-picture-label', 'move-up-label', 'move-down-label', 'moved-label', 'image-option-label']; }
  constructor() {
    super();
    this.shadowRoot.append(document.createRange().createContextualFragment(
      `<style>${STYLE}</style><p class="caption" part="caption" aria-hidden="true" dir="auto"></p><div class="list" part="list" role="list"></div><span class="live" aria-live="polite" aria-atomic="true"></span>`));
    this._list = this.shadowRoot.querySelector('.list');
    this._options = null;
    this._order = null;
    this._locked = false;
    this._drag = null;
    this._list.addEventListener('pointerdown', (event) => this._down(event));
    this._list.addEventListener('pointermove', (event) => this._move(event));
    this._list.addEventListener('pointerup', (event) => this._up(event));
    this._list.addEventListener('pointercancel', (event) => this._up(event));
    this._list.addEventListener('click', (event) => {
      const enlarge = event.target.closest('.expand');
      if (enlarge) {
        event.stopPropagation();
        const row = enlarge.closest('.row');
        expandPicture(this, { image: row.querySelector('.picture img').getAttribute('src'), title: row.querySelector('.label')?.textContent.trim() });
        return;
      }
      const button = event.target.closest('.move');
      if (button) { this._step(button.closest('.row').dataset.optionId, Number(button.dataset.step)); return; }
      const source = event.target.closest('.more') ? 'more' : event.target.closest('.picture') && this.hasAttribute('expandable') ? 'image' : null;
      if (source) this._expand(event.target.closest('.row').dataset.optionId, source);
    });
    this._list.addEventListener('keydown', (event) => {
      if ((event.key === 'Enter' || event.key === ' ') && event.target.closest('.picture[role="button"]')) {
        event.preventDefault();
        this._expand(event.target.closest('.row').dataset.optionId, 'image');
      }
    });
    this._resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => this._measureClamps());
  }
  connectedCallback() {
    upgradeProperties(this, ['options', 'value']);
    super.connectedCallback();
    this._buildRows();
    this._watchLock();
    this._resizeObserver?.observe(this._list);
  }
  _watchLock() {
    this._unwatchLock?.();
    this._unwatchLock = watchSubmissionLock(this, (record) => {
      this._locked = !!record;
      this.toggleAttribute('data-locked', this._locked);
      if (record && Array.isArray(record.value)) this._order = record.value.map(String);
      this._arrange();
    });
  }
  disconnectedCallback() { this._unwatchLock?.(); this._unwatchLock = null; this._resizeObserver?.disconnect(); }
  attributeChangedCallback(name, previous, next) {
    super.attributeChangedCallback(name, previous, next);
    if (!this.isConnected) return;
    if (name === 'options') { this._options = null; this._buildRows(); return; }
    if (name === 'value') this._order = null;
    if (name === 'lock-key') { if (this._unwatchLock) this._watchLock(); return; }
    this._arrange();
    if (name === 'expandable') this._measureClamps();
  }

  get options() { return this._options ?? parseJson(this.getAttribute('options'), []); }
  set options(list) { this._options = Array.isArray(list) ? list : []; this._buildRows(); }
  /** The ordered option ids. */
  get value() { return resolveOrder(this.options.map((o) => String(o.id)), this._order ?? parseJson(this.getAttribute('value'), null)); }
  set value(order) { this._order = Array.isArray(order) ? order.map(String) : null; this._arrange(); }

  /** The attribute `attr` (or `fallback`) with each {key} replaced from `values`. */
  _fill(attr, fallback, values) {
    return (this.getAttribute(attr) || fallback).replace(/\{(\w+)\}/g, (match, key) => (key in values ? String(values[key]) : match));
  }
  _inert() { return this.hasAttribute('disabled') || this._locked; }
  _buildRows() {
    const fragment = document.createDocumentFragment();
    for (const option of this.options) {
      const row = document.createElement('div');
      const label = String(option.label ?? '').trim();
      const image = option.image || option.imageUrl;
      row.className = 'row';
      row.dataset.optionId = String(option.id);
      row.setAttribute('role', 'listitem');
      row.toggleAttribute('data-image-only', !!image && !label);
      row.toggleAttribute('data-tall', !!image && !label || label.length > 60);
      row.toggleAttribute('data-image', !!image);
      row.toggleAttribute('data-expandable', this.hasAttribute('expandable'));
      const name = label || this.getAttribute('image-option-label') || 'Image option';
      row.append(document.createRange().createContextualFragment(
        `<span class="surface"></span><span class="badge" aria-hidden="true"></span>` +
        (label ? `<span class="body"><span class="label" dir="auto">${escapeHtml(label)}</span>${MORE_HTML.replace('<aha-button', '<aha-button data-nodrag')}</span>` : '') +
        (image ? `<span class="picture"><img alt="" src="${escapeHtml(image)}">${SHADE_HTML}${pictureExpandHtml(escapeHtml(this.getAttribute('expand-picture-label') || ''))}</span>` : '') +
        `<span class="controls"><span class="moves" data-nodrag>` +
        `<button class="move" type="button" data-step="-1" aria-label="${escapeHtml(this._fill('move-up-label', 'Move {name} up', { name }))}"><aha-icon name="system-caret-up" size="16" decorative></aha-icon></button>` +
        `<button class="move" type="button" data-step="1" aria-label="${escapeHtml(this._fill('move-down-label', 'Move {name} down', { name }))}"><aha-icon name="system-caret-down" size="16" decorative></aha-icon></button>` +
        `</span><span class="grip" aria-hidden="true"><aha-icon name="system-drag" size="16" decorative></aha-icon></span></span>`));
      fragment.append(row);
    }
    this._list.replaceChildren(fragment);
    this._arrange();
    this._measureClamps();
  }
  _expand(id, source) {
    this.dispatchEvent(new CustomEvent('expand', { bubbles: true, composed: true, detail: { id, source } }));
  }
  _measureClamps() {
    const expandable = this.hasAttribute('expandable');
    for (const row of this._rows()) {
      const label = row.querySelector('.label');
      if (label) measureClamp(row, label, expandable);
    }
  }
  _rows() { return [...this._list.querySelectorAll('.row')]; }
  _arrange() {
    this._list.setAttribute('aria-label', this.getAttribute('group-label') || 'Order the options');
    this.shadowRoot.querySelector('.caption').textContent = this.getAttribute('group-label') || '';
    const byId = new Map(this._rows().map((row) => [row.dataset.optionId, row]));
    const order = this.value;
    order.forEach((id, index) => {
      const row = byId.get(id);
      if (!row) return;
      if (this._list.children[index] !== row) this._list.insertBefore(row, this._list.children[index] || null);
    });
    const count = order.length;
    const expandable = this.hasAttribute('expandable');
    this._rows().forEach((row, index) => {
      row.toggleAttribute('data-expandable', expandable);
      const picture = row.querySelector('.picture');
      picture?.querySelector('.expand')?.setAttribute('aria-label', this.getAttribute('expand-picture-label') || 'View larger picture');
      if (picture) {
        picture.toggleAttribute('data-nodrag', expandable);
        syncExpandPicture(picture, expandable, this.getAttribute('expand-label'));
      }
      const more = row.querySelector('.more');
      if (more) more.textContent = this.getAttribute('more-label') || 'More';
      const option = this.options.find((o) => String(o.id) === row.dataset.optionId);
      row.querySelector('.badge').textContent = String(index + 1);
      row.setAttribute('aria-label', `${index + 1}. ${option?.label || this.getAttribute('image-option-label') || 'Image option'}`);
      const [up, down] = row.querySelectorAll('.move');
      const name = String(option?.label ?? '').trim() || this.getAttribute('image-option-label') || 'Image option';
      up.setAttribute('aria-label', this._fill('move-up-label', 'Move {name} up', { name }));
      down.setAttribute('aria-label', this._fill('move-down-label', 'Move {name} down', { name }));
      up.disabled = this._inert() || index === 0;
      down.disabled = this._inert() || index === count - 1;
    });
  }
  _commit(order, movedId) {
    this._order = order;
    this._arrange();
    const index = order.indexOf(movedId);
    const label = this.options.find((o) => String(o.id) === movedId)?.label || 'option';
    this.shadowRoot.querySelector('.live').textContent = this._fill('moved-label', 'Moved {name} to position {position} of {total}', { name: label, position: index + 1, total: order.length });
    this.dispatchEvent(new CustomEvent('change', { bubbles: true, composed: true, detail: { value: [...order] } }));
  }
  _step(id, step) {
    if (this._inert()) return;
    const order = this.value;
    const from = order.indexOf(id);
    const to = from + step;
    if (from < 0 || to < 0 || to >= order.length) return;
    const tops = this._tops();
    order.splice(to, 0, order.splice(from, 1)[0]);
    this._commit(order, id);
    this._flip(tops, null);
    const moved = this._rows()[to];
    (moved.querySelector(`.move[data-step="${step}"]:not(:disabled)`) || moved.querySelector('.move:not(:disabled)'))?.focus();
  }
  _tops() { return new Map(this._rows().map((row) => [row, row.offsetTop])); }
  _flip(tops, skip) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const row of this._rows()) {
      if (row === skip || !tops.has(row)) continue;
      const delta = tops.get(row) - row.offsetTop;
      if (!delta) continue;
      row.removeAttribute('data-settling');
      row.style.transform = `translateY(${delta}px)`;
      void row.offsetHeight;
      row.setAttribute('data-settling', '');
      row.style.transform = '';
    }
  }
  _down(event) {
    const row = event.target.closest('.row');
    if (!row || this._inert() || !event.isPrimary || event.target.closest('[data-nodrag]')) return;
    this._drag = { row, startY: event.clientY, startTop: row.offsetTop };
    row.setPointerCapture?.(event.pointerId);
    row.setAttribute('data-dragging', '');
  }
  _move(event) {
    const drag = this._drag;
    if (!drag || !event.isPrimary) return;
    const { row } = drag;
    const offset = drag.startTop + (event.clientY - drag.startY) - row.offsetTop;
    row.style.transform = `translateY(${offset}px)`;
    const rows = this._rows();
    const centre = row.offsetTop + offset + row.offsetHeight / 2;
    const from = rows.indexOf(row);
    let to = from;
    while (to < rows.length - 1 && centre > rows[to + 1].offsetTop + rows[to + 1].offsetHeight / 2) to += 1;
    while (to > 0 && centre < rows[to - 1].offsetTop + rows[to - 1].offsetHeight / 2) to -= 1;
    if (to === from) return;
    const tops = this._tops();
    const order = this.value;
    order.splice(to, 0, order.splice(from, 1)[0]);
    this._commit(order, row.dataset.optionId);
    // Moving the dragged row in the DOM drops its pointer capture; take it back so the drag continues.
    if (row.hasPointerCapture && !row.hasPointerCapture(event.pointerId)) row.setPointerCapture(event.pointerId);
    row.style.transform = `translateY(${drag.startTop + (event.clientY - drag.startY) - row.offsetTop}px)`;
    this._flip(tops, row);
  }
  _up(event) {
    const drag = this._drag;
    if (!drag || !event.isPrimary) return;
    this._drag = null;
    drag.row.removeAttribute('data-dragging');
    drag.row.setAttribute('data-settling', '');
    drag.row.style.transform = '';
  }
}

export function defineAhaRankList(tag = 'aha-rank-list') {
  if (typeof customElements !== 'undefined' && !customElements.get(tag)) customElements.define(tag, AhaRankList);
}
if (typeof window !== 'undefined') defineAhaRankList();
export default { AhaRankList, defineAhaRankList, resolveOrder };
