/*
 * screen-lint.mjs — the MECHANICAL composition gate.
 *
 * The mechanical twin of DESIGN-LANGUAGE-JUDGE.md. The judge is an LLM critique of a whole screen;
 * this catches the ZERO-INTERPRETATION subset of the design language statically, so it can hard-fail
 * in CI without a model in the loop. It runs on a CONSUMER SCREEN (a page/view/slide built by
 * reusing this DS) — the DS ships it so every consumer runs the same checker in their own CI, the
 * same way the DS ships the components. Not a substitute for the judge: contrast in the token world,
 * "is this calm", copy quality, right-instrument — none of that is statically decidable and stays
 * the judge's job. This gate only asserts the things a machine can prove.
 *
 * USAGE
 *   node screen-lint.mjs --surface=product  <file ...>
 *   node screen-lint.mjs --surface=canvas   <file ...>      # a slide type's presenter stage
 *   node screen-lint.mjs --surface=audience <file ...>      # a slide type's audience phone
 *   node screen-lint.mjs --surface=settings <file ...>      # a slide type's settings panel (lib/settings.js only)
 *   node screen-lint.mjs --surface=website  <file ...>      # a whole website page of Marketing sections
 *   node screen-lint.mjs --surface=website --measure <file ...>   # W8: render at 375/768/1440, fail on horizontal scroll (needs Chrome)
 *   node screen-lint.mjs --surface=product --measure <file ...>   # any surface: render at 360/768/1440, fail on horizontal scroll
 *                                                                # and on overlay-clip (OVERLAY-09): every <aha-tooltip> and <aha-popover>
 *                                                                # is opened, and it and any shown [role=tooltip] must paint whole inside
 *                                                                # every clipping ancestor (shadow roots included) and the viewport
 *                                                                # and on focus-ring-clip (OVERLAY-10): every reachable control is focused
 *                                                                # and its ring must paint whole inside its overflow containers
 *   node screen-lint.mjs --self-test                       # dogfood: run over this repo's snippets
 *
 * --surface is REQUIRED and mirrors the judge's J0: you cannot grade a screen without first routing
 * its world. Product UI = fixed violet-on-white; Canvas/Audience = colour/font read from the deck at
 * runtime, so ANY hardcoded colour there is a defect. Both slide surfaces also hard-fail a hand-made
 * control (a raw <button>, size="xl", sizing through ::part or inline style, a <kbd> key chip inside
 * <aha-button>); only the canvas carries the 16px and viewport-unit font rules. Settings is product UI
 * (the product raw-hex and font-weight checks run) plus four hard rules: no raw <button>/<input>/<select>/<textarea>/role="switch",
 * no <aha-*> tag lib/settings.js does not register (the list comes from lib/settings-elements.js),
 * no size="small"/"sm"/"large"/"lg" on a settings field (input, counted input/textarea, number with unit, select), and
 * no maxlength on <aha-input> (a capped field is <aha-counted-input>, counter inside the field).
 * Every surface hard-fails hand-rolled-button (lib/screen-lint-button.js): CSS that draws its own button
 * (a button / btn / cta class, <button>, [role=button] or link given a fill and a button shape, or
 * state fills) and any restyle of <aha-button> (colour, fill, border, shadow, size, state rules,
 * ::part, a --aha-button-* token). Only layout may be set on <aha-button>.
 * Every surface hard-fails three colour and icon rules (lib/screen-lint-status-hue.js): status-hue-class (a text-red-*,
 * bg-green-*, border-yellow-*, text-danger or similar utility class; red and green next to a correct or wrong answer
 * are left to the answer-colour rules), foreign-icon-library (<font-awesome-icon>, fa fa-*, zmdi, material-icons and
 * other icon libraries) and brand-logo-colour (a logo/original/ file outside the sign-in or listing pattern in the Icon library's brand note, or the
 * kit's icon-maintain-color, colour rule 2.6).
 * Every surface also hard-fails alert-button-link: an <aha-button> inside an <aha-alert> or <aha-info-box> message (a link there is a plain <a href>; only slot="action" takes a button).
 * Every surface but canvas hard-fails tooltip-size (lib/screen-lint-control-size.js): a literal size="lg" on <aha-tooltip> or any tag
 * whose name contains tooltip (a wrapper that passes it through); lg is the canvas tooltip. --surface=product also warns
 * button-size-unset: an <aha-button> (or a DesignSystemButton / ds-button wrapper) with no size inside a header or toolbar
 * row, in a file whose other buttons set a size, or icon-only (header and toolbar actions are size="md", app-shell C7).
 * --surface=product also hard-fails stat-tile-accent: a second <aha-stat-tile look="accent"> in one file (the accent look is the emphasis look, at most one per screen, colour rules 3.7 and 6.8).
 *
 * A complete standalone HTML page (it has a doctype, <html> or <head>: a report or dashboard page, a demo)
 * gets three more hard rules (lib/screen-lint-document.js). ds-not-loaded, on every surface: a page that styles
 * itself but never loads the DS (no tokens.css, variables.css, all.js or other lib/ file from the AhaSlides CDN,
 * jsDelivr or @ahaslides-product/design, and no var(--aha-…)); the finding sits on the <head> line and names the
 * report-images guideline and the two AhaSlides CDN head lines (…/ahaslides-design/latest/lib/tokens.css and
 * lib/all.js). A page with a local script or stylesheet entry, an app shell (an empty #app or #root mount, a
 * build template) and an email are skipped, since their DS arrives from a bundle or cannot arrive at all.
 * Off the slide surfaces, two more: custom-property-hex, raw hex declared as a custom property that is not an
 * --aha-* token (--ink: #1d1d1f; the raw-hex rule never reads custom properties, so a private palette passed it),
 * in group hex; and off-ds-font, a font-family or font shorthand that names a family without Plus Jakarta Sans
 * (a system stack, Inter, Roboto; var(--aha-font-product), monospace and @font-face are fine), in group font.
 * A snippet or component file is not a standalone page and is never checked by these three.
 *
 * UX writing: on every surface, four hard rules read the user-visible UI strings only (HTML text nodes,
 * the title, aria-label, aria-description, placeholder, alt, label and heading attributes, and string literals
 * under UI-text keys in scripts; never comments, CSS, URLs, identifiers, <code>, <pre> or <kbd>):
 * no-dash-punctuation (UXW-8: no em or en dash), vague-error-copy (UXW-2: no "Something went wrong",
 * "An error occurred", "Oops", "Unexpected error", "Some items could not be loaded") and
 * title-case-slide-name (UXW-1: "Multiple choice", not "Multiple Choice"; same for Word cloud, Open-ended,
 * Spinner wheel, Rating scale) and retired-wording (the old product descriptions in brand/voice-rules.json
 * section 14, such as "interactive presentation software" and "sleepy meetings"). Allow them as a group with ds-lint-allow: copy (why).
 *
 * Website is product UI (the product raw-hex, font-weight and responsive checks run, without the product-only
 * region heuristics) with three differences: the min-width breakpoints the shipped Marketing sections use
 * (lib/marketing-breakpoints.js, generated from marketing/*.json) are accepted inside @container/@media
 * conditions while any other min-width stays a min-width-trap; a second <h1> hard-fails (multiple-h1); and an
 * <img> without alt hard-fails (img-no-alt).
 *
 * audience-field-size (hard): on the audience surface, and on any file named self-paced-view.* whatever its
 * surface, an aha-input, aha-counted-input, aha-counted-textarea, aha-select or aha-autocomplete without a literal
 * size lg/large fails; a size that is a variable or spread is skipped. Group `size` keeps another size on a developer request.
 *
 * Escape hatch (auditable, greppable, per-line): name the rule(s) AND give a reason —
 *   ...  <!-- ds-lint-allow: hex,radius (why) -->     or     /* ds-lint-allow: hex (why) *​/
 * It silences only the named rules on that line. A bare `ds-lint-allow` suppresses nothing and is
 * reported as a warning. The min-size rules (canvas-tiny-font, audience-button-size) are build
 * defaults; group `size` silences them only when the reason names the slide-type developer's ask:
 *   /* ds-lint-allow: size (developer request: <their words>) *​/
 *
 * Programmatic use (pure, no fs/process — Node and Cloudflare workerd):
 *   import { lintHtml } from '@ahaslides-product/design/screen-lint';
 *   lintHtml(source, { surface: 'product' }) // -> { path, findings: [{ rule, line, message, severity }] }
 *
 * Exit code: non-zero if any HARD finding remains. WARN never fails the build (region heuristics).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintHtml } from './lib/screen-lint.js';

const root = dirname(fileURLToPath(import.meta.url));
/* ---- args ---- */
const argv = process.argv.slice(2);
const selfTest = argv.includes('--self-test');
const measure = argv.includes('--measure');   // opt-in: also RENDER each screen at 360/768/1440 and fail on horizontal overflow or a clipped overlay (needs headless Chrome)
let surface = (argv.find(a => a.startsWith('--surface=')) || '').split('=')[1] || '';
const files = argv.filter(a => !a.startsWith('--'));

/* The measured responsive pass — the render-side twin of the static min-width trap. A real consumer
   SCREEN (not a component showcase) must fit a phone: render it at the 360px floor up and fail if it
   forces a horizontal scroll (documentElement.scrollWidth exceeds the viewport). This is SOUND at the
   screen layer precisely because a screen is a single composed layout — unlike a doc/showcase page
   that packs many wide variants — so overflow here is a real device defect, not demo width. Opt-in
   (`--measure`) and Chrome-gated so the static path stays dependency-free for consumer CI. */
const MEASURE_VIEWPORTS = [
  { label: '360', width: 360, height: 640 },
  { label: '768', width: 768, height: 1024 },
  { label: '1440', width: 1440, height: 900 },
];
const WEBSITE_MEASURE_VIEWPORTS = [
  { label: '375', width: 375, height: 667 },
  { label: '768', width: 768, height: 1024 },
  { label: '1440', width: 1440, height: 900 },
];
async function runMeasure(fileList, viewports = MEASURE_VIEWPORTS) {
  const { measureAtViewports } = await import('./cdp.mjs');
  const { overlayClipProbe, formatOverlayClip } = await import('./lib/overlay-clip.js');
  const { focusRingClipProbe, formatFocusRingClip } = await import('./lib/focus-ring-clip.js');
  const expr = `(async function(){var de=document.documentElement;var ow=Math.round(de.scrollWidth),cw=de.clientWidth;var overlays=await ${overlayClipProbe};var rings=await ${focusRingClipProbe};return {ow:ow,cw:cw,overlays:overlays,rings:rings};})()`;
  let hardCount = 0;
  console.log(`\n=== SCREEN-LINT · measured pass: overflow + overlay-clip + focus-ring-clip (${viewports.map(v => v.label).join('/')}) ===\n`);
  for (const f of fileList) {
    try {
      const r = await measureAtViewports('file://' + f, expr, { viewports, readyExpr: "document.readyState==='complete'", timeout: 45000 });
      const over = viewports.filter(v => { const m = r[v.label] || {}; return (m.ow - m.cw) > 1; })
        .map(v => `${v.label}px +${(r[v.label].ow - r[v.label].cw)}`);
      const clipped = viewports.flatMap(v => ((r[v.label] || {}).overlays?.findings || []).map(finding => `${v.label}px: ${formatOverlayClip(finding)}`));
      const checked = Math.max(0, ...viewports.map(v => (r[v.label] || {}).overlays?.checked || 0));
      const ringsCut = viewports.flatMap(v => ((r[v.label] || {}).rings?.findings || []).map(finding => `${v.label}px: ${formatFocusRingClip(finding)}`));
      const truncated = viewports.map(v => ({ label: v.label, rings: (r[v.label] || {}).rings })).filter(({ rings }) => rings?.truncated);
      const failed = over.length > 0 || clipped.length > 0 || ringsCut.length > 0;
      console.log(`${failed ? '✗' : '✓'} ${f.replace(root + '/', '')}`);
      if (over.length) console.log(`      ✗ FAIL [overflow] horizontal scroll at ${over.join(', ')} — the screen must reflow to fit the phone floor`);
      else console.log('      · fits every viewport (no horizontal overflow)');
      for (const line of clipped) console.log(`      ✗ FAIL [overlay-clip] ${line} — an overlay is never clipped by its panel or the viewport (OVERLAY-09): use <aha-tooltip>, <aha-popover flip> or <aha-dropdown>`);
      if (!clipped.length) console.log(`      · ${checked} overlay(s) opened, none clipped by a panel or the viewport`);
      const focused = Math.max(0, ...viewports.map(v => (r[v.label] || {}).rings?.checked || 0));
      if (!ringsCut.length) console.log(`      · ${focused} control(s) focused, no focus ring clipped by an overflow container`);
      for (const { label, rings } of truncated) console.log(`      ! WARN [focus-ring-clip] ${label}px: ${rings.total} reachable controls, only the first ${rings.limit} were checked; split the screen or check the rest by hand`);
      for (const line of ringsCut) console.log(`      ✗ FAIL [focus-ring-clip] ${line} — a focus ring is never clipped by an overflow container (OVERLAY-10): pad the scroll container by at least 4px (--aha-space-4) and pull it back with an equal negative margin`);
      if (failed) hardCount++;
    } catch (e) {
      hardCount++;
      console.log(`✗ ${f.replace(root + '/', '')}\n      ✗ FAIL [measure] could not render: ${e.message}`);
    }
  }
  console.log(`\n${fileList.length} screen(s) measured · ${hardCount} screen(s) failed\n`);
  return hardCount;
}

/* ---- runner ---- */
function run(fileList, surf) {
  const results = fileList.map(f => {
    const { findings } = lintHtml(readFileSync(f, 'utf8'), { surface: surf, path: f });
    const asRow = (x) => [x.line ? `L${x.line}` : '—', x.rule, x.message];
    return {
      path: f,
      hard: findings.filter(x => x.severity === 'hard').map(asRow),
      warn: findings.filter(x => x.severity === 'warn').map(asRow),
    };
  });
  let hardCount = 0, warnCount = 0;
  console.log(`\n=== AhaSlides DS — SCREEN-LINT (mechanical gate) · surface: ${surf} ===\n`);
  for (const r of results) {
    const ok = r.hard.length === 0;
    console.log(`${ok ? '✓' : '✗'} ${r.path.replace(root + '/', '')}`);
    if (ok && !r.warn.length) console.log('      · no mechanical defects');
    for (const [ln, id, msg] of r.hard) { hardCount++; console.log(`      ✗ FAIL [${id}] ${ln}: ${msg}`); }
    for (const [ln, id, msg] of r.warn) { warnCount++; console.log(`      ⚠ WARN [${id}] ${ln}: ${msg}`); }
  }
  console.log(`\n${results.length} screen(s) · ${hardCount} hard fail(s) · ${warnCount} warning(s)`);
  console.log('Note: statically-undecidable rules (AA contrast in the token layer, copy quality, right-instrument,');
  console.log('"is this calm") are NOT linted here — run them through DESIGN-LANGUAGE-JUDGE.md.\n');
  return hardCount;
}

async function slideRuleSelfTest() {
  const { SLIDE_RULE_FIXTURES } = await import('./tests/fixtures/slide-control-lint.mjs');
  let broken = 0;
  console.log('=== SCREEN-LINT · slide-surface rule fixtures ===\n');
  for (const { rule, severity, surfaces, fail, pass } of SLIDE_RULE_FIXTURES)
    for (const surface of surfaces) {
      const hitsOf = (source) => lintHtml(source, { surface }).findings.filter(f => f.rule === rule);
      const missed = fail.filter(source => { const hits = hitsOf(source); return !hits.length || hits.some(f => f.severity !== severity); });
      const falsePositives = pass.filter(source => hitsOf(source).length);
      broken += missed.length + falsePositives.length;
      console.log(`${missed.length + falsePositives.length ? '✗' : '✓'} ${rule} (${severity}) on ${surface}: ${fail.length} failing, ${pass.length} passing snippet(s)`);
      for (const source of missed) console.log(`      ✗ not reported as ${severity}: ${source}`);
      for (const source of falsePositives) console.log(`      ✗ reported on a passing snippet: ${source}`);
    }
  console.log(`\n${broken} broken fixture(s)\n`);
  return broken;
}

async function copyRuleSelfTest() {
  const { COPY_RULE_FIXTURES } = await import('./tests/fixtures/copy-lint.mjs');
  let broken = 0;
  console.log('=== SCREEN-LINT · UX writing rule fixtures ===\n');
  for (const { rule, fail, pass } of COPY_RULE_FIXTURES) {
    const hitsOf = (source) => lintHtml(source, { surface: 'product' }).findings.filter(f => f.rule === rule);
    const missed = fail.filter(source => !hitsOf(source).some(f => f.severity === 'hard'));
    const falsePositives = pass.filter(source => hitsOf(source).length);
    broken += missed.length + falsePositives.length;
    console.log(`${missed.length + falsePositives.length ? '✗' : '✓'} ${rule} (hard): ${fail.length} failing, ${pass.length} passing snippet(s)`);
    for (const source of missed) console.log(`      ✗ not reported as hard: ${source}`);
    for (const source of falsePositives) console.log(`      ✗ reported on a passing snippet: ${source}`);
  }
  console.log(`\n${broken} broken fixture(s)\n`);
  return broken;
}

/* The Article body layer is a host page's own stylesheet and markup, linted on both surfaces it serves. */
function articleSelfTest() {
  const examples = JSON.parse(readFileSync(join(root, 'guidelines', 'article-prose.json'), 'utf8')).examples;
  const sources = [
    ['lib/article.css', readFileSync(join(root, 'lib', 'article.css'), 'utf8')],
    ['guidelines/article-prose.json examples', `<link rel="stylesheet" href="lib/article.css">\n<link rel="stylesheet" href="lib/marketing/cards.css">\n${examples.map(example => example.html).join('\n')}`],
  ];
  let hard = 0;
  for (const surf of ['product', 'website'])
    for (const [path, source] of sources)
      for (const finding of lintHtml(source, { surface: surf, path }).findings.filter(x => x.severity === 'hard')) {
        hard++;
        console.log(`  ✗ ${path} (${surf}) L${finding.line || '—'} [${finding.rule}] ${finding.message}`);
      }
  console.log(`Self-test: Article body layer (lib/article.css + its examples) on product and website: ${hard} hard finding(s).`);
  return hard;
}

/* ---- self-test: dogfood the material/a11y rules over the repo's own snippets + previews ---- */
if (selfTest) {
  const partsDir = join(root, 'parts');
  // Dogfood over the LEAF paste-and-run snippets — the artifact closest to hand-authored consumer
  // screen markup. Excluded: (a) COMPOSITE snippets, which are CDN-React pages that map on-palette DS
  // values into an antd theme object inline (hex is expected there — the same exemption standards.mjs
  // makes by tier; a real screen themes once at the root, not inline); (b) .preview.html harnesses,
  // which are internal qa scaffolds with throwaway demo styling, not consumer output.
  const composite = new Set();
  for (const f of readdirSync(join(root, 'contracts'))) {
    try { const c = JSON.parse(readFileSync(join(root, 'contracts', f), 'utf8')); if (/composite/i.test(c.tier || '')) composite.add(c.slug); } catch {}
  }
  const canvasSlugs = new Set(['canvas', 'audience']);
  const leaf = readdirSync(partsDir).filter(f => f.endsWith('.html.txt'))
    .filter(f => { const slug = f.replace('.html.txt', ''); return !composite.has(slug) && !canvasSlugs.has(slug); });
  console.log(`Self-test: linting ${leaf.length} leaf paste-and-run snippet(s) as product-UI (composite theme pages + preview harnesses excluded).`);
  const hard = run(leaf.map(f => join(partsDir, f)), 'product');
  process.exit(hard + articleSelfTest() + await slideRuleSelfTest() + await copyRuleSelfTest() > 0 ? 1 : 0);
}

/* ---- normal CLI ---- */
if (!surface || !['product', 'canvas', 'audience', 'settings', 'website'].includes(surface)) {
  console.error('screen-lint: --surface=product|canvas|audience|settings|website is REQUIRED (route the world first, like the judge J0).');
  process.exit(2);
}
if (!files.length) {
  console.error('screen-lint: pass one or more files to lint, e.g. node screen-lint.mjs --surface=product page.html');
  process.exit(2);
}
const abs = files.map(f => (f.startsWith('/') ? f : join(process.cwd(), f)));
let hard = run(abs, surface);
if (measure) hard += await runMeasure(abs, surface === 'website' ? WEBSITE_MEASURE_VIEWPORTS : MEASURE_VIEWPORTS);   // opt-in render pass — a real screen must fit the phone floor
process.exit(hard > 0 ? 1 : 0);
