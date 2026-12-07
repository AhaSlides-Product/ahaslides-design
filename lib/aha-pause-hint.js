/**
 * @ahaslides-product/design/aha-pause-hint — the "Click and hold to pause (2s)" line of a self-paced
 * view that moves on by itself.
 *
 *   import '@ahaslides-product/design/aha-pause-hint';   // registers <aha-pause-hint>
 *   <aha-pause-hint seconds="2" hold-anywhere
 *     click-label="Click and hold to pause ({n}s)" tap-label="Tap and hold to pause ({n}s)"
 *     paused-label="Paused. Release to continue">
 *   </aha-pause-hint>
 *   hint.start();                                         // the answer is revealed
 *   hint.addEventListener('aha-timeout', () => goNext()); // fired once, when the time runs out
 *
 * One line in the default audience body (16px / 24px, regular, deck ink, centred, unboxed, the same
 * treatment as <aha-instruction-line>) between the question image and the answer options, with an
 * equal gap above and below (`--aha-pause-hint-gap`, 16px by default). It owns the countdown:
 * `start()` runs it from `seconds`, `pause()` holds it with no time limit, `resume()` continues with
 * the time that was left, and `aha-pause`, `aha-resume` and `aha-timeout` tell the page. With
 * `hold-anywhere` it also owns the gesture: pressing and holding anywhere that is not a control, or
 * holding Space when focus is not on a control, pauses; letting go resumes.
 *
 * The wording follows the person's last pointer (a mouse reads "Click", touch and pen read "Tap");
 * before any pointer use, `(hover: hover) and (pointer: fine)` picks. All three lines sit in one grid
 * cell, so the row keeps the height of the tallest from the moment it is mounted, idle included, and
 * nothing below it moves when it shows or switches wording. The visible line is hidden from
 * assistive tech; a polite status line inside says each state once, never every second.
 *
 * Every text comes from the page, translated; the English defaults are a fallback only.
 */
import { AudienceElement, DECK_STYLE } from './audience-deck.js';

const STYLE = DECK_STYLE + `
  :host{ display:block; padding-block:var(--aha-pause-hint-gap, var(--aha-space-16, 16px)) }
  .line{ display:grid; grid-template-columns:minmax(0, 1fr); margin:0; text-align:center;
    font-size:var(--aha-size-l, 16px); line-height:24px; font-weight:var(--aha-weight-regular, 400);
    color:var(--_ink); font-variant-numeric:tabular-nums }
  .line > span{ grid-area:1 / 1; visibility:hidden; overflow-wrap:anywhere }
  .line > span.on{ visibility:visible }
  .status{ position:absolute; width:1px; height:1px; margin:-1px; padding:0; border:0; overflow:hidden;
    clip-path:inset(50%); white-space:nowrap }
`;

const LABELS = {
  click: ['click-label', 'Click and hold to pause ({n}s)'],
  tap: ['tap-label', 'Tap and hold to pause ({n}s)'],
  paused: ['paused-label', 'Paused. Release to continue'],
};
const LABEL_ATTRIBUTES = Object.values(LABELS).map(([name]) => name);

const CONTROL_ROLES = ['button', 'link', 'radio', 'checkbox', 'switch', 'option', 'tab', 'menuitem', 'slider'];
export const PAUSE_HINT_CONTROLS = ['button', 'a[href]', 'input', 'textarea', 'select', 'summary', 'label',
  ...CONTROL_ROLES.map((name) => `[role="${name}"]`),
  '[contenteditable]:not([contenteditable="false"])', 'aha-button', '[data-pause-ignore]'].join(',');

/** True when the event started on a control, or inside one, across open shadow roots. */
export function isOnControl(event) {
  const path = event.composedPath ? event.composedPath() : [event.target];
  return path.some((node) => node && node.nodeType === 1 && node.matches(PAUSE_HINT_CONTROLS));
}

let lastPointer = null;
const connected = new Set();
function notePointer(event) {
  if (!event.pointerType) return;
  const next = event.pointerType === 'mouse' ? 'click' : 'tap';
  if (next === lastPointer) return;
  lastPointer = next;
  for (const hint of connected) hint._sync();
}
function trackPointer(hint, on) {
  const before = connected.size;
  connected[on ? 'add' : 'delete'](hint);
  if (!before && connected.size) window.addEventListener('pointerdown', notePointer, { capture: true, passive: true });
  else if (before && !connected.size) window.removeEventListener('pointerdown', notePointer, { capture: true });
}

function readSeconds(value, fallback) {
  const seconds = value == null || String(value).trim() === '' ? NaN : Number(value);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : fallback;
}

export class AhaPauseHint extends AudienceElement {
  static get observedAttributes() {
    return [...AudienceElement.deckAttributes, 'mode', 'hold-anywhere', ...LABEL_ATTRIBUTES];
  }

  constructor() {
    super();
    this.shadowRoot.append(document.createRange().createContextualFragment(`<style>${STYLE}</style>
      <p class="line" part="text" aria-hidden="true">${Object.keys(LABELS).map((key) => `<span data-key="${key}" dir="auto"></span>`).join('')}</p>
      <span class="status" part="status" role="status" aria-live="polite"></span>`));
    this._spans = Object.fromEntries([...this.shadowRoot.querySelectorAll('.line > span')].map((span) => [span.dataset.key, span]));
    this._status = this.shadowRoot.querySelector('.status');
    this._state = 'idle';
    this._endsAt = null;
    this._left = 0;
    this._run = 0;
    this._said = '';
    this._heldBy = null;
    this._onPointerDown = (event) => {
      if (this._heldBy !== null || this._state !== 'running' || event.isPrimary === false || event.button > 0 || isOnControl(event)) return;
      this._hold(event.pointerId);
    };
    this._onPointerUp = (event) => {
      if (this._heldBy === event.pointerId) this._release();
    };
    this._onPointerOut = (event) => {
      if (!event.relatedTarget && this._heldBy === event.pointerId) this._release();
    };
    this._onBlur = () => this._release();
    this._onContextMenu = (event) => {
      if (this._heldBy !== null && this._heldBy !== 'key') event.preventDefault();
    };
    this._onKeyDown = (event) => {
      if (event.key !== ' ' || isOnControl(event)) return;
      if (this._heldBy === 'key') { event.preventDefault(); return; }
      if (event.repeat || this._heldBy !== null || this._state !== 'running') return;
      event.preventDefault();
      this._hold('key');
    };
    this._onKeyUp = (event) => {
      if (event.key === ' ' && this._heldBy === 'key') this._release();
    };
  }

  connectedCallback() {
    super.connectedCallback();
    trackPointer(this, true);
    if (!this.hasAttribute('state')) this.setAttribute('state', this._state);
    this._syncListeners();
    if (!this._started && this.hasAttribute('autostart')) this.start();
    else if (this._state === 'running') this._schedule();
    this._sync();
  }

  disconnectedCallback() {
    trackPointer(this, false);
    clearTimeout(this._timer);
    this._timer = undefined;
    this._listening = this._toggleListeners(false);
  }

  attributeChangedCallback(name, previous, next) {
    super.attributeChangedCallback(name, previous, next);
    if (name === 'hold-anywhere') this._syncListeners();
    else if (name !== 'ink' && name !== 'accent') this._sync();
  }

  /** "idle", "running" or "paused"; reflected to the `state` attribute for styling and tests. */
  get state() { return this._state; }
  /** True while the countdown runs or is paused. */
  get active() { return this._state !== 'idle'; }
  /** Milliseconds left: live while running, frozen while paused, 0 when idle. */
  get remaining() {
    if (this._state === 'running') return Math.max(0, this._endsAt - Date.now());
    return this._state === 'paused' ? this._left : 0;
  }
  /** When a running countdown ends, as epoch ms (store it to restore after a reload); null otherwise. */
  get endsAt() { return this._state === 'running' ? this._endsAt : null; }
  /** The wording in use, "click" or "tap": the `mode` attribute, else the last pointer, else the media query. */
  get inputMode() {
    const mode = this.getAttribute('mode');
    if (mode === 'click' || mode === 'tap') return mode;
    if (lastPointer) return lastPointer;
    const fine = typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;
    return fine ? 'click' : 'tap';
  }
  get seconds() { return readSeconds(this.getAttribute('seconds'), 2); }
  set seconds(value) { this.setAttribute('seconds', String(value)); }

  /** Starts (or restarts) the countdown: from `seconds`, `{ seconds }`, or a stored `{ endsAt }` still ahead. */
  start(options = {}) {
    const now = Date.now();
    const endsAt = Number(options.endsAt);
    this._endsAt = Number.isFinite(endsAt) && endsAt > now ? endsAt : now + readSeconds(options.seconds, this.seconds) * 1000;
    this._run += 1;
    this._started = true;
    this._setState('running');
    this._schedule();
  }

  /** Holds a running countdown with no time limit. */
  pause() {
    if (this._state !== 'running') return;
    this._left = Math.max(0, this._endsAt - Date.now());
    clearTimeout(this._timer);
    this._timer = undefined;
    this._setState('paused');
    this._emit('aha-pause');
  }

  /** Continues a paused countdown with the time it had left. */
  resume() {
    if (this._state !== 'paused') return;
    this._endsAt = Date.now() + this._left;
    this._setState('running');
    this._schedule();
    this._emit('aha-resume');
  }

  /** Back to idle without firing anything: the row stays reserved and blank. */
  reset() {
    this._heldBy = null;
    clearTimeout(this._timer);
    this._timer = undefined;
    this._run += 1;
    this._setState('idle');
  }

  _hold(by) {
    this._heldBy = by;
    this.pause();
  }

  _release() {
    if (this._heldBy === null) return;
    this._heldBy = null;
    this.resume();
  }

  _emit(type) {
    this.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail: { remaining: this.remaining, endsAt: this.endsAt } }));
  }

  _setState(state) {
    this._state = state;
    if (this.getAttribute('state') !== state) this.setAttribute('state', state);
    this._sync();
  }

  /** Wakes when the shown whole second changes, and at the end. */
  _schedule() {
    clearTimeout(this._timer);
    this._timer = undefined;
    if (!this.isConnected || this._state !== 'running') return;
    const left = this._endsAt - Date.now();
    if (left <= 0) { this._timeout(); return; }
    const shown = Math.ceil(left / 1000);
    const run = this._run;
    this._timer = setTimeout(() => {
      if (run !== this._run || this._state !== 'running') return;
      this._sync();
      this._schedule();
    }, left - (shown - 1) * 1000);
  }

  _timeout() {
    this._run += 1;
    this._setState('idle');
    this.dispatchEvent(new CustomEvent('aha-timeout', { bubbles: true, composed: true, detail: { remaining: 0, endsAt: null } }));
  }

  _syncListeners() {
    this._listening = this._toggleListeners(this.isConnected && this.hasAttribute('hold-anywhere'));
  }

  _toggleListeners(on) {
    if (!!this._listening === on) return on;
    const method = on ? 'addEventListener' : 'removeEventListener';
    window[method]('pointerdown', this._onPointerDown);
    window[method]('pointerup', this._onPointerUp);
    window[method]('pointercancel', this._onPointerUp);
    window[method]('pointerout', this._onPointerOut);
    window[method]('blur', this._onBlur);
    window[method]('contextmenu', this._onContextMenu);
    window[method]('keydown', this._onKeyDown);
    window[method]('keyup', this._onKeyUp);
    if (!on) this._heldBy = null;
    return on;
  }

  _formatCount(n) {
    const lang = this.closest('[lang]')?.getAttribute('lang') || document.documentElement.lang || 'en';
    try { return new Intl.NumberFormat(lang).format(n); } catch { return String(n); }
  }

  _text(key, n) {
    const [attribute, fallback] = LABELS[key];
    return (this.getAttribute(attribute) || fallback).replaceAll('{n}', this._formatCount(n));
  }

  _sync() {
    const mode = this.inputMode;
    const shown = this._state === 'running' ? Math.max(1, Math.ceil(this.remaining / 1000))
      : Math.max(1, Math.ceil(this._state === 'paused' ? this._left / 1000 : this.seconds));
    for (const [key, span] of Object.entries(this._spans)) {
      const text = this._text(key, shown);
      if (span.textContent !== text) span.textContent = text;
    }
    const visible = this._state === 'idle' ? null : this._state === 'paused' ? 'paused' : mode;
    for (const [key, span] of Object.entries(this._spans)) span.classList.toggle('on', key === visible);
    const said = visible ? `${this._run}:${visible}` : '';
    if (said === this._said) return;
    this._said = said;
    this._status.textContent = visible ? this._spans[visible].textContent : '';
  }
}

export function defineAhaPauseHint(tag = 'aha-pause-hint') {
  if (typeof customElements !== 'undefined' && !customElements.get(tag)) customElements.define(tag, AhaPauseHint);
}
if (typeof window !== 'undefined') defineAhaPauseHint();
export default { AhaPauseHint, defineAhaPauseHint, isOnControl, PAUSE_HINT_CONTROLS };
