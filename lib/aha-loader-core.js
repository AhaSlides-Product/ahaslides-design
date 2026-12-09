/**
 * The <aha-loader> element itself, shared by its two entries; import one of them, never this file:
 *
 *   import '@ahaslides-product/design/aha-loader';          // the splash, and the tiles on request
 *   import '@ahaslides-product/design/aha-loader-splash';   // the splash only, no illustration in the bundle
 *
 *   <aha-loader></aha-loader>
 *   <aha-loader label="Opening the editor…"></aha-loader>
 *   <aha-loader variant="tiles"></aha-loader>         // the previous five-tile look (aha-loader entry only)
 *   <aha-loader logo-only></aha-loader>               // the logo alone: no dot ring, opens on the finished logo
 *   <aha-loader engine="svg"></aha-loader>            // the previous renderer: one SVG redrawn every frame
 *   <aha-loader look="four-dots"></aha-loader>        // four big dots, a 4s loop
 *   <aha-loader look="six-dots"></aha-loader>         // six smaller dots, a 4s loop, a full turn per loop
 *   <aha-loader look="sized-dots"></aha-loader>       // the default: four-dots at a logo of 48px or less, six-dots above
 *   <aha-loader look="eight-dots"></aha-loader>       // the previous look: a ring of eight small dots, a 3.65s loop
 *
 * A branded loading screen shown while a new environment boots — moving from the workspace to the
 * Presentation editor, or from the editor to the Presenting view. It fills its container on a white
 * ground and centres the animated AhaSlides splash at a fixed size (--aha-loader-size, the logo's
 * width, default 112px): a ring of eight brand dots gathers into the centre, the four logo petals
 * bloom out of it with a quarter-turn, hold, then close one by one and throw the dots back out.
 *
 * logo-only drops the dot ring and the bloom: every frame is the finished logo, which holds, then
 * turns once with a gentle shrink and settles upright again (a 2.2s loop), for short and inline loads
 * at 16–48px. Its drawing box is exactly --aha-loader-size, with no min-height. It changes only the
 * splash; the tiles variant ignores it.
 *
 * variant="tiles" keeps the previous look (five <aha-illustration> loader-* tiles cycling). With no
 * attribute, <html data-aha-loader="tiles"> picks the tiles for every loader on the page, read when
 * each loader connects, so an app can switch all of them at one entry point; the attribute wins.
 * Both are honoured only by the aha-loader entry, which loads the illustration catalogue for them.
 * The aha-loader-splash entry has no tiles: it shows the splash whatever variant or <html> says.
 *
 * Hold the screen until the splash has played in full: CYCLE_MS is the length of one full cycle,
 * `await loader.cycleDone` resolves once the element has shown one full cycle since it connected
 * (at once under prefers-reduced-motion, for variant="tiles" and for logo-only), and an
 * `aha-loader-cycle` event (detail.count) fires at each completed cycle. An app that is ready sooner
 * waits on cycleDone before swapping the loader out, so the user never sees a cut-off splash.
 *
 * The full splash plays as separate layers: each petal and dot is its own element moved only by CSS
 * transform and opacity keyframes sampled from the splash timeline, so the browser keeps the motion going
 * while the page's main thread is busy booting an app. Layers cannot blur the petals together as they
 * open, so the finished logo fades in over the last of the bloom instead. engine="svg" restores the
 * previous renderer (one SVG with a goo filter, redrawn every frame from requestAnimationFrame);
 * engine="layers" is the default spelled out. logo-only and the tiles variant ignore engine.
 *
 * look="four-dots" is a look of the same splash: four bigger dots (radius 74.4 against 30, in
 * viewBox units) turning at a constant speed of two dot spacings per loop, on a 4.6s loop (4000ms at 1.15x) that
 * keeps the ring spinning for about a second before it gathers again; the bloom and the flower close are the same. With no attribute, <html data-aha-loader-look="four-dots">
 * picks it for every loader on the page, read when each loader connects; the attribute wins.
 * Both engines draw it; logo-only and the tiles ignore it. look="eight-dots" is the previous default, kept as an explicit opt-out.
 * look="six-dots" is the same on a finer ring: six dots (radius 60) turning one full turn, six dot spacings, per
 * 4.6s loop (4000ms), so it spins twice as fast as four-dots. <html data-aha-loader-look="six-dots"> picks it page-wide.
 * look="sized-dots" is the default (no look attribute, no <html data-aha-loader-look>, or a value that is not a look): it picks between those two by the logo's drawn size: four-dots when --aha-loader-size resolves
 * to 48px or less, six-dots above, re-picked whenever the size crosses 48px; with no size to measure it shows six-dots.
 * element.cycleMs is the cycle length of the look an element shows; CYCLE_MS is the default look's 4000ms
 * (four-dots and six-dots share it); look="eight-dots" alone runs 3652ms.
 *
 * The petal paths are the DS splash logo (logo/thesplash.svg) verbatim. Each element runs one
 * requestAnimationFrame loop, started on connect and cancelled on disconnect, which counts cycles (and
 * draws, for engine="svg" and logo-only); under prefers-reduced-motion it shows the finished logo, still.
 */

const TILES = ['loader-award', 'loader-wand', 'loader-plane', 'loader-ballot', 'loader-chart'];

const SPLASH_PETALS = [
  ['pink', 'M170.733 275.998C278.798 265.243 378.859 323.322 335.099 444.05C314.506 506.19 275.855 581.827 243.31 638.991C215.75 687.389 176.897 762.933 120.57 779.886C47.4014 801.893 13.3568 737.231 38.653 673.946C50.1622 645.147 76.3125 617.797 98.9558 596.777C156.207 543.64 209.364 500.767 267.058 447.815C322.558 396.876 304.327 320.548 218.229 348.597C177.136 361.996 147.118 395.204 100.29 386.241C77.245 381.831 59.1047 363.439 62.4007 338.917C68.3362 294.758 133.204 278.683 170.733 275.998Z'],
  ['purple', 'M450.382 386.525C486.54 382.591 528.879 404.694 561.903 419.06C613.821 441.642 719.681 495.692 751.619 545.435C773.16 578.987 758.736 620.992 723.868 629.865C680.288 637.375 652.573 611.747 625.142 583.886C583.067 541.158 542.425 487.894 502.946 446.124C459.708 404.54 411.899 421.557 428.008 479.843C437.434 513.92 476.519 553.502 451.17 590.608C432.96 617.264 400.896 603.783 387.05 579.1C355.646 523.118 368.986 393.785 450.369 386.525H450.382Z'],
  ['purple', 'M395.401 274.91C359.243 278.844 311.02 252.439 277.995 238.073C226.078 215.492 127.572 164.107 98.4196 118.689C76.8782 85.137 82.5894 39.0804 126.17 31.5704C169.75 24.0603 197.412 51.5244 223.829 78.3561C263.853 119.008 305.44 175.986 347.904 218.444C381.523 254.744 436.591 242.313 420.482 184.027C411.056 149.95 369.615 104.535 398.068 68.6762C418.857 42.4809 447.41 59.2659 459.706 83.1959C490.656 143.426 480.25 265.499 395.414 274.91L395.401 274.91Z'],
  ['pink', 'M513.867 313.624C513.866 313.622 513.869 313.62 513.87 313.622C537.558 338.301 582.265 297.03 606.997 294.547C624.974 292.744 647.013 299.901 646.488 321.974C646.488 358.004 581.094 363.359 554.43 360.693C502.932 355.544 465.718 321.759 484.522 264.702C500.282 216.871 551.389 106.373 589.653 75.139C630.502 41.788 679.136 67.0343 663.298 119.505C651.501 158.567 571.718 215.383 539.267 245.611C522.147 261.559 494.137 291.042 513.863 313.626C513.865 313.628 513.868 313.626 513.867 313.624Z'],
];

const CX = 410, CY = 340;
const T = { MORPH: 0.4, SETTLED: 1.35, EXIT: 2.2, GONE: 3.1 };
const G = { BLOOM: 0.35, EXIT: 2.0, OUT: 0.6 };
const SPEED = 1.15, START = 1.4;
const SPIN_FROM = G.EXIT + 0.4 * (T.GONE - T.EXIT);
const DOT_DIST = 310;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOutCubic = x => 1 - Math.pow(1 - x, 3);
const easeInCubic = x => x * x * x;
const easeInOutCubic = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOutBack = (x, s) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
const xf = (rot, s) => `translate(${CX} ${CY}) rotate(${rot.toFixed(2)}) scale(${s.toFixed(4)}) translate(${-CX} ${-CY})`;

function makeLook(name, ring, dotR, loop, drift) {
  return {
    name, dotR, loop, drift,
    cycleMs: Math.round(loop / SPEED * 1000),
    dots: Array.from({ length: ring }, (_, j) => ({
      tone: j % 2 ? 'purple' : 'pink',
      ang: (j * 360 / ring - 48) * Math.PI / 180,
      emit: G.EXIT + (0.4 + (j % 4) * 0.12) * (T.GONE - T.EXIT),
    })),
  };
}

const SPIN_LEN = 4.2 - SPIN_FROM + 0.5;
const LOOKS = {
  'eight-dots': makeLook('eight-dots', 8, 30, 4.2, t => {
    const u = Math.min(1, ((t - SPIN_FROM + 4.2) % 4.2) / SPIN_LEN);
    return 2 * Math.PI * (0.5 - 0.5 * Math.cos(Math.PI * u));
  }),
  // Two dot spacings per loop, so the alternating colours line up again at the seam.
  'four-dots': makeLook('four-dots', 4, 74.4, 4.6, t => 2 * (2 * Math.PI / 4) / 4.6 * t),
  // One full turn per loop = six dot spacings, an even number, so the colours line up again at the seam.
  'six-dots': makeLook('six-dots', 6, 60, 4.6, t => 2 * Math.PI / 4.6 * t),
};
const DEFAULT_LOOK = LOOKS['six-dots'];
const SIZED_DOTS_MAX = 48;
const sizedLook = size => LOOKS[size > 0 && size <= SIZED_DOTS_MAX ? 'four-dots' : 'six-dots'];

function splashFrame(time, look = DEFAULT_LOOK) {
  const t = (time * SPEED + START) % look.loop;
  const drift = look.drift(t);
  let petals, goo = 0;
  if (t >= G.EXIT) {
    const e = prog(t, G.EXIT, G.EXIT + T.GONE - T.EXIT);
    petals = SPLASH_PETALS.map((_, i) => {
      const k = easeInOutCubic(prog(e, i * 0.12, 0.55 + i * 0.12));
      return xf(35 * k, 1 - k);
    });
  } else {
    const m = t - G.BLOOM + T.MORPH;
    const rot = -70 * (1 - easeOutCubic(prog(m, T.MORPH, T.SETTLED)));
    petals = SPLASH_PETALS.map((_, i) => {
      const kk = prog(m, T.MORPH + i * 0.04, T.SETTLED - 0.12 + i * 0.04);
      return xf(rot, m < T.MORPH ? 0 : easeOutBack(kk, 1.3));
    });
    goo = m < T.MORPH ? 0 : 12 * (1 - easeOutCubic(prog(m, T.MORPH + 0.15, T.SETTLED)));
  }
  const DOT_R = look.dotR;
  const dots = look.dots.map(dot => {
    let d = 0, r = 0;
    if (t < 0.5) {
      const k = prog(t, 0, 0.5);
      d = DOT_DIST * (1 - easeInCubic(k)); r = DOT_R * (1 - prog(k, 0.75, 1));
    } else if (t >= dot.emit) {
      const k = prog(t, dot.emit, dot.emit + G.OUT);
      d = 60 + (DOT_DIST - 60) * easeOutCubic(k); r = DOT_R * easeOutCubic(prog(k, 0, 0.25));
    }
    const a = dot.ang + drift;
    return { cx: CX + Math.cos(a) * d, cy: CY + Math.sin(a) * d, r };
  });
  return { petals, goo, dots };
}

const LOGO_CX = 396, LOGO_CY = 407;
const LOGO = { HOLD: 0.8, TURN: 1.4, DIP: 0.22 };

function logoFrame(time) {
  const t = time % (LOGO.HOLD + LOGO.TURN);
  if (t < LOGO.HOLD) return 'rotate(0)';
  const k = (t - LOGO.HOLD) / LOGO.TURN;
  // The dip keeps the logo's farthest tips inside its square box while it is diagonal.
  const s = 1 - LOGO.DIP * Math.sin(Math.PI * k);
  return `translate(${LOGO_CX} ${LOGO_CY}) rotate(${(360 * easeInOutCubic(k)).toFixed(2)}) scale(${s.toFixed(4)}) translate(${-LOGO_CX} ${-LOGO_CY})`;
}

const LAYER_SAMPLES = 180, VIEW = 1203;
const pct = x => `${(x * 100).toFixed(3)}%`;
const layerCss = new Map();

function layerKeyframes(look, name, values) {
  const cycle = look.cycleMs / 1000;
  const stops = [];
  for (let i = 0; i <= LAYER_SAMPLES; i++) {
    const v = values(splashFrame(cycle * i / LAYER_SAMPLES, look));
    if (stops.length > 1 && stops[stops.length - 1].v === v && stops[stops.length - 2].v === v) stops.pop();
    stops.push({ at: i / LAYER_SAMPLES, v });
  }
  return `@keyframes ${name}{${stops.map(s => `${pct(s.at)}{${s.v}}`).join('')}}`;
}

function layersStyle(look) {
  if (layerCss.has(look)) return layerCss.get(look);
  const CYCLE_MS = look.cycleMs, DOT_R = look.dotR, DOT_BOX = 2 * DOT_R, DOTS = look.dots;
  const petal = i => f => {
    const [, rot, s] = f.petals[i].match(/rotate\(([-\d.]+)\) scale\(([-\d.]+)\)/);
    return `transform:rotate(${rot}deg) scale(${s})`;
  };
  const dot = j => f => {
    const d = f.dots[j];
    const x = (d.cx - CX) / DOT_BOX * 100, y = (d.cy - CY) / DOT_BOX * 100;
    return `transform:translate(${x.toFixed(1)}%,${y.toFixed(1)}%) scale(${(d.r / DOT_R).toFixed(3)})`;
  };
  // The finished logo fades in over the last of the bloom, where the goo used to melt the petals together.
  const logo = f => {
    const finished = f.petals.every(x => x === xf(0, 1));
    return `opacity:${f.goo > 0 ? prog(1 - f.goo / 12, 0.85, 1).toFixed(3) : finished ? 1 : 0}`;
  };
  const frames = [
    ...SPLASH_PETALS.map((_, i) => layerKeyframes(look, `aha-loader-layer-petal-${i}`, petal(i))),
    ...DOTS.map((_, j) => layerKeyframes(look, `aha-loader-layer-dot-${j}`, dot(j))),
    layerKeyframes(look, 'aha-loader-layer-logo', logo),
  ].join('');
  const css = `
  .layers{ position:relative; display:block; flex:none;
    width:calc(var(--aha-loader-size,112px) * 1.5); height:calc(var(--aha-loader-size,112px) * 1.5) }
  .layer{ position:absolute; will-change:transform,opacity;
    animation-duration:${CYCLE_MS}ms; animation-timing-function:linear; animation-iteration-count:infinite }
  .layer-svg{ display:block; inset:0; width:100%; height:100%; overflow:visible }
  .layer-dot{ left:${pct((VIEW - DOT_BOX) / 2 / VIEW)}; top:${pct((VIEW - DOT_BOX) / 2 / VIEW)};
    width:${pct(DOT_BOX / VIEW)}; height:${pct(DOT_BOX / VIEW)}; border-radius:50%; transform:scale(0) }
  .layer-dot.pink{ background:var(--aha-vivid-pink-100,#E70E68) }
  .layer-dot.purple{ background:var(--aha-logo-purple,#6A1EBB) }
  ${SPLASH_PETALS.map((_, i) => `.layer-petal-${i}{ animation-name:aha-loader-layer-petal-${i} }`).join(' ')}
  ${DOTS.map((_, j) => `.layer-dot-${j}{ animation-name:aha-loader-layer-dot-${j} }`).join(' ')}
  .layer-logo{ animation-name:aha-loader-layer-logo }
  ${frames}
  @media (prefers-reduced-motion: reduce){ .layer{ animation:none } }
`;
  layerCss.set(look, css);
  return css;
}

function layersMarkup(look) {
  const view = `${CX - VIEW / 2} ${CY - VIEW / 2} ${VIEW} ${VIEW}`;
  const svg = (cls, paths) =>
    `<svg class="layer layer-svg ${cls}" viewBox="${view}" aria-hidden="true" focusable="false">${paths}</svg>`; // ds-lint-allow: svg (each animated brand logo petal is its own compositor layer, which an <aha-icon> cannot do)
  const petals = SPLASH_PETALS.map(([tone, d], i) => svg(`layer-petal-${i}`, `<path class="petal ${tone}" d="${d}"/>`)).join('');
  const logo = svg('layer-logo', SPLASH_PETALS.map(([tone, d]) => `<path class="${tone}" d="${d}"/>`).join(''));
  const dots = look.dots.map((dot, j) => `<div class="layer layer-dot layer-dot-${j} dot ${dot.tone}"></div>`).join('');
  return `<style>${STYLE}${layersStyle(look)}</style><div class="stage" part="stage">` +
    `<div class="splash layers" part="splash">${petals}${logo}${dots}</div></div>`;
}

let uid = 0;

const STYLE = `
  :host{ display:flex; align-items:center; justify-content:center; box-sizing:border-box;
    width:100%; height:100%; min-height:240px; background:var(--aha-bg-container,var(--aha-white,#FFFFFF));
    font-family:var(--aha-font-product,"Plus Jakarta Sans",sans-serif) }
  .stage{ position:relative; display:flex; align-items:center; justify-content:center;
    width:100%; height:100% }
  /* The viewBox is 1.5 logo widths, so the svg is 1.5 × --aha-loader-size and the logo itself is
     exactly --aha-loader-size wide, with room for the dot ring and the bloom's overshoot. */
  .splash{ display:block; flex:none; overflow:visible;
    width:calc(var(--aha-loader-size,112px) * 1.5); height:calc(var(--aha-loader-size,112px) * 1.5) }
  :host([logo-only][data-variant="splash"]){ min-height:0 }
  .logo-only{ display:block; flex:none; overflow:visible;
    width:var(--aha-loader-size,112px); height:var(--aha-loader-size,112px) }
  .pink{ fill:var(--aha-vivid-pink-100,#E70E68) }
  .purple{ fill:var(--aha-logo-purple,#6A1EBB) }
  /* Absolute with no offsets keeps each tile at its flex-centred static position, so all five
     stack dead-centre; the keyframe then slides them from there. */
  .icon-card{ position:absolute; display:flex; align-items:center; justify-content:center;
    width:120px; height:120px; border-radius:var(--aha-radius-xl,16px);
    background:var(--aha-bg-container,#FFFFFF); opacity:0;
    animation:aha-loader-soft-flow var(--aha-loader-duration,7.5s) var(--aha-ease-in-out,ease) infinite;
    will-change:transform,opacity,filter }
  .card-1{ animation-delay:0s }
  .card-2{ animation-delay:1.5s }
  .card-3{ animation-delay:3s }
  .card-4{ animation-delay:4.5s }
  .card-5{ animation-delay:6s }

  @keyframes aha-loader-soft-flow{
    0%{ opacity:0; transform:translateX(20px) scale(.9); filter:blur(4px) }
    5%{ opacity:1; transform:translateX(0) scale(1); filter:blur(0) }
    15%{ opacity:1; transform:translateX(0) scale(1); filter:blur(0) }
    20%{ opacity:0; transform:translateX(-20px) scale(.95); filter:blur(4px) }
    100%{ opacity:0; transform:translateX(-20px) scale(.95) }
  }

  @media (prefers-reduced-motion: reduce){
    .icon-card{ animation:none; opacity:0 }
    .card-1{ opacity:1 }
  }
`;

const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const CYCLE_MS = DEFAULT_LOOK.cycleMs;

let warnedTilesUnavailable = false;

export class AhaLoaderCore extends HTMLElement {
  static get CYCLE_MS() { return CYCLE_MS; }
  static get _drawsTiles() { return false; }
  static get observedAttributes() { return ['label', 'variant', 'logo-only', 'engine', 'look']; }
  connectedCallback() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this._render();
    this._syncA11y();
  }
  disconnectedCallback() { this._stop(); this._unwatchSize(); }
  get cycleDone() {
    if (!this._cyclePromise) this._cyclePromise = new Promise(resolve => { this._cycleResolve = resolve; });
    return this._cyclePromise;
  }
  _armCycle() {
    if (this._cycleOpen) return;
    if (this._cycleResolve === null) this._cyclePromise = null;
    this.cycleDone;
    this._cycleOpen = true;
  }
  _finishCycle() {
    this.cycleDone;
    if (this._cycleResolve) this._cycleResolve();
    this._cycleResolve = null;
    this._cycleOpen = false;
  }
  attributeChangedCallback(name) {
    if (!this.shadowRoot || !this.isConnected) return;
    if (name === 'variant' || name === 'logo-only' || name === 'engine' || name === 'look') this._render();
    else this._syncA11y();
  }
  _asksForTiles() {
    const own = this.getAttribute('variant');
    if (own) return own === 'tiles';
    const page = typeof document !== 'undefined' && document.documentElement && document.documentElement.dataset
      ? document.documentElement.dataset.ahaLoader : '';
    return page === 'tiles';
  }
  _lookKey() {
    const own = this.getAttribute('look');
    const page = typeof document !== 'undefined' && document.documentElement && document.documentElement.dataset
      ? document.documentElement.dataset.ahaLoaderLook : '';
    const key = own || page;
    return Object.prototype.hasOwnProperty.call(LOOKS, key) ? key : 'sized-dots';
  }
  _look() {
    const key = this._lookKey();
    return key === 'sized-dots' ? sizedLook(this._logoSize()) : LOOKS[key];
  }
  // The computed width, not the layout box: it ignores transforms and resolves min()/calc() even while hidden.
  _logoSize() {
    const root = this.shadowRoot;
    if (!root || typeof getComputedStyle !== 'function') return 0;
    const splash = root.querySelector('.splash');
    if (splash) return (parseFloat(getComputedStyle(splash).width) || 0) / 1.5;
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;height:0;width:var(--aha-loader-size,112px)';
    root.appendChild(probe);
    const size = parseFloat(getComputedStyle(probe).width) || 0;
    probe.remove();
    return size;
  }
  _watchSize() {
    if (this._sizeObserver || this._lookKey() !== 'sized-dots' || typeof ResizeObserver !== 'function') return;
    const splash = this.shadowRoot.querySelector('.splash');
    if (!splash) return;
    this._sizeObserver = new ResizeObserver(() => {
      // Re-rendering inside the observer callback would observe a new node mid-delivery (a "loop" error).
      requestAnimationFrame(() => { if (this.isConnected && this._lookKey() === 'sized-dots' && this._look() !== this._shownLook) this._render(); });
    });
    this._sizeObserver.observe(splash);
  }
  _unwatchSize() {
    if (this._sizeObserver) this._sizeObserver.disconnect();
    this._sizeObserver = null;
  }
  get cycleMs() { return (this._shownLook || DEFAULT_LOOK).cycleMs; }
  get variant() {
    if (!this._asksForTiles()) return 'splash';
    if (this.constructor._drawsTiles) return 'tiles';
    if (!warnedTilesUnavailable) {
      warnedTilesUnavailable = true;
      console.warn('<aha-loader>: the tiles look needs @ahaslides-product/design/aha-loader; aha-loader-splash shows the splash only');
    }
    return 'splash';
  }
  _loadTileArt() {}
  _syncA11y() {
    // A loading screen is a live status region, not an interactive control.
    this.setAttribute('role', 'status');
    this.setAttribute('aria-live', 'polite');
    this.setAttribute('aria-label', this.getAttribute('label') || 'Loading');
  }
  _render() {
    const variant = this.variant;
    const logoOnly = variant === 'splash' && this.hasAttribute('logo-only');
    const engine = variant === 'splash' && !logoOnly && this.getAttribute('engine') !== 'svg' ? 'layers' : 'svg';
    const look = this._look();
    if (this._variant === variant && this._logoOnly === logoOnly && this._engine === engine && this._shownLook === look && this.shadowRoot.firstChild) { this._start(); this._watchSize(); return; }
    this._stop();
    this._unwatchSize();
    this._variant = variant;
    this._logoOnly = logoOnly;
    this._engine = engine;
    this._shownLook = look;
    this._splash = null;
    this._logo = null;
    this.setAttribute('data-variant', variant);
    if (variant === 'tiles') {
      this._loadTileArt();
      const cards = TILES.map((name, i) =>
        `<div class="icon-card card-${i + 1}" part="tile">` +
          `<aha-illustration name="${name}" size="96" decorative></aha-illustration>` +
        `</div>`).join('');
      this.shadowRoot.innerHTML = `<style>${STYLE}</style><div class="stage" part="stage">${cards}</div>`;
      this._finishCycle();
      return;
    }
    if (logoOnly) {
      const paths = SPLASH_PETALS.map(([tone, d]) => `<path class="petal ${tone}" d="${d}"/>`).join('');
      this.shadowRoot.innerHTML = `<style>${STYLE}</style><div class="stage" part="stage">` +
        `<svg class="logo-only" part="splash" viewBox="${LOGO_CX - 401} ${LOGO_CY - 401} 802 802" aria-hidden="true" focusable="false">` + // ds-lint-allow: svg (the animated brand logo: the petal group is transformed per frame, which an <aha-icon> cannot do)
          `<g class="logo">${paths}</g>` +
        `</svg></div>`;
      this._logo = this.shadowRoot.querySelector('.logo');
      this._draw(0);
      this._start();
      return;
    }
    if (engine === 'layers') {
      this.shadowRoot.innerHTML = layersMarkup(look);
      this._start();
      this._watchSize();
      return;
    }
    const goo = `aha-loader-goo-${uid++}`;
    const petals = SPLASH_PETALS.map(([tone, d]) => `<path class="petal ${tone}" d="${d}"/>`).join('');
    const dots = look.dots.map(dot => `<circle class="dot ${dot.tone}" cx="${CX}" cy="${CY}" r="0"/>`).join('');
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><div class="stage" part="stage">` +
      `<svg class="splash" part="splash" viewBox="${CX - 601.5} ${CY - 601.5} 1203 1203" aria-hidden="true" focusable="false">` + // ds-lint-allow: svg (the animated brand splash: each logo petal and dot is transformed per frame, which an <aha-icon> cannot do)
        `<defs><filter id="${goo}" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB">` +
          `<feGaussianBlur class="goo-blur" in="SourceGraphic" stdDeviation="0" result="b"/>` +
          `<feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="g"/>` +
          `<feComposite in="SourceGraphic" in2="g" operator="atop"/>` +
        `</filter></defs>` +
        `<g class="liquid">${petals}</g><g class="dots">${dots}</g>` +
      `</svg></div>`;
    const root = this.shadowRoot;
    this._splash = {
      goo, blur: root.querySelector('.goo-blur'), liquid: root.querySelector('.liquid'),
      petals: [...root.querySelectorAll('.petal')], dots: [...root.querySelectorAll('.dot')],
    };
    this._draw(0);
    this._start();
    this._watchSize();
  }
  _draw(time) {
    if (this._logo) { this._logo.setAttribute('transform', logoFrame(time)); return; }
    const s = this._splash; if (!s) return;
    const f = splashFrame(time, this._shownLook);
    s.petals.forEach((p, i) => p.setAttribute('transform', f.petals[i]));
    s.dots.forEach((c, i) => {
      const d = f.dots[i];
      c.setAttribute('cx', d.cx.toFixed(1)); c.setAttribute('cy', d.cy.toFixed(1)); c.setAttribute('r', d.r.toFixed(2));
    });
    s.blur.setAttribute('stdDeviation', f.goo.toFixed(2));
    if (f.goo > 0.2) s.liquid.setAttribute('filter', `url(#${s.goo})`);
    else s.liquid.removeAttribute('filter');
  }
  _start() {
    if (this._frame) return;
    if (this._variant !== 'splash' || this._logoOnly || reducedMotion() || typeof requestAnimationFrame !== 'function') {
      this._finishCycle();
      if (this._variant !== 'splash' || reducedMotion() || typeof requestAnimationFrame !== 'function') return;
    } else this._armCycle();
    const t0 = performance.now();
    let cycles = 0;
    const tick = now => {
      const frame = this._frame;
      const elapsed = (now - t0) / 1000;
      this._draw(elapsed);
      if (!this._logoOnly) {
        const done = Math.floor(elapsed * SPEED / this._shownLook.loop);
        while (cycles < done) {
          cycles++;
          if (cycles === 1) this._finishCycle();
          if (typeof CustomEvent === 'function') this.dispatchEvent(new CustomEvent('aha-loader-cycle', { detail: { count: cycles }, bubbles: true, composed: true }));
        }
        if (this._frame !== frame) return;
      }
      this._frame = requestAnimationFrame(tick);
    };
    this._frame = requestAnimationFrame(tick);
  }
  _stop() {
    if (this._frame) cancelAnimationFrame(this._frame);
    this._frame = 0;
  }
}

