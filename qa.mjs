#!/usr/bin/env node
/**
 * QA loop for the generated design system.
 *  - Static assertions on the generated files (structure + feeds).
 *  - A bounded headless SCREENSHOT render of each page (can't hang) — proves it mounts.
 *  - CONTRACT CONFORMANCE: measures the REAL rendered UI (getComputedStyle via headless
 *    CDP, cdp.mjs) against each contract's `conformance` block. For composites this asserts
 *    BOTH framework tiers hit the contract AND match each other (parity) — the real gate.
 *  - INTERACTIVE STATES: state-check.mjs forces :hover, :focus-visible and :active on every control of
 *    every built page and fails text contrast, an off-list colour, or a focus indicator nobody can see.
 *  - OVERLAY CLIP (OVERLAY-09): opens every <aha-tooltip> and <aha-popover> on every built page, and
 *    fails any overlay its panel or the viewport cuts off (lib/overlay-clip.js, shared with
 *    screen-lint.mjs --measure).
 * Prints a PASS/FAIL scorecard; exits non-zero on any FAIL.
 */
import { readdirSync, readFileSync, existsSync, statSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluateInPage, resolveChrome, retryOnReadyTimeout } from './cdp.mjs';
import { builtPages, checkPages, formatFinding } from './state-check.mjs';
import { overlayClipProbe, formatOverlayClip } from './lib/overlay-clip.js';

const root = dirname(fileURLToPath(import.meta.url));
const DIST = join(root, 'dist');
const CDIR = join(root, 'contracts');
const CHROME = resolveChrome();
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : '');

function screenshotBytes(file, tag) {
  const out = `/tmp/aha-qa-${tag}.png`;
  try { rmSync(out, { force: true }); } catch {}
  try {
    execFileSync(CHROME, [
      '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
      '--virtual-time-budget=12000', `--user-data-dir=/tmp/aha-qa-prof-${tag}`,
      '--window-size=1200,1400', `--screenshot=${out}`, 'file://' + file,
    ], { stdio: 'ignore', timeout: 45000 });   // hard 45s cap — cannot hang
  } catch {}
  return existsSync(out) ? statSync(out).size : 0;
}

/* Measure the rendered UI against a contract.conformance block.
   Composites point at a hidden dual-tier harness (_conformance.html) since the doc page shows
   a single UI; leaf measures the doc page directly. */
const docPageOf = (slug) => (contracts[slug] && contracts[slug].docPage) || join((contracts[slug] && contracts[slug].mergedInto) || slug, 'index.html');
async function runConformance(slug, conf, harness) {
  const file = 'file://' + (harness ? join(DIST, slug, '_conformance.html') : join(DIST, docPageOf(slug)));
  // Normalise a colour to a canonical rgba() tuple so equivalent forms compare equal. Chrome
  // serialises color-mix() as `color(srgb …)`, not rgba(), so a raw string compare falsely fails an
  // rgba/hex `expect` — the drift that passed the local static gate and only surfaced in CI qa.
  const canon = (s) => {
    const t = String(s).trim(); let m;
    if ((m = t.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)/i))) {
      const c = x => Math.round(parseFloat(x) * 255), a = m[4] != null ? +parseFloat(m[4]).toFixed(3) : 1;
      return `rgba(${c(m[1])},${c(m[2])},${c(m[3])},${a})`;
    }
    if ((m = t.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+%?))?\s*\)/i))) {
      const a = m[4] == null ? 1 : (String(m[4]).endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]));
      return `rgba(${+m[1]},${+m[2]},${+m[3]},${+a.toFixed(3)})`;
    }
    if ((m = t.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i))) {
      let h = m[1]; if (h.length === 3) h = [...h].map(c => c + c).join(''); const n = parseInt(h, 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},1)`;
    }
    return t;
  };
  const px = (s) => parseFloat(String(s));
  // A key fails if it doesn't equal the expected (colour-normalised) OR exceeds an optional
  // `expectMax` upper bound. `expectMax` guards the "compact control rendered too tall" class — a
  // single-line OptionRow row ballooning to two lines — without pinning a brittle exact pixel height.
  const bad = (v) => {
    const keys = new Set([...Object.keys(conf.expect || {}), ...Object.keys(conf.expectMax || {})]);
    return [...keys].filter(k => {
      if (conf.expect && k in conf.expect && canon(v[k]) !== canon(conf.expect[k])) return true;
      if (conf.expectMax && k in conf.expectMax && !(px(v[k]) <= px(conf.expectMax[k]))) return true;
      return false;
    });
  };
  const detail = (v, keys) => keys.map(k => `${k}=${v[k]} want ${conf.expect && k in conf.expect ? conf.expect[k] : '≤' + conf.expectMax[k]}`).join(', ');
  if (conf.roots) {
    const expr = `(function(){var measure=(${conf.measure});var roots=${JSON.stringify(conf.roots)};var out={};roots.forEach(function(r){out[r]=measure(r);});return out;})()`;
    const res = await retryOnReadyTimeout(() => evaluateInPage(file, expr, { readyExpr: conf.ready, timeout: 45000 }), `conformance ${slug}`);
    const perRoot = conf.roots.map(r => ({ root: r, bad: bad(res[r] || {}), v: res[r] || {} }));
    const keys = Object.keys(conf.expect);
    const parity = keys.every(k => new Set(conf.roots.map(r => String((res[r] || {})[k]))).size === 1);
    return { roots: true, perRoot, parity, detail };
  }
  const res = await retryOnReadyTimeout(() => evaluateInPage(file, conf.measure, { readyExpr: conf.ready, timeout: 45000 }), `conformance ${slug}`);
  return { roots: false, bad: bad(res), res, detail };
}

const results = [];
const chk = (list, name, cond, note = '') => list.push([name, !!cond, cond ? '' : note]);

/* ---- global feeds ---- */
const g = [];
chk(g, 'variables.css has canonical tokens', /--aha-color-primary:#E70E68/i.test(read(join(DIST,'variables.css'))) && /--aha-radius-default:8px/.test(read(join(DIST,'variables.css'))));
chk(g, 'variables.css clean (no Google Fonts / no Inter)', !/googleapis|\bInter\b/.test(read(join(DIST,'variables.css'))));
chk(g, 'design.md carries brand + architecture', /#E70E68/.test(read(join(DIST,'design.md'))) && /Leaf primitives/.test(read(join(DIST,'design.md'))));
{ const dm = read(join(DIST,'design.md'));
  chk(g, 'design.md carries full palette (palette + semantic tables)',
    /Colour — the palette/.test(dm) && /--aha-btn-encourage-bg/.test(dm) && /--aha-logo-purple/.test(dm) && /`100`/.test(dm)); }
chk(g, 'index.html present', read(join(DIST,'index.html')).length > 400);
chk(g, 'llms.txt lists Checkbox + Table', /Checkbox/.test(read(join(DIST,'llms.txt'))) && /Table/.test(read(join(DIST,'llms.txt'))));
chk(g, 'llms-full.txt non-empty', read(join(DIST,'llms-full.txt')).length > 400);
{ const cp = read(join(DIST,'foundations','colour.html'));
  chk(g, 'foundations/colour.html styled in shell', /class="doc-nav"/.test(cp) && /--aha-color-primary:#E70E68/i.test(cp) && />Palette<\/h2>/.test(cp)); }
{ const fp = read(join(DIST,'feeds','llms-txt.html'));
  chk(g, 'feed pages: in-shell + raw content in code wrapper', /class="doc-nav"/.test(fp) && /class="code-panel feed"/.test(fp) && /Checkbox/.test(fp)); }
results.push({ slug: '(global feeds)', checks: g });

/* ---- icon library (registry + runtime + gallery + feeds) ---- */
{ const il = [];
  const regjs = read(join(DIST,'icons','registry.js'));
  const nreg = (regjs.match(/"family"/g) || []).length;
  chk(il, 'registry.js defines window.AHA_ICONS with the full set', /window\.AHA_ICONS=/.test(regjs) && nreg > 200, `only ${nreg} icons`);
  chk(il, 'aha-icon.js runtime present', /customElements\.define\('aha-icon'/.test(read(join(DIST,'icons','aha-icon.js'))));
  const gal = read(join(DIST,'icons','index.html'));
  chk(il, 'gallery page: in-shell + search + glyph cells', /class="doc-nav"/.test(gal) && /id="icon-search"/.test(gal) && /<aha-icon /.test(gal) && /registry\.js/.test(gal));
  let ia = null; try { ia = JSON.parse(read(join(DIST,'icons.agent.json'))); } catch {}
  chk(il, 'icons.agent.json valid + carries names', ia && Array.isArray(ia.names) && ia.names.length > 200 && ia.names.includes('system-bell'));
  const ill = read(join(DIST,'icons.llms.txt'));
  chk(il, 'icons.llms.txt lists names by family', /system-bell/.test(ill) && /## system/.test(ill) && /call by name/i.test(ill));
  const gbytes = screenshotBytes(join(DIST,'icons','index.html'), 'icons-gallery');
  chk(il, `gallery renders (screenshot ${(gbytes/1024|0)}KB > 40KB)`, gbytes > 40000);
  /* the glyphs actually draw (registry loaded → shadow svg present in a gallery cell) */
  try {
    const drew = await evaluateInPage('file://' + join(DIST,'icons','index.html'),
      "(function(){var el=document.querySelector('.ic aha-icon');return !!(el&&el.shadowRoot&&el.shadowRoot.querySelector('svg path'));})()",
      { readyExpr: "!!(window.AHA_ICONS && document.querySelector('.ic aha-icon') && document.querySelector('.ic aha-icon').shadowRoot && document.querySelector('.ic aha-icon').shadowRoot.querySelector('svg'))", timeout: 45000 });
    chk(il, 'gallery glyphs render from the registry (shadow svg)', !!drew);
  } catch (e) { chk(il, 'gallery glyphs render from the registry (shadow svg)', false, e.message); }
  results.push({ slug: '(icon library)', checks: il });
}

/* ---- contracts (tier + conformance) ---- */
const contracts = {};
for (const f of readdirSync(CDIR).filter(f => f.endsWith('.json'))) { const j = JSON.parse(readFileSync(join(CDIR, f), 'utf8')); contracts[j.slug] = j; }

/* ---- interactive states — measured for every built page up front, a few pages at a time ---- */
const statePages = builtPages();
const stateResults = await checkPages(statePages);
const stateCheck = (list, slug) => {
  const result = stateResults[slug];
  const name = 'interactive states: contrast, colour list and focus in rest / hover / focus / active';
  if (!result) return;
  if (result.error) return chk(list, name, false, result.error);
  chk(list, `${name}${result.known.length ? ` (${result.known.length} known in state-check.baseline.json)` : ''}`, result.fresh.length === 0 && result.resolved.length === 0,
    [result.fresh.slice(0, 4).map(formatFinding).join(' | ') + (result.fresh.length > 4 ? ` | +${result.fresh.length - 4} more — node state-check.mjs ${slug}` : ''),
      result.resolved.length ? `${result.resolved.length} baseline entr${result.resolved.length === 1 ? 'y is' : 'ies are'} fixed: run node state-check.mjs --update-baseline (${result.resolved.slice(0, 2).join(' | ')})` : ''].filter(Boolean).join(' | '));
};

/* ---- overlay clip — every built page, a few at a time ---- */
const PAGE_SETTLED = "document.readyState==='complete'&&(!document.getElementById('react-root')||document.getElementById('react-root').childElementCount>0)";
const overlayResults = {};
{ let next = 0;
  const worker = async () => {
    while (next < statePages.length) {
      const slug = statePages[next++];
      try { overlayResults[slug] = await evaluateInPage('file://' + join(DIST, slug, 'index.html'), overlayClipProbe, { readyExpr: PAGE_SETTLED, timeout: 60000 }); }
      catch (error) { overlayResults[slug] = { error: error.message }; }
    }
  };
  await Promise.all(Array.from({ length: Number(process.env.STATE_CHECK_JOBS || 3) }, worker));
}
const overlayCheck = (list, slug) => {
  const result = overlayResults[slug];
  if (!result) return;
  const name = `overlays never clipped by their panel or the viewport${result.checked ? ` (${result.checked} opened)` : ''}`;
  if (result.error) return chk(list, name, false, result.error);
  chk(list, name, result.findings.length === 0, result.findings.slice(0, 4).map(formatOverlayClip).join(' | ') + (result.findings.length > 4 ? ` | +${result.findings.length - 4} more` : ''));
};

/* ---- per component ---- */
const NON_COMPONENT_DIRS = new Set(['feeds', 'fonts', 'icons', 'guidelines', 'foundations', 'lib', 'landing', 'marketing', 'settings', 'audience', 'canvas', 'deck-tokens', 'course-theme', 'charts', 'logo', 'brand', 'marketing-assets', 'backgrounds', 'get-started']);  // generated support dirs, not components (guidelines are prose composition guides gated by standards.mjs; foundations are token pages; lib is the shipped component modules copied in for previews; landing holds only redirect stubs; marketing is framework-free HTML+CSS sections, not product components; settings is the consolidated Settings group hub, composed from the guideline + settings-list contract; audience is a first-class area page, not a product component; canvas is the Canvas Library area page, likewise)
const slugs = readdirSync(DIST, { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith('.') && !NON_COMPONENT_DIRS.has(d.name)).map(d => d.name);
for (const slug of slugs) {
  const c = [];
  const ct = contracts[slug];
  const isLeaf = ct && /leaf/.test(ct.tier || '');
  const html = read(join(DIST, docPageOf(slug)));
  const md = read(join(DIST, slug, `${slug}.md`));
  let aj = null; try { aj = JSON.parse(read(join(DIST, slug, `${slug}.agent.json`))); } catch {}

  chk(c, 'md feed non-empty', md.length > 150);
  chk(c, 'agent.json valid', !!aj);
  chk(c, 'agent.json ≥2 snippets', aj && Object.keys(aj.snippets||{}).length >= 2);
  chk(c, 'agent.json has props', aj && (aj.props||[]).length > 0);
  chk(c, 'agent.json carries opinion + surfaces', aj && aj.opinion && Array.isArray(aj.surfaces) && aj.surfaces.length > 0);
  chk(c, 'page: generated banner', /generated from contracts/.test(html));
  chk(c, 'page: single rendered UI (no stacked framework versions)', (/<aha-/.test(html) || /id="react-root"/.test(html)) && !(/id="react-root"/.test(html) && /id="vue-root"/.test(html)));
  chk(c, 'page: code widget (tabs + copy)', /class="tab /.test(html) && /class="copy"/.test(html));
  chk(c, 'page: no hardcoded google fonts / Inter', !/googleapis|\bInter\b/.test(html));

  const bytes = screenshotBytes(join(DIST, docPageOf(slug)), slug);
  chk(c, `page renders (screenshot ${(bytes/1024|0)}KB > 30KB)`, bytes > 30000);

  /* the visible doc demo must actually mount (harness conformance below measures a
     separate file, so this guards against a blank demo on the page the user reads) */
  if (ct && ct.conformancePart && ct.conformance && ct.conformance.docReady) {
    try {
      const ok = await evaluateInPage('file://' + join(DIST, docPageOf(slug)), ct.conformance.docReady, { readyExpr: ct.conformance.docReady, timeout: 45000 });
      chk(c, 'doc page demo mounts (single UI renders)', !!ok);
    } catch (e) { chk(c, 'doc page demo mounts (single UI renders)', false, e.message); }
  }

  /* the real gate — measured rendered UI vs the contract */
  if (ct && ct.conformance) {
    try {
      const r = await runConformance(slug, ct.conformance, ct.conformancePart);
      if (r.roots) {
        for (const pr of r.perRoot) chk(c, `contract conformance ${pr.root}`, pr.bad.length === 0, r.detail(pr.v, pr.bad));
        chk(c, 'React ≡ Vue render parity', r.parity, 'rendered values differ across frameworks');
      } else {
        chk(c, 'contract conformance (rendered UI matches spec)', r.bad.length === 0, r.detail(r.res, r.bad));
      }
    } catch (e) {
      chk(c, 'contract conformance (rendered UI matches spec)', false, e.message);
    }
  } else {
    chk(c, 'contract has a conformance block', false, 'no conformance in contract — gate is blind to the rendered UI');
  }
  stateCheck(c, slug);
  overlayCheck(c, slug);
  results.push({ slug, checks: c });
}
{ const sitePages = [];
  for (const slug of statePages.filter(page => NON_COMPONENT_DIRS.has(page))) { const checks = []; stateCheck(checks, slug); sitePages.push(...checks.map(([name, ok, note]) => [`${slug} — ${name}`, ok, note])); }
  results.push({ slug: '(site pages — interactive states)', checks: sitePages });
  const siteOverlays = [];
  for (const slug of statePages.filter(page => NON_COMPONENT_DIRS.has(page))) { const checks = []; overlayCheck(checks, slug); siteOverlays.push(...checks.map(([name, ok, note]) => [`${slug} — ${name}`, ok, note])); }
  results.push({ slug: '(site pages — overlay clip)', checks: siteOverlays }); }

/* ---- report ---- */
let pass = 0, fail = 0;
console.log('\n=== AhaSlides DS — QA scorecard ===\n');
for (const r of results) {
  const ok = r.checks.every(x => x[1]);
  ok ? pass++ : fail++;
  console.log(`${ok ? '✓' : '✗'} ${r.slug}`);
  for (const [n, v, note] of r.checks) console.log(`      ${v ? '·' : '✗ FAIL:'} ${n}${!v && note ? `  [${note}]` : ''}`);
}
console.log(`\n${pass} group(s) pass / ${fail} fail\n`);
process.exit(fail ? 1 : 0);
