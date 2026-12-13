/**
 * @ahaslides-product/design/aha-auto-advance-bar — the thin bar that drains while a self-paced result
 * shows, in the deck ink, and tells the page and screen readers when the next question comes.
 *
 *   import '@ahaslides-product/design/aha-auto-advance-bar';   // registers <aha-auto-advance-bar>
 *   <aha-auto-advance-bar duration="3000" placement="bottom"></aha-auto-advance-bar>
 *   bar.start();                                               // the answer is revealed
 *   bar.addEventListener('aha-advance', () => goNext());       // fired once, when the time runs out
 *
 * A 4px bar, full width, square ends, no track, no edge line, filled with the deck ink by default
 * (--aha-deck-ink, the host's text colour; `ink` overrides it per element). The audience iframe is
 * never told the deck background, and the ink is the one deck colour chosen to read on it, so it is
 * the fill that holds 3:1 on every deck. `fill="accent"` paints the deck accent instead (--aha-deck-accent,
 * the DS primary without a deck; `accent` overrides it), which falls under 3:1 on mid-tone coloured
 * decks and to 1:1 on a deck whose background is its own accent. Any other `fill` value is the ink.
 * The fill is a CSS attribute selector on the persistent node, so switching it mid-run recolours the
 * bar without restarting the drain.
 *
 * The drain is one linear transform animation (scaleX) on one persistent node, never a per-frame
 * redraw; `pause()` freezes it at the fraction left and `resume()` continues from there. It keeps
 * draining under prefers-reduced-motion: the bar carries timing, and the animation is linear with no
 * easing to remove. `aha-advance` fires once from a timer keyed on `endsAt`, not from the animation,
 * so a page in a background tab still moves on.
 *
 * The host's result banner sits outside the slide iframe, so the bar cannot draw inside it:
 * `placement="bottom"` pins the bar to the bottom edge of the iframe's viewport, `offset` lifts it by
 * that many CSS pixels, so its bottom edge meets the banner's top edge.
 *
 * The drawn bar is hidden from assistive tech; a visually hidden polite status line inside says
 * "Next question in 3 seconds" once at start() and at resume(), and "Paused" at pause(), never per
 * second, and empties at reset, at the end and on disconnect. Each line is written a moment after the
 * call, into a cleared region, so it is read even on a freshly inserted bar or a repeat of the same
 * words. The texts ship in 40 languages (AUTO_ADVANCE_BAR_STRINGS, picked by `locale` or the nearest
 * `lang`, across shadow roots; the time phrase comes from Intl.RelativeTimeFormat, so its plural is
 * right); `advance-label` and `paused-label` override them.
 */
import { AudienceElement, DECK_STYLE } from './audience-deck.js';

const STYLE = DECK_STYLE + `
  :host{ display:block; width:100%; height:var(--aha-space-4, 4px); overflow:hidden; pointer-events:none }
  :host([placement="bottom"]){ position:fixed; z-index:1; left:0; right:0; width:auto;
    bottom:var(--aha-auto-advance-bar-offset, 0px) }
  .fill{ width:100%; height:100%; background:var(--_ink); transform-origin:left center; will-change:transform }
  :host([fill="accent"]) .fill{ background:var(--_accent) }
  :host(:dir(rtl)) .fill{ transform-origin:right center }
  :host([state="idle"]) .fill{ visibility:hidden }
  .status{ position:absolute; width:1px; height:1px; margin:-1px; padding:0; border:0; overflow:hidden;
    clip-path:inset(50%); white-space:nowrap }
`;

export const AUTO_ADVANCE_BAR_STRINGS = {
  en: { aaNext: "Next question {time}", aaPaused: "Paused" },
  ar: { aaNext: "السؤال التالي {time}", aaPaused: "متوقف مؤقتًا" },
  az: { aaNext: "Növbəti sual {time}", aaPaused: "Fasilə verildi" },
  bg: { aaNext: "Следващ въпрос {time}", aaPaused: "На пауза" },
  br: { aaNext: "Próxima pergunta {time}", aaPaused: "Pausado" },
  bs: { aaNext: "Sljedeće pitanje {time}", aaPaused: "Pauzirano" },
  cs: { aaNext: "Další otázka {time}", aaPaused: "Pozastaveno" },
  da: { aaNext: "Næste spørgsmål {time}", aaPaused: "Sat på pause" },
  de: { aaNext: "Nächste Frage {time}", aaPaused: "Pausiert" },
  el: { aaNext: "Επόμενη ερώτηση {time}", aaPaused: "Σε παύση" },
  es: { aaNext: "Siguiente pregunta {time}", aaPaused: "En pausa" },
  et: { aaNext: "Järgmine küsimus {time}", aaPaused: "Peatatud" },
  fi: { aaNext: "Seuraava kysymys {time}", aaPaused: "Keskeytetty" },
  fr: { aaNext: "Question suivante {time}", aaPaused: "En pause" },
  hr: { aaNext: "Sljedeće pitanje {time}", aaPaused: "Pauzirano" },
  hu: { aaNext: "Következő kérdés {time}", aaPaused: "Szüneteltetve" },
  id: { aaNext: "Pertanyaan berikutnya {time}", aaPaused: "Dijeda" },
  is: { aaNext: "Næsta spurning {time}", aaPaused: "Í hléi" },
  it: { aaNext: "Prossima domanda {time}", aaPaused: "In pausa" },
  ja: { aaNext: "{time}に次の質問", aaPaused: "一時停止中" },
  kr: { aaNext: "{time} 다음 질문", aaPaused: "일시정지됨" },
  lt: { aaNext: "Kitas klausimas {time}", aaPaused: "Pristabdyta" },
  lv: { aaNext: "Nākamais jautājums {time}", aaPaused: "Pauzēts" },
  mk: { aaNext: "Следно прашање {time}", aaPaused: "Паузирано" },
  nl: { aaNext: "Volgende vraag {time}", aaPaused: "Gepauzeerd" },
  no: { aaNext: "Neste spørsmål {time}", aaPaused: "Satt på pause" },
  pl: { aaNext: "Następne pytanie {time}", aaPaused: "Wstrzymano" },
  pt: { aaNext: "Próxima pergunta {time}", aaPaused: "Em pausa" },
  ro: { aaNext: "Următoarea întrebare {time}", aaPaused: "În pauză" },
  ru: { aaNext: "Следующий вопрос {time}", aaPaused: "Пауза" },
  se: { aaNext: "Nästa fråga {time}", aaPaused: "Pausad" },
  si: { aaNext: "Naslednje vprašanje {time}", aaPaused: "Začasno ustavljeno" },
  sk: { aaNext: "Ďalšia otázka {time}", aaPaused: "Pozastavené" },
  sq: { aaNext: "Pyetja tjetër {time}", aaPaused: "Në pauzë" },
  'sr-cyrl': { aaNext: "Следеће питање {time}", aaPaused: "Паузирано" },
  'sr-latn': { aaNext: "Sledeće pitanje {time}", aaPaused: "Pauzirano" },
  tr: { aaNext: "Sonraki soru {time}", aaPaused: "Duraklatıldı" },
  uk: { aaNext: "Наступне питання {time}", aaPaused: "Пауза" },
  vi: { aaNext: "Câu hỏi tiếp theo {time}", aaPaused: "Đã tạm dừng" },
  zh: { aaNext: "{time}进入下一题", aaPaused: "已暂停" },
};
const LOCALE_ALIASES = { ko: 'kr', sv: 'se', sl: 'si', 'pt-br': 'br', nb: 'no', nn: 'no', sr: 'sr-latn' };
const LOCALE_TAGS = { kr: 'ko', se: 'sv', si: 'sl', br: 'pt-BR', no: 'nb', 'sr-cyrl': 'sr-Cyrl', 'sr-latn': 'sr-Latn' };

function matchLocale(locale) {
  const tag = String(locale || '').toLowerCase().replace(/_/g, '-');
  const parts = tag.split('-');
  for (const candidate of [tag, parts.slice(0, 2).join('-'), parts[0]]) {
    const code = AUTO_ADVANCE_BAR_STRINGS[candidate] ? candidate : LOCALE_ALIASES[candidate];
    if (code && AUTO_ADVANCE_BAR_STRINGS[code]) return code;
  }
  return 'en';
}

const FORMATS = new Map();
function formats(code) {
  if (!FORMATS.has(code)) {
    const tag = LOCALE_TAGS[code] || code;
    let number, time;
    try { number = new Intl.NumberFormat(tag); } catch { number = { format: String }; }
    try { time = new Intl.RelativeTimeFormat(tag, { numeric: 'always' }); } catch { time = null; }
    FORMATS.set(code, { number, time });
  }
  return FORMATS.get(code);
}

/** The status text for `seconds` left in `locale`; `template` replaces the built-in one, with {time} and {n}. */
export function autoAdvanceBarText(kind, seconds, locale, template) {
  const code = matchLocale(locale);
  const strings = AUTO_ADVANCE_BAR_STRINGS[code];
  if (kind === 'paused') return template || strings.aaPaused;
  const { number, time } = formats(code);
  const n = number.format(seconds);
  const phrase = time ? time.format(seconds, 'second') : `${n} s`;
  return (template || strings.aaNext).replaceAll('{time}', phrase).replaceAll('{n}', n);
}

const MAX_TIMEOUT = 2 ** 31 - 1;
// Screen readers skip a live region written in the same task it is inserted, and ignore a rewrite to the same text.
const ANNOUNCE_DELAY = 100;

function nearestLang(node) {
  for (let el = node; el; el = el.getRootNode().host) {
    const hit = el.closest('[lang]');
    if (hit) return hit.getAttribute('lang');
  }
  return '';
}

function toNumber(value) {
  return value == null || String(value).trim() === '' ? NaN : Number(value);
}

function readDuration(value, fallback) {
  const ms = toNumber(value);
  return Number.isFinite(ms) && ms > 0 ? ms : fallback;
}

export class AhaAutoAdvanceBar extends AudienceElement {
  static get observedAttributes() {
    return [...AudienceElement.deckAttributes, 'offset'];
  }

  constructor() {
    super();
    this.shadowRoot.append(document.createRange().createContextualFragment(
      `<style>${STYLE}</style><div class="fill" part="fill" aria-hidden="true"></div>`
      + '<span class="status" part="status" role="status" aria-live="polite" dir="auto"></span>'));
    this._fill = this.shadowRoot.querySelector('.fill');
    this._status = this.shadowRoot.querySelector('.status');
    this._state = 'idle';
    this._total = 0;
    this._endsAt = null;
    this._left = 0;
    this._started = false;
    this._onVisibility = () => { if (document.visibilityState === 'visible') this._schedule(); };
  }

  connectedCallback() {
    super.connectedCallback();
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
    this._say('');
  }

  attributeChangedCallback(name, previous, next) {
    super.attributeChangedCallback(name, previous, next);
    if (name === 'offset') this._syncOffset();
  }

  /** "accent" when the `fill` attribute asks for the deck accent, else "ink" (the default). */
  get fill() { return this.getAttribute('fill') === 'accent' ? 'accent' : 'ink'; }
  set fill(value) { this.setAttribute('fill', value === 'accent' ? 'accent' : 'ink'); }

  /** The `locale` attribute, else the nearest `lang` (across shadow roots), else the document's; picks the built-in strings. */
  get locale() {
    return this.getAttribute('locale') || nearestLang(this) || document.documentElement.lang || 'en';
  }
  set locale(value) {
    if (value == null || value === '') this.removeAttribute('locale');
    else this.setAttribute('locale', String(value));
  }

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
    this._started = true;
    this._setState('running');
    this._drain();
    this._announceTime();
    this._schedule();
  }

  /** Freezes a running bar at the fraction left, with no time limit, until resume(); a bar whose time is already up advances instead. */
  pause() {
    if (this._state !== 'running') return;
    this._left = Math.max(0, this._endsAt - Date.now());
    // A late timer must not let a pause hold a bar whose time is already up.
    if (this._left === 0) { this._schedule(); return; }
    clearTimeout(this._timer);
    this._timer = undefined;
    this._setState('paused');
    this._freeze();
    this._say(autoAdvanceBarText('paused', 0, this.locale, this.getAttribute('paused-label')));
  }

  /** Continues a paused bar with the time it had left, or up to a given `{ endsAt }` still ahead. */
  resume(options = {}) {
    if (this._state !== 'paused') return;
    const now = Date.now();
    const endsAt = Number(options.endsAt);
    this._endsAt = Number.isFinite(endsAt) && endsAt > now ? endsAt : now + this._left;
    this._total = Math.max(this._total, this._endsAt - now);
    this._setState('running');
    this._drain();
    this._announceTime();
    this._schedule();
  }

  /** Back to idle without firing anything: the bar hides and keeps its height. */
  reset() {
    clearTimeout(this._timer);
    this._timer = undefined;
    this._total = 0;
    this._setState('idle');
    this._freeze();
    this._say('');
  }

  _syncOffset() {
    const px = toNumber(this.getAttribute('offset'));
    if (Number.isFinite(px)) this.style.setProperty('--aha-auto-advance-bar-offset', `${px}px`);
    else this.style.removeProperty('--aha-auto-advance-bar-offset');
  }

  _announceTime() {
    const seconds = Math.max(1, Math.ceil(this.remaining / 1000));
    this._say(autoAdvanceBarText('next', seconds, this.locale, this.getAttribute('advance-label')));
  }

  _say(text) {
    clearTimeout(this._sayTimer);
    this._sayTimer = undefined;
    if (this._status.textContent) this._status.textContent = '';
    if (text) this._sayTimer = setTimeout(() => { this._status.textContent = text; }, ANNOUNCE_DELAY);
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
    // Past the setTimeout ceiling the delay wraps to ~0, which would re-arm in a tight loop.
    this._timer = setTimeout(() => this._schedule(), Math.min(left, MAX_TIMEOUT));
  }

  _advance() {
    this._left = 0;
    this._cancelAnimation();
    this._fill.style.transform = 'scaleX(0)';
    this._setState('idle');
    this._say('');
    this.dispatchEvent(new CustomEvent('aha-advance', { bubbles: true, composed: true, detail: { remaining: 0, endsAt: null } }));
  }
}

export function defineAhaAutoAdvanceBar(tag = 'aha-auto-advance-bar') {
  if (typeof customElements !== 'undefined' && !customElements.get(tag)) customElements.define(tag, AhaAutoAdvanceBar);
}
if (typeof window !== 'undefined') defineAhaAutoAdvanceBar();
export default { AhaAutoAdvanceBar, defineAhaAutoAdvanceBar, autoAdvanceBarText, AUTO_ADVANCE_BAR_STRINGS };
