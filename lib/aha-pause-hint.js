/**
 * @ahaslides-product/design/aha-pause-hint — the "Click and hold to pause (2s)" line of a self-paced
 * view that moves on by itself.
 *
 *   import '@ahaslides-product/design/aha-pause-hint';   // registers <aha-pause-hint>
 *   <aha-pause-hint seconds="2" hold-anywhere locale="vi"></aha-pause-hint>
 *   hint.start();                                         // the answer is revealed
 *   hint.addEventListener('aha-timeout', () => goNext()); // fired once, when the time runs out
 *
 * One line in the default audience body (16px / 24px, regular, deck ink, centred, unboxed, the same
 * treatment as <aha-instruction-line>) between the question image and the answer options, with an
 * equal gap above and below (`--aha-pause-hint-gap`, 16px by default). It owns the countdown:
 * `start()` runs it from `seconds`, `pause()` holds it with no time limit, `resume()` continues with
 * the time that was left, and `aha-pause`, `aha-resume` and `aha-timeout` tell the page. With
 * `hold-anywhere` it also owns the gesture: pressing and holding anywhere that is not a control, or
 * holding Space when focus is not on a control, pauses; letting go resumes with the time left, and so
 * do a pointer cancel (a touch that turns into a scroll), the window losing focus, the mouse leaving
 * the page and the page being hidden. Pointer listeners are passive, so a touch can always scroll.
 * A hold never undoes the page's own `pause()`.
 *
 * The wording follows the person's last pointer (a mouse reads "Click", touch and pen read "Tap");
 * before any pointer use, `(hover: hover) and (pointer: fine)` picks. All three lines sit in one grid
 * cell, so the row keeps the height of the tallest from the moment it is mounted, idle included, and
 * nothing below it moves when it shows or switches wording. The visible line is hidden from
 * assistive tech; a polite status line inside says each state once, never every second.
 *
 * The three texts ship in 40 languages (PAUSE_HINT_STRINGS, picked by `locale` or the nearest `lang`);
 * a label attribute overrides one.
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

export const PAUSE_HINT_STRINGS = {
  en: { paHoldClick: "Click and hold to pause ({n}s)", paHoldTap: "Tap and hold to pause ({n}s)", paHeld: "Paused. Release to continue" },
  ar: { paHoldClick: "انقر مع الاستمرار للإيقاف المؤقت ({n} ث)", paHoldTap: "المس مع الاستمرار للإيقاف المؤقت ({n} ث)", paHeld: "متوقف مؤقتًا. حرّر للمتابعة" },
  az: { paHoldClick: "Fasilə üçün klikləyib saxlayın ({n} san)", paHoldTap: "Fasilə üçün toxunub saxlayın ({n} san)", paHeld: "Fasilə verildi. Davam etmək üçün buraxın" },
  bg: { paHoldClick: "Щракнете и задръжте за пауза ({n} с)", paHoldTap: "Докоснете и задръжте за пауза ({n} с)", paHeld: "На пауза. Отпуснете, за да продължите" },
  br: { paHoldClick: "Clique e segure para pausar ({n} s)", paHoldTap: "Toque e segure para pausar ({n} s)", paHeld: "Pausado. Solte para continuar" },
  bs: { paHoldClick: "Kliknite i držite za pauzu ({n} s)", paHoldTap: "Dodirnite i držite za pauzu ({n} s)", paHeld: "Pauzirano. Otpustite za nastavak" },
  cs: { paHoldClick: "Kliknutím a podržením pozastavíte ({n} s)", paHoldTap: "Klepnutím a podržením pozastavíte ({n} s)", paHeld: "Pozastaveno. Uvolněním budete pokračovat" },
  da: { paHoldClick: "Klik og hold for at sætte på pause ({n} s)", paHoldTap: "Tryk og hold for at sætte på pause ({n} s)", paHeld: "Sat på pause. Slip for at fortsætte" },
  de: { paHoldClick: "Zum Pausieren klicken und halten ({n} s)", paHoldTap: "Zum Pausieren tippen und halten ({n} s)", paHeld: "Pausiert. Zum Fortsetzen loslassen" },
  el: { paHoldClick: "Κάντε κλικ και κρατήστε για παύση ({n} δ)", paHoldTap: "Πατήστε και κρατήστε για παύση ({n} δ)", paHeld: "Σε παύση. Αφήστε για συνέχεια" },
  es: { paHoldClick: "Haz clic y mantén para pausar ({n} s)", paHoldTap: "Toca y mantén para pausar ({n} s)", paHeld: "En pausa. Suelta para continuar" },
  et: { paHoldClick: "Peatamiseks klõpsa ja hoia all ({n} s)", paHoldTap: "Peatamiseks puuduta ja hoia all ({n} s)", paHeld: "Peatatud. Jätkamiseks lase lahti" },
  fi: { paHoldClick: "Keskeytä napsauttamalla ja pitämällä pohjassa ({n} s)", paHoldTap: "Keskeytä napauttamalla ja pitämällä pohjassa ({n} s)", paHeld: "Keskeytetty. Jatka vapauttamalla" },
  fr: { paHoldClick: "Cliquez et maintenez pour mettre en pause ({n} s)", paHoldTap: "Touchez et maintenez pour mettre en pause ({n} s)", paHeld: "En pause. Relâchez pour continuer" },
  hr: { paHoldClick: "Kliknite i držite za pauzu ({n} s)", paHoldTap: "Dodirnite i držite za pauzu ({n} s)", paHeld: "Pauzirano. Otpustite za nastavak" },
  hu: { paHoldClick: "Kattints és tartsd lenyomva a szüneteltetéshez ({n} mp)", paHoldTap: "Koppints és tartsd lenyomva a szüneteltetéshez ({n} mp)", paHeld: "Szüneteltetve. Engedd el a folytatáshoz" },
  id: { paHoldClick: "Klik dan tahan untuk menjeda ({n} dtk)", paHoldTap: "Ketuk dan tahan untuk menjeda ({n} dtk)", paHeld: "Dijeda. Lepaskan untuk melanjutkan" },
  is: { paHoldClick: "Smelltu og haltu inni til að gera hlé ({n} sek.)", paHoldTap: "Ýttu og haltu inni til að gera hlé ({n} sek.)", paHeld: "Í hléi. Slepptu til að halda áfram" },
  it: { paHoldClick: "Clicca e tieni premuto per mettere in pausa ({n} s)", paHoldTap: "Tocca e tieni premuto per mettere in pausa ({n} s)", paHeld: "In pausa. Rilascia per continuare" },
  ja: { paHoldClick: "クリックを押し続けて一時停止（{n}秒）", paHoldTap: "長押しで一時停止（{n}秒）", paHeld: "一時停止中。離すと再開" },
  kr: { paHoldClick: "클릭하고 누르고 있으면 일시정지 ({n}초)", paHoldTap: "탭하고 누르고 있으면 일시정지 ({n}초)", paHeld: "일시정지됨. 손을 떼면 계속" },
  lt: { paHoldClick: "Spustelėkite ir palaikykite, kad pristabdytumėte ({n} s)", paHoldTap: "Bakstelėkite ir palaikykite, kad pristabdytumėte ({n} s)", paHeld: "Pristabdyta. Atleiskite, kad tęstumėte" },
  lv: { paHoldClick: "Noklikšķiniet un turiet, lai pauzētu ({n} s)", paHoldTap: "Pieskarieties un turiet, lai pauzētu ({n} s)", paHeld: "Pauzēts. Atlaidiet, lai turpinātu" },
  mk: { paHoldClick: "Кликнете и држете за пауза ({n} с)", paHoldTap: "Допрете и држете за пауза ({n} с)", paHeld: "Паузирано. Пуштете за да продолжите" },
  nl: { paHoldClick: "Klik en houd vast om te pauzeren ({n} s)", paHoldTap: "Tik en houd vast om te pauzeren ({n} s)", paHeld: "Gepauzeerd. Laat los om door te gaan" },
  no: { paHoldClick: "Klikk og hold for å pause ({n} s)", paHoldTap: "Trykk og hold for å pause ({n} s)", paHeld: "Satt på pause. Slipp for å fortsette" },
  pl: { paHoldClick: "Kliknij i przytrzymaj, aby wstrzymać ({n} s)", paHoldTap: "Dotknij i przytrzymaj, aby wstrzymać ({n} s)", paHeld: "Wstrzymano. Puść, aby kontynuować" },
  pt: { paHoldClick: "Clique e mantenha para pausar ({n} s)", paHoldTap: "Toque e mantenha para pausar ({n} s)", paHeld: "Em pausa. Solte para continuar" },
  ro: { paHoldClick: "Faceți clic și țineți apăsat pentru pauză ({n} s)", paHoldTap: "Atingeți și țineți apăsat pentru pauză ({n} s)", paHeld: "În pauză. Eliberați pentru a continua" },
  ru: { paHoldClick: "Нажмите и удерживайте для паузы ({n} с)", paHoldTap: "Коснитесь и удерживайте для паузы ({n} с)", paHeld: "Пауза. Отпустите, чтобы продолжить" },
  se: { paHoldClick: "Klicka och håll ned för att pausa ({n} s)", paHoldTap: "Tryck och håll ned för att pausa ({n} s)", paHeld: "Pausad. Släpp för att fortsätta" },
  si: { paHoldClick: "Kliknite in držite za premor ({n} s)", paHoldTap: "Dotaknite se in držite za premor ({n} s)", paHeld: "Začasno ustavljeno. Spustite za nadaljevanje" },
  sk: { paHoldClick: "Kliknutím a podržaním pozastavíte ({n} s)", paHoldTap: "Klepnutím a podržaním pozastavíte ({n} s)", paHeld: "Pozastavené. Pustením budete pokračovať" },
  sq: { paHoldClick: "Kliko dhe mbaj për pauzë ({n} s)", paHoldTap: "Prek dhe mbaj për pauzë ({n} s)", paHeld: "Në pauzë. Lësho për të vazhduar" },
  'sr-cyrl': { paHoldClick: "Кликните и држите за паузу ({n} с)", paHoldTap: "Додирните и држите за паузу ({n} с)", paHeld: "Паузирано. Отпустите за наставак" },
  'sr-latn': { paHoldClick: "Kliknite i držite za pauzu ({n} s)", paHoldTap: "Dodirnite i držite za pauzu ({n} s)", paHeld: "Pauzirano. Otpustite za nastavak" },
  tr: { paHoldClick: "Duraklatmak için tıklayıp basılı tutun ({n} sn)", paHoldTap: "Duraklatmak için dokunup basılı tutun ({n} sn)", paHeld: "Duraklatıldı. Devam etmek için bırakın" },
  uk: { paHoldClick: "Натисніть і утримуйте для паузи ({n} с)", paHoldTap: "Торкніться й утримуйте для паузи ({n} с)", paHeld: "Пауза. Відпустіть, щоб продовжити" },
  vi: { paHoldClick: "Nhấp và giữ để tạm dừng ({n} giây)", paHoldTap: "Chạm và giữ để tạm dừng ({n} giây)", paHeld: "Đã tạm dừng. Thả ra để tiếp tục" },
  zh: { paHoldClick: "点击并按住暂停（{n}秒）", paHoldTap: "轻触并按住暂停（{n}秒）", paHeld: "已暂停。松开以继续" },
};
const LOCALE_ALIASES = { ko: 'kr', sv: 'se', sl: 'si', 'pt-br': 'br', nb: 'no', nn: 'no', sr: 'sr-latn' };
const LOCALE_TAGS = { kr: 'ko', se: 'sv', si: 'sl', br: 'pt-BR', no: 'nb', 'sr-cyrl': 'sr-Cyrl', 'sr-latn': 'sr-Latn' };

function matchLocale(locale) {
  const tag = String(locale || '').toLowerCase().replace(/_/g, '-');
  const parts = tag.split('-');
  for (const candidate of [tag, parts.slice(0, 2).join('-'), parts[0]]) {
    const code = PAUSE_HINT_STRINGS[candidate] ? candidate : LOCALE_ALIASES[candidate];
    if (code && PAUSE_HINT_STRINGS[code]) return code;
  }
  return 'en';
}

/** The PAUSE_HINT_STRINGS entry for a BCP 47 tag or an AhaSlides locale code; English when none matches. */
export function pauseHintStrings(locale) {
  return PAUSE_HINT_STRINGS[matchLocale(locale)];
}

const NUMBER_FORMATS = new Map();
function formatCount(n, code) {
  if (!NUMBER_FORMATS.has(code)) {
    let format;
    try { format = new Intl.NumberFormat(LOCALE_TAGS[code] || code); } catch { format = { format: String }; }
    NUMBER_FORMATS.set(code, format);
  }
  return NUMBER_FORMATS.get(code).format(n);
}

const LABELS = {
  click: ['click-label', 'paHoldClick'],
  tap: ['tap-label', 'paHoldTap'],
  paused: ['paused-label', 'paHeld'],
};
const LABEL_ATTRIBUTES = Object.values(LABELS).map(([name]) => name);

const CONTROL_ROLES = ['button', 'link', 'radio', 'checkbox', 'switch', 'option', 'tab', 'menuitem', 'slider'];
export const PAUSE_HINT_CONTROLS = ['button', 'a[href]', 'input', 'textarea', 'select', 'summary', 'label',
  ...CONTROL_ROLES.map((name) => `[role="${name}"]`),
  '[contenteditable]:not([contenteditable="false"])', 'aha-button', '[data-pause-ignore]'].join(',');

const SPACE_CONTROLS = `${PAUSE_HINT_CONTROLS},[tabindex]:not([tabindex="-1"])`;

/** True when the event started on a control, or inside one, across open shadow roots. */
export function isOnControl(event, selector = PAUSE_HINT_CONTROLS) {
  const path = event.composedPath ? event.composedPath() : [event.target];
  return path.some((node) => node && node.nodeType === 1 && node.matches(selector));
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
    return [...AudienceElement.deckAttributes, 'mode', 'locale', 'hold-anywhere', ...LABEL_ATTRIBUTES];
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
    this._pausedByPage = false;
    this._spaceEnded = false;
    this._onPointerDown = (event) => {
      if (this._heldBy !== null || this._state !== 'running' || event.isPrimary === false || event.button > 0 || isOnControl(event)) return;
      this._hold(event.pointerId);
      if (event.pointerType === 'touch') this._guardMenu(true);
    };
    this._onContextMenu = (event) => event.preventDefault();
    this._onPointerUp = (event) => {
      if (this._heldBy === event.pointerId) this._release();
    };
    this._onRelease = () => this._interrupt();
    this._onVisibility = () => { if (document.visibilityState === 'hidden') this._interrupt(); };
    this._onKeyDown = (event) => {
      if (event.key !== ' ') return;
      if (this._heldBy === 'key' || (this._spaceEnded && event.repeat)) { event.preventDefault(); return; }
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.isComposing) return;
      if (event.repeat || this._heldBy !== null || this._state !== 'running' || isOnControl(event, SPACE_CONTROLS)) return;
      event.preventDefault();
      this._hold('key');
    };
    this._onKeyUp = (event) => {
      if (event.key !== ' ') return;
      this._spaceEnded = false;
      if (this._heldBy === 'key') this._release();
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
  get wording() {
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
    this._pausedByPage = false;
    this._clearHold();
    this._setState('running');
    this._schedule();
  }

  /** Holds a running countdown with no time limit, until `resume()`; a hold's release does not undo it. */
  pause() {
    if (this._state === 'idle') return;
    this._pausedByPage = true;
    this._pauseNow();
  }

  _pauseNow() {
    if (this._state !== 'running') return;
    this._left = Math.max(0, this._endsAt - Date.now());
    clearTimeout(this._timer);
    this._timer = undefined;
    this._setState('paused');
    this._emit('aha-pause');
  }

  /** Continues a paused countdown with the time it had left; while a hold is on, its release does. */
  resume() {
    this._pausedByPage = false;
    if (this._heldBy === null) this._resumeNow();
  }

  _resumeNow() {
    if (this._state !== 'paused') return;
    this._endsAt = Date.now() + this._left;
    this._setState('running');
    this._schedule();
    this._emit('aha-resume');
  }

  /** Back to idle without firing anything: the row stays reserved and blank. */
  reset() {
    this._pausedByPage = false;
    this._clearHold();
    clearTimeout(this._timer);
    this._timer = undefined;
    this._run += 1;
    this._setState('idle');
  }

  _hold(by) {
    this._heldBy = by;
    this._pauseNow();
  }

  _release() {
    if (this._heldBy === null) return;
    this._clearHold();
    if (!this._pausedByPage) this._resumeNow();
  }

  _interrupt() {
    if (this._heldBy === 'key') this._spaceEnded = true;
    this._release();
  }

  _clearHold() {
    this._heldBy = null;
    this._guardMenu(false);
  }

  _guardMenu(on) {
    if (!!this._menuGuarded === on) return;
    this._menuGuarded = on;
    window[on ? 'addEventListener' : 'removeEventListener']('contextmenu', this._onContextMenu, true);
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
    this._pausedByPage = false;
    this._clearHold();
    this._setState('idle');
    this.dispatchEvent(new CustomEvent('aha-timeout', { bubbles: true, composed: true, detail: { remaining: 0, endsAt: null } }));
  }

  _syncListeners() {
    this._listening = this._toggleListeners(this.isConnected && this.hasAttribute('hold-anywhere'));
  }

  _toggleListeners(on) {
    if (!!this._listening === on) return on;
    if (!on) this._release();
    const method = on ? 'addEventListener' : 'removeEventListener';
    const passive = { capture: true, passive: true };
    window[method]('pointerdown', this._onPointerDown, passive);
    window[method]('pointerup', this._onPointerUp, passive);
    window[method]('pointercancel', this._onPointerUp, passive);
    window[method]('blur', this._onRelease);
    document.documentElement[method]('mouseleave', this._onRelease);
    document[method]('visibilitychange', this._onVisibility);
    window[method]('keydown', this._onKeyDown);
    window[method]('keyup', this._onKeyUp);
    if (!on) this._spaceEnded = false;
    return on;
  }

  /** The `locale` attribute, else the nearest `lang`, else the document's; picks the built-in strings. */
  get locale() {
    return this.getAttribute('locale') || this.closest('[lang]')?.getAttribute('lang') || document.documentElement.lang || 'en';
  }
  set locale(value) {
    if (value == null || value === '') this.removeAttribute('locale');
    else this.setAttribute('locale', String(value));
  }

  _text(key, n, code) {
    const [attribute, stringKey] = LABELS[key];
    return (this.getAttribute(attribute) || PAUSE_HINT_STRINGS[code][stringKey]).replaceAll('{n}', formatCount(n, code));
  }

  _sync() {
    const mode = this.wording;
    const shown = this._state === 'running' ? Math.max(1, Math.ceil(this.remaining / 1000))
      : Math.max(1, Math.ceil(this._state === 'paused' ? this._left / 1000 : this.seconds));
    const code = matchLocale(this.locale);
    for (const [key, span] of Object.entries(this._spans)) {
      const text = this._text(key, shown, code);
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
export default { AhaPauseHint, defineAhaPauseHint, isOnControl, pauseHintStrings, PAUSE_HINT_CONTROLS, PAUSE_HINT_STRINGS };
