/**
 * @ahaslides-product/design/aha-chat-message — one line of a live chat (leaf, display only).
 *
 *   import '@ahaslides-product/design/aha-chat-message';   // registers <aha-chat-message>
 *   <aha-chat-message name="Mai (You)" avatar="🦊" color="var(--aha-vivid-pink-dark)" text="Hello!" time="10:42 AM"></aha-chat-message>
 *   <aha-chat-message host host-label="Presenter" name="Tony" avatar-src="/me.jpg" text="Welcome" time="10:43 AM"></aha-chat-message>
 *   <aha-chat-message kind="status" name="Linh (Team A)" avatar="🐼" color="var(--aha-gray-80)" text="has joined"></aha-chat-message>
 *   <aha-chat-message state="failed" retry-label="Your message failed to deliver. Click to retry." name="Mai (You)" text="Hi"></aha-chat-message>
 *
 * It only draws a message. The app keeps sending, the word filter, the name rules (team, "You") and
 * the time format, and passes finished strings. Avatar: `avatar-src` (a picture), else `avatar` (the
 * emoji avatar, or any short text), else initials of `name` for a `host`; with none of them the slot
 * stays empty so lines keep their alignment. `kind="status"` is a join or leave line: the name in
 * `color`, the text in the secondary ink. `state="failed"` adds a retry button that fires one
 * composed `retry` event. `retry-label` (the app's translated text) is required with it: there is no
 * built-in name.
 * `surface="deck"` reads the deck ladder applyDeckTokens writes (--aha-deck-ink, -ink-secondary,
 * -fill-hover), so a dark deck needs only applyDeckTokens(panel, { ink: '#FFFFFF' }).
 *
 * Built for a list of hundreds: one stylesheet adopted by every instance, nodes built once and then
 * only changed, no listener on an ordinary line, and no import, so it loads on its own.
 */
const mask = (url) => `url("${url.href}") center / contain no-repeat`;
const HOST_MARK = mask(new URL('./static-icons/ink/16/system-presenter.svg', import.meta.url));
const RETRY_MARK = mask(new URL('./static-icons/ink/16/system-info-filled.svg', import.meta.url));

const CHAT_MESSAGE_CSS = `
  :host{ display:block; margin-block-end:var(--aha-space-6,6px);
    color:var(--aha-text-default,#1A1A1A); --_muted:var(--aha-text-tertiary,#616161);
    font-family:var(--aha-font-product,"Plus Jakarta Sans",sans-serif); font-size:var(--aha-size-default,14px);
    line-height:var(--aha-line-height-body,1.5); overflow-wrap:anywhere }
  :host([surface="deck"]){ color:var(--aha-deck-ink, var(--aha-text-default,#1A1A1A));
    --_muted:var(--aha-deck-ink-secondary, var(--aha-text-tertiary,#616161)) }
  :host([hidden]){ display:none }
  .row{ margin:0; border-radius:var(--aha-radius-xs,4px); outline:2px solid transparent }
  .row:focus-visible{ outline-color:var(--aha-border-focus,#E70E68) }
  .avatar{ display:inline-block; inline-size:22px; margin-inline-end:var(--aha-space-4,4px); text-align:center }
  .avatar img, .initials{ display:inline-block; inline-size:18px; block-size:18px; border-radius:var(--aha-radius-pill,999px); vertical-align:-3px }
  .avatar img{ object-fit:cover }
  .initials{ font-size:8px; line-height:18px; font-weight:var(--aha-weight-semibold,600);
    background:var(--aha-gray-40,#E3E3E3); color:var(--aha-text-default,#1A1A1A) }
  .name{ font-weight:var(--aha-weight-semibold,600); margin-inline-end:var(--aha-space-6,6px); color:var(--_name, inherit) }
  :host([host]) .name{ margin-inline-end:0 }
  .mark{ display:inline-block; inline-size:15px; block-size:15px; background:currentColor; vertical-align:-3px }
  .host{ color:var(--aha-icon-muted,#8A8A8A); margin-inline-end:var(--aha-space-6,6px) }
  :host([surface="deck"]) .host{ color:var(--_muted) }
  .host .mark{ vertical-align:4px; -webkit-mask:${HOST_MARK}; mask:${HOST_MARK} }
  .text{ margin-inline-end:var(--aha-space-8,8px) }
  :host([kind="status"]) .text{ color:var(--_muted) }
  .retry{ display:inline-flex; align-items:center; justify-content:center; inline-size:24px; block-size:24px; margin-block:calc(-1 * var(--aha-space-6,6px));
    margin-inline:calc(-1 * var(--aha-space-4,4px)) var(--aha-space-4,4px); padding:0; border:0; border-radius:var(--aha-radius-xs,4px); background:transparent;
    color:inherit; cursor:pointer; vertical-align:middle; outline:2px solid transparent; outline-offset:0;
    transition:background-color var(--aha-motion-mid,.2s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)),
      outline-color var(--aha-motion-mid,.2s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)) }
  .retry:hover{ background:var(--aha-bg-hover,#F7F7F7) }
  .retry:focus-visible{ outline-color:var(--aha-border-focus,#E70E68) }
  :host([surface="deck"]) .retry:hover{ background:var(--aha-deck-fill-hover, var(--aha-bg-hover,#F7F7F7)) }
  :host([surface="deck"]) .row:focus-visible, :host([surface="deck"]) .retry:focus-visible{ outline-color:var(--aha-deck-ink, var(--aha-border-focus,#E70E68)) }
  .retry .mark{ -webkit-mask:${RETRY_MARK}; mask:${RETRY_MARK} }
  .time{ position:absolute; inline-size:1px; block-size:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap;
    font-size:var(--aha-size-sm,12px); color:var(--_muted); opacity:0;
    transition:opacity var(--aha-motion-mid,.2s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1)) }
  :host(:hover) .time, :host(:focus-within) .time{ position:static; inline-size:auto; block-size:auto; overflow:visible; clip-path:none; opacity:1 }
  .sr{ position:absolute; inline-size:1px; block-size:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap }
  [hidden]{ display:none !important }
`;

let sharedSheet;
const canAdopt = typeof ShadowRoot !== 'undefined' && 'adoptedStyleSheets' in ShadowRoot.prototype && typeof CSSStyleSheet === 'function';
function attachStyle(root) {
  if (canAdopt) {
    if (!sharedSheet) { sharedSheet = new CSSStyleSheet(); sharedSheet.replaceSync(CHAT_MESSAGE_CSS); }
    root.adoptedStyleSheets = [sharedSheet];
  } else {
    root.appendChild(document.createElement('style')).textContent = CHAT_MESSAGE_CSS;
  }
}

let skeleton;
function buildSkeleton() {
  const t = document.createElement('template');
  t.innerHTML = '<p class="row" part="row"><span class="avatar" part="avatar" aria-hidden="true"></span>' +
    '<span class="name" part="name"><bdi dir="auto"></bdi></span><span class="sr sep"></span><span class="text" part="text"><bdi dir="auto"></bdi></span>' +
    '<span class="sr gap"></span><span class="time" part="time"></span></p>';
  return t;
}

function chatInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '';
  if (parts.length === 1) return Array.from(parts[0]).slice(0, 2).join('').toUpperCase();
  return (Array.from(parts[0])[0] + Array.from(parts[parts.length - 1])[0]).toUpperCase();
}

export class AhaChatMessage extends HTMLElement {
  static get observedAttributes() {
    return ['name', 'text', 'time', 'color', 'avatar', 'avatar-src', 'host', 'host-label', 'kind', 'state', 'retry-label'];
  }

  connectedCallback() {
    if (this._n) return;
    const root = this.attachShadow({ mode: 'open' });
    attachStyle(root);
    root.appendChild((skeleton || (skeleton = buildSkeleton())).content.cloneNode(true));
    const q = (s) => root.querySelector(s);
    this._n = { row: q('.row'), sep: q('.sep'), gap: q('.gap'), avatar: q('.avatar'), name: q('.name'), text: q('.text'), time: q('.time') };
    this._n.nameT = this._n.name.firstChild;
    this._n.textT = this._n.text.firstChild;
    this._sync();
  }

  attributeChangedCallback(attr, was, now) { if (this._n && was !== now) this._sync(); }

  _keepFocus() {
    const { row } = this._n;
    row.tabIndex = -1;
    row.addEventListener('blur', () => row.removeAttribute('tabindex'), { once: true });
    row.focus({ preventScroll: true });
  }

  _sync() {
    const n = this._n;
    const get = (a) => this.getAttribute(a) || '';
    const host = this.hasAttribute('host');

    const src = get('avatar-src');
    if (src) {
      const img = n.avatar.firstElementChild;
      if (img && img.tagName === 'IMG') { if (img.getAttribute('src') !== src) img.src = src; }
      else { n.avatar.textContent = ''; const i = n.avatar.appendChild(document.createElement('img')); i.alt = ''; i.src = src; }
    } else if (get('avatar') || !host) {
      n.avatar.textContent = get('avatar');
    } else {
      n.avatar.textContent = '';
      n.avatar.appendChild(document.createElement('span')).className = 'initials';
      n.avatar.firstChild.textContent = chatInitials(get('name'));
    }

    n.nameT.textContent = get('name');
    const colour = get('color');
    if (colour) n.name.style.setProperty('--_name', colour); else n.name.style.removeProperty('--_name');

    if (host && !n.host) {
      n.host = document.createElement('span');
      n.host.className = 'host';
      n.host.setAttribute('part', 'host-badge');
      n.host.innerHTML = '<span class="mark" aria-hidden="true"></span><span class="sr"></span>';
      n.name.after(n.host);
    } else if (!host && n.host) { n.host.remove(); n.host = null; }
    // Non-breaking: a plain space at the edge of an absolutely positioned box is collapsed away.
    if (n.host) n.host.lastChild.textContent = get('host-label') && `\u00a0${get('host-label')}`;
    n.sep.textContent = !get('name') ? '' : get('kind') === 'status' ? '\u00a0' : ':\u00a0';

    n.textT.textContent = get('text');

    const failed = get('state') === 'failed';
    if (failed && !n.retry) {
      n.retry = document.createElement('button');
      n.retry.type = 'button';
      n.retry.className = 'retry';
      n.retry.setAttribute('part', 'retry');
      n.retry.innerHTML = '<span class="mark" aria-hidden="true"></span>';
      n.retry.addEventListener('click', () => this.dispatchEvent(new CustomEvent('retry', { bubbles: true, composed: true })));
      n.text.after(n.retry);
    } else if (!failed && n.retry) {
      if (this.shadowRoot.activeElement === n.retry) this._keepFocus();
      n.retry.remove();
      n.retry = null;
    }
    if (n.retry) {
      const label = get('retry-label');
      if (label) { n.retry.setAttribute('aria-label', label); n.retry.title = label; }
      else { n.retry.removeAttribute('aria-label'); n.retry.removeAttribute('title'); }
    }

    n.gap.textContent = get('time') && '\u00a0';
    n.time.textContent = get('time');
  }
}

export function defineAhaChatMessage(tag = 'aha-chat-message') {
  if (typeof customElements === 'undefined') return false;
  if (!customElements.get(tag)) customElements.define(tag, AhaChatMessage);
  return true;
}
if (typeof window !== 'undefined') defineAhaChatMessage();

export default { AhaChatMessage, defineAhaChatMessage };
