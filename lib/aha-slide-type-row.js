/**
 * @ahaslides-product/design/aha-slide-type-row — one slide type in a library list, with a hover preview card.
 *
 *   import '@ahaslides-product/design/aha-slide-type-row';   // registers <aha-slide-type-row> (+ <aha-button>, <aha-icon>, <aha-rate>)
 *   <aha-slide-type-row type-title="Correct Order" description="Arrange items in the correct order"
 *     href="/library/slide-types/correct-order/" icon="slidetype-correct-order"
 *     video="/media/correct-order.mp4" thumbnail="/media/correct-order.webp"
 *     developer="AhaSlides Official" verified rating="4.2" rating-count="30"></aha-slide-type-row>
 *
 * At rest: a 48px grey icon tile, the name (16 semibold, one line, ellipsis) and the description
 * (12 secondary). Hover or focus inside the row fills it Vivid Pink at 5%, turns the tile pink 5%,
 * shows a secondary sm Try button at the right and clamps the description to the lines it took at
 * rest, so the row never changes height; press fills it pink 30%; keyboard focus on the link draws
 * the focus ring. The same hover opens a 400px preview card beside the row (CSS anchor positioning,
 * flipping to the other side, then below or above): 16:9 media (the video plays only while the card
 * shows, never under reduced motion; else the thumbnail, else the icon), name, description, a divider,
 * Developer with the verified seal, Rating with the number, read-only stars and the count. The card
 * is decorative (aria-hidden, no pointer events): the row link and Try carry everything it says.
 * Try stays visible on touch screens (hover: none). Try stays visible and the card never opens without
 * anchor positioning and in compact mode: `compact`, or `compact-below="840"` measured on `compact-within`
 * (a CSS selector for an ancestor, default the parent element), so a one-column layout drives it without
 * a media query.
 * The shadow DOM is built once; attribute changes update persistent nodes.
 */
import './icons.js';
import './aha-button.js';
import './aha-rate.js';

const EASE = 'var(--aha-motion-mid,.2s) var(--aha-ease-out,cubic-bezier(0.215,0.61,0.355,1))';
const SHOW_TRY = 'width:auto; overflow:visible; margin-inline-start:var(--aha-space-8,8px); opacity:1; visibility:visible';
const STYLE = `
  :host{ display:block; font-family:var(--aha-font-product,"Plus Jakarta Sans",sans-serif) }
  :host([hidden]), [hidden]{ display:none !important }
  *{ box-sizing:border-box }
  .row{ position:relative; display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:start;
    padding:var(--aha-space-12,12px); border:1px solid transparent; border-radius:var(--aha-radius-lg,12px);
    transition:background-color ${EASE}, border-color ${EASE}, box-shadow ${EASE} }
  .row:hover, .row:focus-within{ background:var(--aha-bg-accent,#E70E680D) }
  .row:active{ background:var(--aha-vivid-pink-30,#E70E684D) }
  .row:has(.link:focus-visible){ border-color:var(--aha-focus-ring,#E70E68); box-shadow:0 0 0 2px var(--aha-focus-ring-soft,rgba(231,14,104,.3)) }
  .link{ display:grid; grid-template-columns:auto minmax(0,1fr); align-items:start; gap:var(--aha-space-12,12px);
    min-width:0; color:var(--aha-text-default,#1A1A1A); text-decoration:none; outline:none }
  .tile{ display:grid; place-items:center; width:var(--aha-space-48,48px); height:var(--aha-space-48,48px);
    border-radius:var(--aha-radius-lg,12px); background:var(--aha-bg-container-secondary,#F7F7F7);
    color:var(--aha-icon-default,#4A4A4A); transition:background-color ${EASE} }
  .row:hover .tile, .row:focus-within .tile{ background:var(--aha-vivid-pink-5,#E70E680D) }
  .tile img{ width:var(--aha-space-24,24px); height:var(--aha-space-24,24px); object-fit:contain }
  .text{ display:grid; gap:var(--aha-space-2,2px); min-width:0 }
  .title{ overflow:hidden; font-size:var(--aha-size-l,16px); font-weight:var(--aha-weight-semibold,600);
    line-height:var(--aha-line-height-heading,1.3); text-overflow:ellipsis; white-space:nowrap }
  .desc{ display:block; color:var(--aha-text-secondary,#4A4A4A); font-size:var(--aha-size-sm,12px);
    line-height:var(--aha-line-height-body,1.5); overflow-wrap:anywhere }
  .row:hover .desc, .row:focus-within .desc{ display:-webkit-box; overflow:hidden; -webkit-box-orient:vertical; -webkit-line-clamp:var(--aha-slide-type-row-lines,none) }
  .try{ overflow:hidden; width:0; margin-inline-start:0; opacity:0; visibility:hidden; transition:opacity ${EASE} }
  .row:hover .try, .row:focus-within .try, .row.is-compact .try{ ${SHOW_TRY} }
  .peek{ display:none }
  .card{ display:flex; flex-direction:column; gap:var(--aha-space-16,16px);
    width:min(400px, calc(100vw - var(--aha-space-32,32px))); /* ds-lint-allow: responsive (the preview card is a fixed 400px overlay, capped by the viewport) */
    padding:var(--aha-space-16,16px); border:1px solid var(--aha-border-default,#E3E3E3);
    border-radius:var(--aha-radius-lg,12px); background:var(--aha-bg-container,#FFFFFF);
    box-shadow:0 var(--aha-space-8,8px) var(--aha-space-24,24px) var(--aha-ink-a10,rgba(0,0,0,.1)) }
  .media{ display:grid; place-items:center; overflow:hidden; aspect-ratio:16 / 9;
    border:1px solid var(--aha-border-default,#E3E3E3); border-radius:var(--aha-radius-default,8px);
    background:var(--aha-bg-container-secondary,#F7F7F7); color:var(--aha-icon-default,#4A4A4A) }
  .media > *{ grid-area:1 / 1 }
  .media img, .media video{ width:100%; height:100%; object-fit:contain }
  .titles{ display:grid; gap:var(--aha-space-8,8px) }
  .card-title{ color:var(--aha-text-default,#1A1A1A); font-size:var(--aha-size-l,16px); font-weight:var(--aha-weight-semibold,600);
    line-height:var(--aha-line-height-heading,1.3) }
  .card-text{ color:var(--aha-text-secondary,#4A4A4A); font-size:var(--aha-size-default,14px); line-height:var(--aha-line-height-body,1.5) }
  .facts{ display:flex; flex-wrap:wrap; gap:var(--aha-space-12,12px) var(--aha-space-20,20px);
    padding-top:var(--aha-space-16,16px); border-top:1px solid var(--aha-border-default,#E3E3E3) }
  .fact{ display:inline-flex; flex-direction:column; gap:var(--aha-space-2,2px); min-width:0 }
  .fact-label{ color:var(--aha-text-tertiary,#616161); font-size:var(--aha-size-sm,12px) }
  .fact-value{ display:inline-flex; align-items:center; gap:var(--aha-space-6,6px); color:var(--aha-text-default,#1A1A1A);
    font-size:var(--aha-size-default,14px); font-weight:var(--aha-weight-semibold,600); white-space:nowrap }
  .verified{ color:var(--aha-icon-active,#E70E68) }
  .count{ color:var(--aha-text-tertiary,#616161); font-weight:var(--aha-weight-regular,400) }
  @supports (anchor-name: --a){
    .row:not(.is-compact){ anchor-name:var(--aha-slide-type-row-anchor) }
    .row:not(.is-compact) .peek{ position:fixed; z-index:20; position-anchor:var(--aha-slide-type-row-anchor);
      top:anchor(top); left:anchor(right); margin-inline:var(--aha-space-8,8px); pointer-events:none;
      position-try-fallbacks:flip-inline, flip-block, flip-block flip-inline, --aha-slide-type-row-below, --aha-slide-type-row-above }
    .row:not(.is-compact):hover .peek, .row:not(.is-compact):focus-within .peek{ display:block }
  }
  @supports not (anchor-name: --a){ .try{ ${SHOW_TRY} } }
  @media (hover: none){ .try{ ${SHOW_TRY} } }
  @position-try --aha-slide-type-row-below{ top:anchor(bottom); left:anchor(left); right:auto; bottom:auto; margin:var(--aha-space-8,8px) 0 0 }
  @position-try --aha-slide-type-row-above{ top:auto; bottom:anchor(top); left:anchor(left); right:auto; margin:0 0 var(--aha-space-8,8px) }
  @media (prefers-reduced-motion: reduce){ .row, .tile, .try{ transition:none } }
`;

const OBSERVED = ['type-title', 'description', 'preview-description', 'href', 'icon', 'icon-src', 'action', 'video', 'thumbnail',
  'developer', 'verified', 'developer-label', 'rating', 'rating-count', 'rating-label', 'compact', 'compact-below', 'compact-within'];

let anchors = 0;
const watched = new Map();
const containerObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver((entries) => {
  for (const entry of entries) {
    const target = watched.get(entry.target);
    if (!target) continue;
    target.width = entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width;
    for (const row of target.rows) row._syncCompact();
  }
});
const put = (node, name, value) => (value ? node.setAttribute(name, value) : node.removeAttribute(name));

export class AhaSlideTypeRow extends HTMLElement {
  static get observedAttributes() { return OBSERVED; }

  connectedCallback() {
    if (!this.shadowRoot) this._build();
    this._sync();
    this._watchContainer();
    if (this._linesObserver) this._linesObserver.observe(this._desc);
  }

  disconnectedCallback() {
    this._unwatchContainer();
    if (this._linesObserver) this._linesObserver.disconnect();
    this._pause();
  }

  attributeChangedCallback(name) {
    if (!this._row) return;
    if (name === 'compact-within' || name === 'compact-below') { this._unwatchContainer(); this._watchContainer(); }
    this._sync();
  }

  _build() {
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${STYLE}</style>
      <div class="row" part="row">
        <a class="link" part="link">
          <span class="tile" part="tile" aria-hidden="true"><aha-icon class="tile-icon" size="24" decorative></aha-icon><img class="tile-img" alt="" width="24" height="24" loading="lazy" decoding="async"></span>
          <span class="text"><span class="title" part="title"></span><span class="desc" part="description"></span></span>
        </a>
        <aha-button class="try" part="action" variant="secondary" size="sm"></aha-button>
        <div class="peek" part="preview" aria-hidden="true" inert>
          <div class="card">
            <span class="media">
              <video class="video" muted loop playsinline preload="none" width="320" height="180" hidden></video>
              <img class="still" alt="" width="320" height="180" loading="lazy" decoding="async">
              <aha-icon class="media-icon" size="48" decorative></aha-icon>
            </span>
            <span class="titles"><span class="card-title"></span><span class="card-text"></span></span>
            <span class="facts">
              <span class="fact developer"><span class="fact-label developer-label"></span><span class="fact-value"><span class="developer-name"></span><aha-icon class="verified" name="system-seal-check" size="16" decorative></aha-icon></span></span>
              <span class="fact rating"><span class="fact-label rating-label"></span><span class="fact-value"><span class="average"></span><aha-rate class="stars" size="sm" readonly precision="exact"></aha-rate><span class="count"></span></span></span>
            </span>
          </div>
        </div>
      </div>`;
    const $ = (s) => root.querySelector(s);
    this._row = $('.row');
    this._link = $('.link');
    this._tileIcon = $('.tile-icon');
    this._tileImg = $('.tile-img');
    this._title = $('.title');
    this._desc = $('.desc');
    this._try = $('.try');
    this._peek = $('.peek');
    this._video = $('.video');
    this._still = $('.still');
    this._mediaIcon = $('.media-icon');
    this._cardTitle = $('.card-title');
    this._cardText = $('.card-text');
    this._facts = $('.facts');
    this._developer = $('.developer');
    this._developerLabel = $('.developer-label');
    this._developerName = $('.developer-name');
    this._verified = $('.verified');
    this._rating = $('.rating');
    this._ratingLabel = $('.rating-label');
    this._average = $('.average');
    this._stars = $('.stars');
    this._count = $('.count');
    this._row.style.setProperty('--aha-slide-type-row-anchor', `--aha-slide-type-row-${(anchors += 1)}`);

    this._still.addEventListener('error', () => { this._stillFailed = true; this._syncMedia(); });
    this._video.addEventListener('playing', () => { this._playing = true; this._syncMedia(); });
    this.addEventListener('mouseenter', () => this._play());
    this.addEventListener('focusin', () => this._play());
    this.addEventListener('mouseleave', () => this._settle());
    this.addEventListener('focusout', (event) => this._settle(event));
    // Try narrows the text when it appears, so the description is held to the lines it took at rest and the row keeps its height.
    this._linesObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => this._measureLines());
  }

  _sync() {
    const a = (n) => this.getAttribute(n) || '';
    const title = a('type-title');
    const description = a('description');
    const action = a('action') || 'Try';
    const icon = a('icon');
    const iconSrc = a('icon-src');
    const cardText = a('preview-description') || description;

    this._title.textContent = title;
    this._desc.textContent = description;
    this._desc.hidden = !description;
    put(this._link, 'href', a('href'));
    put(this._try, 'href', a('href'));
    this._try.textContent = action;
    this._try.setAttribute('aria-label', title ? `${action} ${title}` : action);

    this._tileImg.hidden = !iconSrc || !!icon;
    if (iconSrc) this._tileImg.src = iconSrc;
    this._tileIcon.hidden = !icon;
    if (icon) { this._tileIcon.setAttribute('name', icon); this._mediaIcon.setAttribute('name', icon); }

    this._cardTitle.textContent = title;
    this._cardText.textContent = cardText;
    this._cardText.hidden = !cardText;

    if (a('video') !== (this._video.getAttribute('src') || '')) {
      this._playing = false;
      this._pause();
      put(this._video, 'src', a('video'));
    }
    if (a('thumbnail') !== (this._still.getAttribute('src') || '')) {
      this._stillFailed = false;
      put(this._still, 'src', a('thumbnail'));
    }
    this._syncMedia();

    this._developer.hidden = !a('developer');
    this._developerLabel.textContent = a('developer-label') || 'Developer';
    this._developerName.textContent = a('developer');
    this._verified.hidden = !this.hasAttribute('verified');
    const average = Number.parseFloat(a('rating'));
    const rated = Number.isFinite(average);
    this._rating.hidden = !rated;
    this._ratingLabel.textContent = a('rating-label') || 'Rating';
    this._average.textContent = rated ? average.toFixed(1) : '';
    this._stars.setAttribute('value', rated ? String(average) : '0');
    this._count.textContent = a('rating-count') ? `(${a('rating-count')})` : '';
    this._count.hidden = !a('rating-count');
    this._facts.hidden = this._developer.hidden && this._rating.hidden;

    this._syncCompact();
  }

  _syncMedia() {
    const hasVideo = !!this._video.getAttribute('src');
    const hasStill = !!this._still.getAttribute('src') && !this._stillFailed;
    this._video.hidden = !(hasVideo && this._playing);
    this._still.hidden = !hasStill || !this._video.hidden;
    this._mediaIcon.hidden = hasStill || !this._video.hidden || !this.getAttribute('icon');
  }

  _container() {
    const selector = this.getAttribute('compact-within');
    return (selector && this.parentElement && this.parentElement.closest(selector)) || this.parentElement;
  }

  _watchContainer() {
    if (!containerObserver || !this.hasAttribute('compact-below') || !this.isConnected) return;
    const target = this._container();
    if (!target) return;
    this._watched = target;
    if (!watched.has(target)) { watched.set(target, { rows: new Set(), width: undefined }); containerObserver.observe(target); }
    watched.get(target).rows.add(this);
    this._syncCompact();
  }

  _unwatchContainer() {
    const target = this._watched;
    if (!target) return;
    this._watched = null;
    const { rows } = watched.get(target);
    rows.delete(this);
    if (!rows.size) { watched.delete(target); containerObserver.unobserve(target); }
  }

  _syncCompact() {
    const width = this._watched ? watched.get(this._watched).width : undefined;
    const compact = this.hasAttribute('compact') || width < Number.parseFloat(this.getAttribute('compact-below'));
    const wasCompact = this._row.classList.contains('is-compact');
    this._row.classList.toggle('is-compact', compact);
    if (compact) this._pause();
    else if (wasCompact) this._play();
  }

  _measureLines() {
    const desc = this._desc;
    if (desc.hidden || this._row.matches(':hover, :focus-within')) return;
    const lineHeight = Number.parseFloat(getComputedStyle(desc).lineHeight);
    if (lineHeight > 0) this._row.style.setProperty('--aha-slide-type-row-lines', String(Math.max(1, Math.round(desc.getBoundingClientRect().height / lineHeight))));
  }

  _play() {
    const video = this._video;
    if (!video.getAttribute('src') || !this._peek.getClientRects().length) return;
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const started = video.play();
    if (started && started.catch) started.catch(() => {});
  }

  _settle(event) {
    const focused = event ? this.contains(event.relatedTarget) : this.matches(':focus-within');
    if (!this.matches(':hover') && !focused) this._pause();
  }

  _pause() {
    if (this._video && !this._video.paused) this._video.pause();
  }
}

export function defineAhaSlideTypeRow(tag = 'aha-slide-type-row') {
  if (typeof customElements === 'undefined') return false;
  if (!customElements.get(tag)) customElements.define(tag, AhaSlideTypeRow);
  return true;
}
if (typeof window !== 'undefined') defineAhaSlideTypeRow();

export default { AhaSlideTypeRow, defineAhaSlideTypeRow };
