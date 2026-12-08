/**
 * @ahaslides-product/design/aha-auto-advance-bar — the thin bar that drains while a self-paced result
 * shows, coloured by the result, and tells the page when to move on to the next question.
 *
 *   import '@ahaslides-product/design/aha-auto-advance-bar';   // registers <aha-auto-advance-bar>
 *   <aha-auto-advance-bar result="correct" duration="3000" placement="bottom"></aha-auto-advance-bar>
 *   bar.start();                                               // the answer is revealed
 *   bar.addEventListener('aha-advance', () => goNext());       // fired once, when the time runs out
 *
 * A 4px bar, full width, square ends, no track. `result` picks the fill: correct is
 * --aha-answer-correct, wrong is --aha-answer-wrong, timeup (the default) is the deck's secondary ink.
 * A 1px deck-ink edge runs along its top, so the bar holds the deck ink's contrast against any deck
 * background, a mid-tone coloured deck included, where the result colours alone fall under 3:1.
 *
 * The drain is one linear transform animation (scaleX) on one persistent node, never a per-frame
 * redraw; `pause()` freezes it at the fraction left and `resume()` continues from there. It keeps
 * draining under prefers-reduced-motion: the bar carries timing, and the animation is linear with no
 * easing to remove. `aha-advance` fires once from a timer keyed on `endsAt`, not from the animation,
 * so a page in a background tab still moves on.
 *
 * The host's result banner sits outside the slide iframe, so the bar cannot draw inside it:
 * `placement="bottom"` pins the bar to the bottom edge of the iframe's viewport, `offset` lifts it by
 * that many CSS pixels, so its bottom edge meets the banner's top edge. Hidden from assistive tech:
 * the host banner says the result, and <aha-pause-hint> says the timing.
 */
import { AudienceElement, DECK_STYLE } from './audience-deck.js';

const STYLE = DECK_STYLE + `
  :host{ display:block; width:100%; height:var(--aha-space-4, 4px); overflow:hidden; pointer-events:none;
    --_fill:var(--_ink-secondary) }
  :host([placement="bottom"]){ position:fixed; z-index:1; left:0; right:0; width:auto;
    bottom:var(--aha-auto-advance-bar-offset, 0px) }
  :host([result="correct"]){ --_fill:var(--aha-answer-correct) }
  :host([result="wrong"]){ --_fill:var(--aha-answer-wrong) }
  .fill{ width:100%; height:100%; background:var(--_fill); box-shadow:inset 0 1px 0 var(--_ink);
    transform-origin:left center; will-change:transform }
  :host(:dir(rtl)) .fill{ transform-origin:right center }
  :host([state="idle"]) .fill{ visibility:hidden }
`;

const RESULTS = ['correct', 'wrong', 'timeup'];

function readDuration(value, fallback) {
  const ms = value == null || String(value).trim() === '' ? NaN : Number(value);
  return Number.isFinite(ms) && ms > 0 ? ms : fallback;
}

export class AhaAutoAdvanceBar extends AudienceElement {
  static get observedAttributes() {
    return [...AudienceElement.deckAttributes, 'offset'];
  }

  constructor() {
    super();
    this.shadowRoot.append(document.createRange().createContextualFragment(
      `<style>${STYLE}</style><div class="fill" part="fill"></div>`));
    this._fill = this.shadowRoot.querySelector('.fill');
    this._state = 'idle';
    this._total = 0;
    this._endsAt = null;
    this._left = 0;
    this._run = 0;
    this._onVisibility = () => { if (document.visibilityState === 'visible') this._schedule(); };
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('aria-hidden')) this.setAttribute('aria-hidden', 'true');
    if (!this.hasAttribute('state')) this.setAttribute('state', this._state);
    this._syncOffset();
    document.addEventListener('visibilitychange', this._onVisibility);
    if (!this._started && this.hasAttribute('autostart')) this.start();
    else if (this._state === 'running') { this._drain(); this._schedule(); }
  }

  disconnectedCallback() {
    document.removeEventListener('visibilitychange', this._onVisibility);
    clearTimeout(this._timer);
    this._timer = undefined;
  }

  attributeChangedCallback(name, previous, next) {
    super.attributeChangedCallback(name, previous, next);
    if (name === 'offset') this._syncOffset();
  }

  /** "correct", "wrong" or "timeup" (any other value reads as timeup). */
  get result() {
    const value = this.getAttribute('result');
    return RESULTS.includes(value) ? value : 'timeup';
  }
  set result(value) { this.setAttribute('result', String(value)); }

  /** The default drain time in milliseconds, read at start(): the `duration` attribute, else 3000. */
  get duration() { return readDuration(this.getAttribute('duration'), 3000); }
  set duration(value) { this.setAttribute('duration', String(value)); }

  /** "idle", "running" or "paused"; reflected to the `state` attribute for styling and tests. */
  get state() { return this._state; }
  /** Milliseconds left: live while running, frozen while paused, 0 when idle. */
  get remaining() {
    if (this._state === 'running') return Math.max(0, this._endsAt - Date.now());
    return this._state === 'paused' ? this._left : 0;
  }
  /** When a running bar ends, as epoch ms; null otherwise. */
  get endsAt() { return this._state === 'running' ? this._endsAt : null; }
  /** The share of the bar still filled, 1 at the start to 0 at the end; 0 when idle. */
  get fraction() { return this._total > 0 ? Math.min(1, this.remaining / this._total) : 0; }

  /**
   * Starts (or restarts) the drain: over `duration`, `{ duration }`, or up to a given `{ endsAt }`
   * (epoch ms) still ahead. With `endsAt`, `duration` is the full length, so a bar started late
   * begins part-way down, the way a reload or a shared clock needs.
   */
  start(options = {}) {
    const now = Date.now();
    const total = readDuration(options.duration, this.duration);
    const endsAt = Number(options.endsAt);
    this._endsAt = Number.isFinite(endsAt) && endsAt > now ? endsAt : now + total;
    this._total = Math.max(total, this._endsAt - now);
    this._run += 1;
    this._started = true;
    this._setState('running');
    this._drain();
    this._schedule();
  }

  /** Freezes a running bar at the fraction left, with no time limit, until resume(). */
  pause() {
    if (this._state !== 'running') return;
    this._left = Math.max(0, this._endsAt - Date.now());
    clearTimeout(this._timer);
    this._timer = undefined;
    this._setState('paused');
    this._freeze();
  }

  /** Continues a paused bar with the time it had left, or up to a given `{ endsAt }` still ahead. */
  resume(options = {}) {
    if (this._state !== 'paused') return;
    const now = Date.now();
    const endsAt = Number(options.endsAt);
    this._endsAt = Number.isFinite(endsAt) && endsAt > now ? endsAt : now + this._left;
    this._setState('running');
    this._drain();
    this._schedule();
  }

  /** Back to idle without firing anything: the bar hides and keeps its height. */
  reset() {
    clearTimeout(this._timer);
    this._timer = undefined;
    this._run += 1;
    this._total = 0;
    this._setState('idle');
    this._freeze();
  }

  _syncOffset() {
    const raw = this.getAttribute('offset');
    const px = raw == null || raw.trim() === '' ? NaN : Number(raw);
    if (Number.isFinite(px)) this.style.setProperty('--aha-auto-advance-bar-offset', `${px}px`);
    else this.style.removeProperty('--aha-auto-advance-bar-offset');
  }

  _setState(state) {
    this._state = state;
    if (this.getAttribute('state') !== state) this.setAttribute('state', state);
  }

  _cancelAnimation() {
    if (this._animation) this._animation.cancel();
    this._animation = null;
  }

  _freeze() {
    this._cancelAnimation();
    this._fill.style.transform = `scaleX(${this.fraction})`;
  }

  _drain() {
    this._cancelAnimation();
    const left = this.remaining;
    const from = `scaleX(${this.fraction})`;
    this._fill.style.transform = 'scaleX(0)';
    if (left > 0 && typeof this._fill.animate === 'function') {
      this._animation = this._fill.animate([{ transform: from }, { transform: 'scaleX(0)' }], { duration: left, easing: 'linear' });
    }
  }

  _schedule() {
    clearTimeout(this._timer);
    this._timer = undefined;
    if (!this.isConnected || this._state !== 'running') return;
    const left = this._endsAt - Date.now();
    if (left <= 0) { this._advance(); return; }
    const run = this._run;
    this._timer = setTimeout(() => {
      if (run === this._run) this._schedule();
    }, left);
  }

  _advance() {
    const result = this.result;
    this._run += 1;
    this._left = 0;
    this._cancelAnimation();
    this._fill.style.transform = 'scaleX(0)';
    this._setState('idle');
    this.dispatchEvent(new CustomEvent('aha-advance', { bubbles: true, composed: true, detail: { remaining: 0, endsAt: null, result } }));
  }
}

export function defineAhaAutoAdvanceBar(tag = 'aha-auto-advance-bar') {
  if (typeof customElements !== 'undefined' && !customElements.get(tag)) customElements.define(tag, AhaAutoAdvanceBar);
}
if (typeof window !== 'undefined') defineAhaAutoAdvanceBar();
export default { AhaAutoAdvanceBar, defineAhaAutoAdvanceBar };
