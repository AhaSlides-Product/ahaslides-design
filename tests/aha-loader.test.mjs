import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const stub = () => {
  const attrs = new Map();
  return { attrs, setAttribute: (k, v) => attrs.set(k, String(v)), removeAttribute: k => attrs.delete(k) };
};
globalThis.HTMLElement = class {
  constructor() { this.attributes = new Map(); this.fired = []; }
  dispatchEvent(e) { this.fired.push(e); }
  attachShadow() {
    const nodes = { blur: stub(), liquid: stub(), logo: stub(), petals: [0, 1, 2, 3].map(stub), dots: Array.from({ length: 8 }, stub) };
    let html = '';
    this.shadowRoot = {
      nodes,
      get firstChild() { return html ? {} : null; },
      get innerHTML() { return html; },
      set innerHTML(v) { html = v; },
      querySelector: s => ({ '.goo-blur': nodes.blur, '.liquid': nodes.liquid, '.logo': nodes.logo })[s] ?? null,
      querySelectorAll: s => (s === '.petal' ? nodes.petals : nodes.dots.slice(0, (html.match(/<circle class="dot /g) || []).length)),
    };
    return this.shadowRoot;
  }
  hasAttribute(n) { return this.attributes.has(n); }
  getAttribute(n) { return this.attributes.has(n) ? this.attributes.get(n) : null; }
  setAttribute(n, v) { this.attributes.set(n, String(v)); }
  removeAttribute(n) { this.attributes.delete(n); }
};
globalThis.customElements = { get: () => undefined, define: () => {} };
globalThis.document = { documentElement: { dataset: {} } };
let reduced = false;
globalThis.matchMedia = () => ({ matches: reduced });
const frames = new Set();
let nextFrame = 1, lastTick = null;
globalThis.requestAnimationFrame = cb => { const id = nextFrame++; frames.add(id); lastTick = cb; return id; };
globalThis.CustomEvent = class { constructor(type, init) { this.type = type; this.detail = init.detail; } };
globalThis.cancelAnimationFrame = id => frames.delete(id);

const { AhaLoader } = await import('../lib/aha-loader.js');

const mount = (attrs = {}) => {
  const el = new AhaLoader();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.connectedCallback();
  return el;
};

test('variant: splash by default, the html dataset picks tiles, the attribute wins over it', () => {
  document.documentElement.dataset = {};
  assert.equal(mount().getAttribute('data-variant'), 'splash');
  document.documentElement.dataset = { ahaLoader: 'tiles' };
  const paged = mount();
  assert.equal(paged.getAttribute('data-variant'), 'tiles');
  assert.match(paged.shadowRoot.innerHTML, /loader-award/);
  assert.equal(mount({ variant: 'splash' }).getAttribute('data-variant'), 'splash');
  document.documentElement.dataset = {};
  assert.equal(mount({ variant: 'tiles' }).getAttribute('data-variant'), 'tiles');
});

test('the splash petals are the DS logo paths, filled from brand tokens', () => {
  const logo = [...readFileSync(new URL('../logo/thesplash.svg', import.meta.url), 'utf8').matchAll(/<path d="([^"]+)"/g)].map(m => m[1]);
  const html = mount().shadowRoot.innerHTML;
  assert.deepEqual([...html.matchAll(/class="petal \w+" d="([^"]+)"/g)].map(m => m[1]), logo);
  assert.match(html, /\.pink\{ fill:var\(--aha-vivid-pink-100,#E70E68\) \}/);
  assert.match(html, /\.purple\{ fill:var\(--aha-logo-purple,#6A1EBB\) \}/);
});

test('the loop starts on connect and is cancelled on disconnect', () => {
  reduced = false; frames.clear();
  const el = mount();
  assert.equal(frames.size, 1);
  el.disconnectedCallback();
  assert.equal(frames.size, 0);
  el.connectedCallback();
  assert.equal(frames.size, 1);
  el.disconnectedCallback();
  el.isConnected = false;
  el.setAttribute('variant', 'splash');
  el.attributeChangedCallback('variant');
  assert.equal(frames.size, 0);
  mount({ variant: 'tiles' });
  assert.equal(frames.size, 0);
});

test('engine="svg" under reduced motion draws the finished logo once and never loops', () => {
  reduced = true; frames.clear();
  const el = mount({ engine: 'svg', label: 'Opening the editor…' });
  assert.equal(frames.size, 0);
  const { petals, liquid } = el.shadowRoot.nodes;
  const dots = el.shadowRoot.querySelectorAll('.dot');
  assert.equal(dots.length, 6);
  for (const p of petals) assert.equal(p.attrs.get('transform'), 'translate(410 340) rotate(0.00) scale(1.0000) translate(-410 -340)');
  for (const d of dots) assert.equal(d.attrs.get('r'), '0.00');
  assert.equal(liquid.attrs.has('filter'), false);
  assert.equal(el.getAttribute('role'), 'status');
  assert.equal(el.getAttribute('aria-label'), 'Opening the editor…');
  reduced = false;
});

test('logo-only paints the finished logo first, never draws the dot ring, and loops on the logo alone', () => {
  reduced = false; frames.clear();
  const el = mount({ 'logo-only': '' });
  const html = el.shadowRoot.innerHTML;
  assert.equal((html.match(/class="petal /g) || []).length, 4);
  assert.doesNotMatch(html, /<circle|class="dot/);
  assert.equal(el.shadowRoot.nodes.logo.attrs.get('transform'), 'rotate(0)');
  assert.equal(frames.size, 1);
  el.removeAttribute('logo-only');
  el.isConnected = true;
  el.attributeChangedCallback('logo-only');
  assert.match(el.shadowRoot.innerHTML, /class="[^"]*\bdot\b/);
  document.documentElement.dataset = { ahaLoader: 'tiles' };
  assert.match(mount({ 'logo-only': '' }).shadowRoot.innerHTML, /loader-award/);
  document.documentElement.dataset = {};
});

test('cycleDone resolves after one full splash cycle and aha-loader-cycle fires per cycle', async () => {
  reduced = false; frames.clear();
  assert.equal(AhaLoader.CYCLE_MS, 4000);
  const el = mount();
  const t0 = performance.now();
  let done = false;
  el.cycleDone.then(() => { done = true; });
  lastTick(t0 + AhaLoader.CYCLE_MS - 50);
  await Promise.resolve();
  assert.equal(done, false);
  assert.equal(el.fired.length, 0);
  lastTick(t0 + AhaLoader.CYCLE_MS + 50);
  await Promise.resolve();
  assert.equal(done, true);
  assert.deepEqual(el.fired.map(e => [e.type, e.detail.count]), [['aha-loader-cycle', 1]]);
  lastTick(t0 + 2 * AhaLoader.CYCLE_MS + 50);
  assert.equal(el.fired.at(-1).detail.count, 2);
});

test('a cycle listener that removes the loader stops the loop', () => {
  reduced = false; frames.clear();
  const el = mount();
  el.dispatchEvent = e => { el.fired.push(e); el.disconnectedCallback(); };
  lastTick(performance.now() + AhaLoader.CYCLE_MS + 50);
  assert.equal(el.fired.length, 1);
  assert.equal(frames.size, 0);
});

test('cycleDone is already resolved under reduced motion, for tiles and for logo-only', async () => {
  reduced = true;
  await mount().cycleDone;
  reduced = false;
  await mount({ variant: 'tiles' }).cycleDone;
  await mount({ 'logo-only': '' }).cycleDone;
});

test('the splash defaults to layers: each petal and dot its own layer, moved only by transform and opacity keyframes', async () => {
  reduced = false; frames.clear();
  const el = mount();
  const html = el.shadowRoot.innerHTML;
  assert.equal((html.match(/class="layer layer-svg layer-petal-\d/g) || []).length, 4);
  assert.equal((html.match(/class="layer layer-dot layer-dot-\d/g) || []).length, 6);
  assert.doesNotMatch(html, /<filter|<circle|stdDeviation/);
  const keyframes = [...html.matchAll(/@keyframes [\w-]+\{((?:[\d.]+%\{[^}]*\})+)\}/g)];
  assert.equal(keyframes.length, 11);
  const props = new Set(keyframes.flatMap(k => [...k[1].matchAll(/\{([a-z-]+):/g)].map(m => m[1])));
  assert.deepEqual([...props].sort(), ['opacity', 'transform']);
  assert.match(html, /@keyframes aha-loader-layer-petal-0\{0\.000%\{transform:rotate\(0\.00deg\) scale\(1\.0000\)\}/);
  assert.match(html, /prefers-reduced-motion: reduce\)\{ \.layer\{ animation:none \}/);
  assert.equal(frames.size, 1);
  let done = false;
  el.cycleDone.then(() => { done = true; });
  lastTick(performance.now() + AhaLoader.CYCLE_MS + 50);
  await Promise.resolve();
  assert.equal(done, true);
  assert.equal(mount({ engine: 'layers' }).shadowRoot.innerHTML, html);
  assert.doesNotMatch(mount({ 'logo-only': '' }).shadowRoot.innerHTML, /class="layer/);
  el.setAttribute('engine', 'svg');
  el.isConnected = true;
  el.attributeChangedCallback('engine');
  assert.match(el.shadowRoot.innerHTML, /<filter/);
});

test('aha-loader-splash exports what aha-loader does, shows the splash when tiles are asked for, and either define leaves the other a no-op', async () => {
  const tiles = await import('../lib/aha-loader.js');
  const splash = await import('../lib/aha-loader-splash.js');
  assert.deepEqual(Object.keys(splash).sort(), Object.keys(tiles).sort());
  assert.deepEqual(Object.keys(splash.default).sort(), ['AhaLoader', 'defineAhaLoader']);
  assert.equal(splash.AhaLoader.CYCLE_MS, AhaLoader.CYCLE_MS);
  document.documentElement.dataset = { ahaLoader: 'tiles' };
  for (const attrs of [{}, { variant: 'tiles' }]) {
    const el = new splash.AhaLoader();
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.connectedCallback();
    assert.equal(el.getAttribute('data-variant'), 'splash');
    assert.doesNotMatch(el.shadowRoot.innerHTML, /aha-illustration/);
  }
  document.documentElement.dataset = {};
  const real = globalThis.customElements, registry = new Map();
  globalThis.customElements = { get: tag => registry.get(tag), define: (tag, cls) => { if (registry.has(tag)) throw new Error(`${tag} already defined`); registry.set(tag, cls); } };
  try {
    splash.defineAhaLoader();
    tiles.defineAhaLoader();
    assert.equal(registry.get('aha-loader'), splash.AhaLoader);
  } finally {
    globalThis.customElements = real;
  }
});

test('mounting variant="tiles" loads the tile art, the default splash does not', () => {
  const calls = [];
  const original = AhaLoader.prototype._loadTileArt;
  AhaLoader.prototype._loadTileArt = function () { calls.push(this); };
  try {
    document.documentElement.dataset = {};
    mount();
    assert.equal(calls.length, 0);
    const tiles = mount({ variant: 'tiles' });
    assert.deepEqual(calls, [tiles]);
  } finally {
    AhaLoader.prototype._loadTileArt = original;
  }
});

test('the splash entry warns once per page when tiles are asked for, and never for the default splash', async () => {
  const { AhaLoaderCore } = await import('../lib/aha-loader-core.js?fresh-warning');
  class SplashEntry extends AhaLoaderCore {}
  const warnings = [];
  const realWarn = console.warn;
  console.warn = (...args) => warnings.push(args.join(' '));
  const mountSplash = (attrs = {}) => {
    const el = new SplashEntry();
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.connectedCallback();
    return el;
  };
  try {
    document.documentElement.dataset = {};
    mountSplash();
    mountSplash({ variant: 'splash' });
    assert.deepEqual(warnings, []);
    assert.equal(mountSplash({ variant: 'tiles' }).getAttribute('data-variant'), 'splash');
    document.documentElement.dataset = { ahaLoader: 'tiles' };
    mountSplash();
    mountSplash({ variant: 'tiles' });
    assert.equal(warnings.length, 1);
    assert.match(warnings[0], /@ahaslides-product\/design\/aha-loader;/);
  } finally {
    console.warn = realWarn;
    document.documentElement.dataset = {};
  }
});

test('look="four-dots" asks for four big dots on a 4000ms loop; <html data-aha-loader-look> picks it page-wide and the attribute wins', async () => {
  reduced = false; frames.clear();
  document.documentElement.dataset = {};
  const plain = mount().shadowRoot.innerHTML;
  const eight = mount({ look: 'eight-dots' }).shadowRoot.innerHTML;
  assert.notEqual(eight, plain);
  assert.equal(mount({ look: 'unknown' }).shadowRoot.innerHTML, plain);
  for (const key of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
    assert.equal(mount({ look: key }).shadowRoot.innerHTML, plain);
    document.documentElement.dataset = { ahaLoaderLook: key };
    assert.equal(mount().shadowRoot.innerHTML, plain);
    document.documentElement.dataset = {};
  }
  const el = mount({ look: 'four-dots' });
  const html = el.shadowRoot.innerHTML;
  assert.equal((html.match(/class="layer layer-dot layer-dot-\d/g) || []).length, 4);
  assert.equal((html.match(/@keyframes aha-loader-layer-/g) || []).length, 9);
  assert.match(html, /animation-duration:4000ms/);
  assert.match(html, /prefers-reduced-motion: reduce\)\{ \.layer\{ animation:none \}/);
  assert.equal(el.cycleMs, 4000);
  let done = false;
  el.cycleDone.then(() => { done = true; });
  lastTick(performance.now() + 4000 + 50);
  await Promise.resolve();
  assert.equal(done, true);
  assert.equal(mount().cycleMs, AhaLoader.CYCLE_MS);
  document.documentElement.dataset = { ahaLoaderLook: 'four-dots' };
  assert.equal(mount().shadowRoot.innerHTML, html);
  assert.equal(mount({ look: 'eight-dots' }).shadowRoot.innerHTML, eight);
  document.documentElement.dataset = {};
  reduced = true;
  const still = mount({ look: 'four-dots', engine: 'svg' });
  assert.match(still.shadowRoot.innerHTML, /(<circle class="dot \w+"[^>]*\/>){4}<\/g>/);
  for (const p of still.shadowRoot.nodes.petals) assert.equal(p.attrs.get('transform'), 'translate(410 340) rotate(0.00) scale(1.0000) translate(-410 -340)');
  reduced = false;
});

test('look="six-dots" asks for six smaller dots on a 4000ms loop; four-dots and eight-dots frames are unchanged', async () => {
  reduced = false; frames.clear();
  document.documentElement.dataset = {};
  const four = mount({ look: 'four-dots' }).shadowRoot.innerHTML;
  const eight = mount({ look: 'eight-dots' }).shadowRoot.innerHTML;
  const el = mount({ look: 'six-dots' });
  const html = el.shadowRoot.innerHTML;
  assert.equal((html.match(/class="layer layer-dot layer-dot-\d/g) || []).length, 6);
  assert.notEqual(html, four);
  assert.notEqual(html, eight);
  assert.match(html, /animation-duration:4000ms/);
  assert.equal(el.cycleMs, 4000);
  assert.equal(mount({ look: 'four-dots' }).shadowRoot.innerHTML, four);
  assert.equal(mount({ look: 'eight-dots' }).shadowRoot.innerHTML, eight);
  document.documentElement.dataset = { ahaLoaderLook: 'six-dots' };
  assert.equal(mount().shadowRoot.innerHTML, html);
  assert.equal(mount({ look: 'four-dots' }).shadowRoot.innerHTML, four);
  document.documentElement.dataset = {};
  reduced = true;
  const still = mount({ look: 'six-dots', engine: 'svg' });
  assert.match(still.shadowRoot.innerHTML, /(<circle class="dot \w+"[^>]*\/>){6}<\/g>/);
  reduced = false;
});

const sized = (size, attrs = { look: 'sized-dots' }) => {
  const el = new AhaLoader();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.attachShadow();
  const query = el.shadowRoot.querySelector;
  el.shadowRoot.querySelector = s => (s === '.splash' ? {} : query(s));
  el._logoSize = () => size.value;
  el.isConnected = true;
  el.connectedCallback();
  return el;
};

test('look="sized-dots" plays four-dots at a logo of 48px or less and six-dots above', () => {
  reduced = false; frames.clear();
  document.documentElement.dataset = {};
  const four = mount({ look: 'four-dots' }).shadowRoot.innerHTML;
  const six = mount({ look: 'six-dots' }).shadowRoot.innerHTML;
  for (const px of [16, 24, 32, 48]) assert.equal(sized({ value: px }).shadowRoot.innerHTML, four, `${px}px`);
  for (const px of [48.5, 72, 78.4, 96, 112]) assert.equal(sized({ value: px }).shadowRoot.innerHTML, six, `${px}px`);
  assert.equal(sized({ value: 32 }).cycleMs, 4000);
  document.documentElement.dataset = { ahaLoaderLook: 'sized-dots' };
  assert.equal(sized({ value: 24 }, {}).shadowRoot.innerHTML, four);
  assert.equal(sized({ value: 24 }, { look: 'six-dots' }).shadowRoot.innerHTML, six);
  document.documentElement.dataset = {};
});

test('look="sized-dots" with no layout to measure shows six-dots, on both engines', () => {
  reduced = false; frames.clear();
  document.documentElement.dataset = {};
  assert.equal(mount({ look: 'sized-dots' }).shadowRoot.innerHTML, mount({ look: 'six-dots' }).shadowRoot.innerHTML);
  for (const px of [0, NaN]) assert.equal(sized({ value: px }).shadowRoot.innerHTML, mount({ look: 'six-dots' }).shadowRoot.innerHTML);
  reduced = true;
  assert.match(mount({ look: 'sized-dots', engine: 'svg' }).shadowRoot.innerHTML, /(<circle class="dot \w+"[^>]*\/>){6}<\/g>/);
  assert.match(sized({ value: 32 }, { look: 'sized-dots', engine: 'svg' }).shadowRoot.innerHTML, /<g class="dots">(<circle class="dot \w+"[^>]*\/>){4}<\/g>/);
  reduced = false;
});

test('look="sized-dots" re-picks when the logo size crosses 48px, and stops watching on disconnect', () => {
  reduced = false; frames.clear();
  document.documentElement.dataset = {};
  const observers = [];
  globalThis.ResizeObserver = class {
    constructor(cb) { this.cb = cb; this.watched = []; this.live = true; observers.push(this); }
    observe(n) { this.watched.push(n); }
    disconnect() { this.live = false; }
  };
  try {
    const four = mount({ look: 'four-dots' }).shadowRoot.innerHTML;
    const six = mount({ look: 'six-dots' }).shadowRoot.innerHTML;
    assert.equal(observers.length, 0);
    const size = { value: 32 };
    const el = sized(size);
    assert.equal(el.shadowRoot.innerHTML, four);
    assert.equal(observers.length, 1);
    size.value = 40;
    observers[0].cb([]); lastTick(performance.now());
    assert.equal(el.shadowRoot.innerHTML, four);
    assert.equal(observers.length, 1);
    size.value = 78.4;
    observers[0].cb([]); lastTick(performance.now());
    assert.equal(el.shadowRoot.innerHTML, six);
    assert.equal(observers[0].live, false);
    assert.equal(observers.length, 2);
    size.value = 48;
    observers[1].cb([]); lastTick(performance.now());
    assert.equal(el.shadowRoot.innerHTML, four);
    el.disconnectedCallback();
    assert.equal(observers.every(o => !o.live), true);
  } finally {
    delete globalThis.ResizeObserver;
  }
});

test('with no look the default is sized-dots; look="eight-dots" is the explicit way back, on both engines', () => {
  reduced = false; frames.clear();
  document.documentElement.dataset = {};
  const four = mount({ look: 'four-dots' }).shadowRoot.innerHTML;
  const six = mount({ look: 'six-dots' }).shadowRoot.innerHTML;
  const eight = mount({ look: 'eight-dots' }).shadowRoot.innerHTML;
  assert.equal(mount().shadowRoot.innerHTML, six);
  assert.notEqual(eight, six);
  assert.equal(sized({ value: 32 }, {}).shadowRoot.innerHTML, four);
  assert.equal(sized({ value: 112 }, {}).shadowRoot.innerHTML, six);
  assert.equal(sized({ value: 32 }, { look: 'nope' }).shadowRoot.innerHTML, four);
  assert.equal(sized({ value: 32 }, { look: 'eight-dots' }).shadowRoot.innerHTML, eight);
  document.documentElement.dataset = { ahaLoaderLook: 'eight-dots' };
  assert.equal(sized({ value: 32 }, {}).shadowRoot.innerHTML, eight);
  document.documentElement.dataset = {};
  assert.equal(mount({ look: 'eight-dots' }).cycleMs, 3652);
  assert.equal(mount().cycleMs, AhaLoader.CYCLE_MS);
  reduced = true;
  assert.match(mount({ look: 'eight-dots', engine: 'svg' }).shadowRoot.innerHTML, /(<circle class="dot \w+"[^>]*\/>){8}<\/g>/);
  reduced = false;
});
