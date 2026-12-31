/**
 * The <aha-icon> element and the glyphs it draws from, without any glyph of its own.
 *
 * Glyphs reach the element through registerIcons(), so a page pays only for the icons it loads:
 * lib/icons/<name>.js holds one glyph, lib/icons.js holds every glyph. Either can load first, and an
 * element already on the page redraws when its glyph arrives.
 *
 * A name with no glyph loads the full set on demand and stays a blank box until it lands. An element
 * can be defined once per page, so this one also has to draw for any older copy of the package that
 * loads later and expects every name. The dashed error box appears only once the full set is in.
 */
// Kept on globalThis because two copies of the package on one page (an app and a kit) define one element.
const STORE_KEY = Symbol.for('ahaslides-design.icon-glyphs');
const glyphStore = globalThis[STORE_KEY] || (globalThis[STORE_KEY] = {
  glyphs: Object.create(null),
  catalogueLoaded: false,
  loadCatalogue: null,
  cataloguePending: false,
  waitingForGlyph: new Set(),
});

export const LINE = { 12: 1, 16: 1.5, 24: 2, 32: 2.5, 40: 3, 48: 3.5, 64: 4 };

const GRID_SIZES = Object.keys(LINE).map(Number);
const nearestGridSize = (size) => GRID_SIZES.reduce((best, step) => (Math.abs(step - size) < Math.abs(best - size) ? step : best));

/** Stroke width in viewBox units that renders as exactly LINE[size] screen pixels, whatever the glyph's viewBox. */
export function strokeWidthFor(size, viewBox) {
  const viewBoxWidth = parseFloat(String(viewBox).split(/[\s,]+/)[2]) || size;
  return +(LINE[nearestGridSize(size)] * viewBoxWidth / size).toFixed(4);
}

// Waits a microtask, so an import that is still registering its own glyphs never triggers the full set.
function requestCatalogue() {
  if (glyphStore.cataloguePending || !glyphStore.loadCatalogue) return;
  glyphStore.cataloguePending = true;
  Promise.resolve()
    .then(() => (glyphStore.waitingForGlyph.size && !glyphStore.catalogueLoaded ? glyphStore.loadCatalogue() : undefined))
    .catch(() => {})
    .then(() => { glyphStore.cataloguePending = false; });
}

function drawMissingGlyph(el, name, size) {
  // Build via DOM so the (author-supplied) name is set as text on .title, never parsed as HTML.
  const span = document.createElement('span');
  const box = `display:inline-block;box-sizing:border-box;width:${size}px;height:${size}px`;
  if (glyphStore.catalogueLoaded) {
    span.title = `unknown icon: ${name}`;
    span.setAttribute('style', `${box};border:1px dashed var(--aha-color-error,#1A1A1A);border-radius:4px`);
  } else {
    span.setAttribute('style', box);
    if (el.isConnected) {
      glyphStore.waitingForGlyph.add(el);
      if (name) requestCatalogue();
    }
  }
  el.shadowRoot.replaceChildren(span);
}

function draw(el) {
  const name = el.getAttribute('name');
  const ic = glyphStore.glyphs[name];
  const size = parseInt(el.getAttribute('size') || '24', 10);
  const label = el.getAttribute('label') || '';
  const decorative = el.hasAttribute('decorative') || !label;
  const a11y = decorative ? 'aria-hidden="true"' : `role="img" aria-label="${label.replace(/"/g, '&quot;')}"`;
  if (!el.shadowRoot) el.attachShadow({ mode: 'open' });
  glyphStore.waitingForGlyph.delete(el);
  if (!ic) {
    drawMissingGlyph(el, name, size);
    return;
  }
  el.shadowRoot.innerHTML =
    `<style>:host{display:inline-flex;line-height:0;color:inherit;vertical-align:middle}svg{display:block}svg [stroke]{stroke-width:${strokeWidthFor(size, ic.viewBox)}}</style>` +
    `<svg width="${size}" height="${size}" viewBox="${ic.viewBox}" fill="none" ${a11y}>${ic.body}</svg>`;   // ds-lint-allow: svg (icon runtime draws the registry glyph)
}

export class AhaIcon extends (typeof HTMLElement === 'undefined' ? class {} : HTMLElement) {
  static get observedAttributes() { return ['name', 'size', 'label', 'decorative']; }
  connectedCallback() { draw(this); }
  disconnectedCallback() { glyphStore.waitingForGlyph.delete(this); }
  attributeChangedCallback() { if (this.shadowRoot) draw(this); }
}

/** Register <aha-icon> once. Safe to call repeatedly; no-op outside a DOM. */
export function defineAhaIcon(tag = 'aha-icon') {
  if (typeof customElements === 'undefined') return false;
  if (!customElements.get(tag)) customElements.define(tag, AhaIcon);
  return true;
}

/**
 * Add glyphs by name, register <aha-icon>, and redraw every element that was waiting for one of them.
 * @param {Record<string, { viewBox: string, body: string }>} glyphs
 * @param {{ catalogueLoaded?: boolean, loadCatalogue?: () => Promise<unknown> }} [options]
 *   catalogueLoaded: this is the whole set, so a name still missing is a mistake and shows the error box.
 *   loadCatalogue: how to fetch the whole set when a name without a glyph is drawn.
 */
export function registerIcons(glyphs, { catalogueLoaded = false, loadCatalogue } = {}) {
  // The first copy of the package on the page keeps its drawing of a name, whichever version loads next.
  glyphStore.glyphs = Object.assign(Object.create(null), glyphs, glyphStore.glyphs);
  if (catalogueLoaded) glyphStore.catalogueLoaded = true;
  if (loadCatalogue && !glyphStore.loadCatalogue) glyphStore.loadCatalogue = loadCatalogue;
  if (typeof window !== 'undefined') defineAhaIcon();
  [...glyphStore.waitingForGlyph].forEach(draw);
}
