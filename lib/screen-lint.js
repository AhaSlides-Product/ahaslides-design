/*
 * screen-lint core — the pure, side-effect-free engine behind screen-lint.mjs.
 * No fs, no process, no console: runs in Node, browsers and Cloudflare workerd.
 * Public entry: `lintHtml(source, { surface, path?, iconNames? })` -> `{ path, findings }`.
 * `surface` is "product", "canvas" (a slide type's presenter stage), "audience" (its phone screen) or
 * "settings" (its right-panel settings, built from lib/settings.js) or "website" (a page of Marketing sections).
 */
import { ICON_NAMES } from './icon-names.js';
import { SETTINGS_SURFACES, SETTINGS_RULE_GROUPS, settingsControlFindings, createSettingsFieldRules } from './screen-lint-settings.js';
import { ANSWER_RULE_GROUPS, answerColourFindings } from './screen-lint-answer.js';
import { COPY_RULE_GROUPS, copyFindings } from './screen-lint-copy.js';
import { WEBSITE_SURFACES, WEBSITE_RULE_GROUPS, isMarketingQueryMinWidth, createWebsitePageRules, websiteDocumentFindings } from './screen-lint-website.js';
import { WEBSITE_COMPOSITION_RULE_GROUPS, websiteCompositionFindings } from './screen-lint-website-composition.js';
import { offDeckColourFindings } from './screen-lint-deck-colour.js';
import { DECK_FONT_RULE_GROUPS, deckFontFindings } from './screen-lint-deck-font.js';
import { SLIDE_SURFACES, SLIDE_RULE_GROUPS, createSlideControlRules, audienceDeckFindings } from './screen-lint-slide.js';
import { AUDIENCE_FIELD_RULES, audienceFieldFindings, isAudienceFieldPage } from './screen-lint-audience-field.js';
import { BUTTON_RULE_GROUPS, handRolledButtonFindings } from './screen-lint-button.js';
import { ALERT_LINK_RULE_GROUPS, alertButtonLinkFindings } from './screen-lint-alert-link.js';
import { STAT_TILE_RULE_GROUPS, statTileAccentFindings } from './screen-lint-stat-tile.js';
import { CONTROL_SIZE_RULE_GROUPS, tooltipSizeFindings, buttonSizeFindings } from './screen-lint-control-size.js';
import { INLINE_BUTTON_RULE_GROUPS, inlineButtonFindings } from './screen-lint-inline-button.js';
import { STATUS_HUE_RULE_GROUPS, statusHueFindings, brandLogoFindings } from './screen-lint-status-hue.js';
import { WEBSITE_GUIDELINE_RULE_GROUPS, websiteGuidelineFindings } from './screen-lint-website-guideline.js';
import { DOCUMENT_RULE_GROUPS, documentFindings } from './screen-lint-document.js';

const RADIUS_SCALE = new Set([0, 4, 6, 8, 12, 16, 999, 9999]);
const RESPONSIVE_FLOOR = 360;
const ICON_GALLERY = 'https://design.ahaslides.io/icons/index.html';
const KNOWN_ICON_NAMES = new Set(ICON_NAMES);

// A size below the build default is the slide-type developer's call, so its marker must say they asked.
const SIZE_RULES = ['canvas-tiny-font', 'audience-button-size', ...AUDIENCE_FIELD_RULES];
const DEVELOPER_REQUEST = /\bdeveloper request\b/i;

const RULE_GROUPS = {
  gradient: ['gradient-fill'],
  radius: ['radius-off-scale'],
  responsive: ['min-width-trap', 'overflow-x-scroll'],
  chart: ['chart-lib-import'],
  icon: ['unknown-icon', 'foreign-icon-library'],
  a11y: ['icon-only-no-name'],
  hex: ['raw-hex', 'canvas-hardcoded-colour', 'custom-property-hex'],
  font: ['canvas-hardcoded-font', 'off-ds-font'],
  weight: ['off-scale-weight'],
  lockup: ['hand-set-lockup', 'typed-wordmark'],
  size: SIZE_RULES,
  ...ANSWER_RULE_GROUPS,
  ...SLIDE_RULE_GROUPS,
  ...SETTINGS_RULE_GROUPS,
  ...COPY_RULE_GROUPS,
  ...WEBSITE_RULE_GROUPS,
  ...WEBSITE_COMPOSITION_RULE_GROUPS,
  ...BUTTON_RULE_GROUPS,
  ...ALERT_LINK_RULE_GROUPS,
  ...INLINE_BUTTON_RULE_GROUPS,
  ...STAT_TILE_RULE_GROUPS,
  ...DECK_FONT_RULE_GROUPS,
  ...CONTROL_SIZE_RULE_GROUPS,
  ...STATUS_HUE_RULE_GROUPS,
  ...WEBSITE_GUIDELINE_RULE_GROUPS,
  ...DOCUMENT_RULE_GROUPS,
};
const ALLOW_MARKER = /ds-lint-allow\b(?::\s*([a-z][a-z-]*(?:\s*,\s*[a-z][a-z-]*)*)\s*\(([^)]*\S[^)]*)\))?/i;

function parseAllow(line) {
  const match = line.match(ALLOW_MARKER);
  if (!match) return { present: false, rules: new Set() };
  if (!match[1]) return { present: true, bare: true, rules: new Set() };
  const rules = new Set();
  let sizeWithoutRequest = false;
  for (const id of match[1].toLowerCase().split(/\s*,\s*/)) {
    if ((id === 'size' || id === 'canvas-tiny-font' || id === 'audience-field-size') && !DEVELOPER_REQUEST.test(match[2])) { sizeWithoutRequest = true; continue; }
    rules.add(id);
    for (const grouped of RULE_GROUPS[id] || []) rules.add(grouped);
  }
  return { present: true, bare: false, rules, sizeWithoutRequest };
}

// Icon names literally referenced on a line — the element form and the data-prop form, mirroring
// standards.mjs iconRefs(). Only a literal that looks like an icon name (kebab, carries a "-") is
// checked; a dynamic binding with no literal is left to runtime.
function iconNamesIn(line) {
  const names = new Set();
  for (const tag of line.match(/<aha-icon\b[^>]*>/gi) || []) {
    const m = tag.match(/(?::|\s)name\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const s = m && (m[1] ?? m[2]);
    if (s && /^[^"'{}?()\s]+$/.test(s) && s.includes('-')) names.add(s);
  }
  for (const m of line.matchAll(/(?<![\w-])icon\\?["']?\s*[:=]\s*\\?["']([^"'\\]+)\\?["']/gi)) {
    const s = m[1];
    if (/^[^"'{}?()\s]+$/.test(s) && s.includes('-')) names.add(s);
  }
  return names;
}

/* CSS-value contexts we scan for colour/gradient/radius/font — avoids hex in a URL, id, or href. */
const COLOR_PROP = /(?:^|[;{"'\s])(?:color|background(?:-color|-image)?|fill|stroke|border(?:-[a-z]+)?|box-shadow|outline|caret-color)\s*:/i;
const styleText = (line) => {
  // Scan the line ONCE if it carries CSS (an inline style attr, a colour attribute like the badge
  // `color="…"`, or a bare CSS property in a <style>/theme block). Scanning the whole line once —
  // rather than the attr AND the line — avoids double-reporting the same hit.
  if (/style\s*=|(?:^|[\s;{])color\s*=|border-radius|font-size|font-family|gradient/i.test(line) || COLOR_PROP.test(line))
    return line;
  return '';
};
/* A gradient whose stops are all one colour paints a flat layer: the CSS way to stack a translucent
   tint over an opaque base (linear-gradient(tint, tint), white). Only a change of colour is a gradient. */
const GRADIENT_SHAPE = /^(?:to\s|at\s|circle\b|ellipse\b|closest-|farthest-|from\s|-?[0-9.]+(?:deg|grad|rad|turn)\b)/i;
const STOP_POSITION = /^-?[0-9.]+(?:%|px|em|rem|deg|turn)?$/i;
function gradientArguments(text) {
  const found = [];
  for (const match of text.matchAll(/(?:repeating-)?(?:linear|radial|conic)-gradient\(/gi)) {
    let depth = 1, index = match.index + match[0].length, current = '';
    const parts = [];
    for (; index < text.length && depth > 0; index++) {
      const character = text[index];
      if (character === '(') depth++;
      if (character === ')' && --depth === 0) break;
      if (character === ',' && depth === 1) { parts.push(current); current = ''; continue; }
      current += character;
    }
    if (depth > 0) return null;
    parts.push(current);
    found.push(parts.map(part => part.trim()));
  }
  return found;
}
function everyGradientIsFlat(text) {
  const gradients = gradientArguments(text);
  if (!gradients || !gradients.length) return false;
  return gradients.every(parts => {
    const colours = parts.filter((part, index) => !(index === 0 && GRADIENT_SHAPE.test(part)))
      .map(part => {
        const words = part.split(/\s+/);
        while (words.length > 1 && STOP_POSITION.test(words[words.length - 1])) words.pop();
        return words.join('').toLowerCase();
      });
    return colours.length > 0 && colours.every(colour => colour === colours[0]);
  });
}

const SKELETON_TOKENS = new Set(['--aha-bg-hover', '--aha-bg-container-secondary', '--aha-split']);
const SKELETON_VALUES = new Set(['#f7f7f7', '#f1f1f1']);
const isSkeletonStop = (part) => {
  const words = part.trim().split(/\s+/);
  while (words.length > 1 && STOP_POSITION.test(words[words.length - 1])) words.pop();
  const colour = words.join('').toLowerCase();
  const token = colour.match(/^var\((--[a-z0-9-]+)(?:,([^()]*))?\)$/);
  if (token) return SKELETON_TOKENS.has(token[1]) && (token[2] === undefined || SKELETON_VALUES.has(token[2]));
  return SKELETON_VALUES.has(colour);
};
function everyGradientIsSkeletonShimmer(text) {
  const gradients = gradientArguments(text);
  if (!gradients || !gradients.length) return false;
  return gradients.every(parts => {
    const stops = parts.filter((part, index) => !(index === 0 && GRADIENT_SHAPE.test(part)));
    return stops.length > 1 && stops.every(isSkeletonStop);
  });
}
function ruleBlockAround(lines, index) {
  let start = index;
  while (start > 0 && !lines[start].includes('{')) start--;
  let end = index;
  while (end < lines.length - 1 && !lines[end].includes('}')) end++;
  return lines.slice(start, end + 1).join('\n');
}
const KEYFRAMES_SWEEP = /@keyframes[^{]*\{[^]*?background-position/i;
const isAnimatedSkeletonShimmer = (lines, index, fileText) =>
  everyGradientIsSkeletonShimmer(styleText(lines[index]))
  && /animation(?:-name)?\s*:/i.test(ruleBlockAround(lines, index))
  && KEYFRAMES_SWEEP.test(fileText);

// strip var(--aha-…, #fallback) so a token fallback is never mistaken for a bare literal
const stripVars = (s) => s.replace(/var\([^)]*\)/gi, ' ');
// A deck's own colours (the presenter's theme, handed to applyDeck() or to ink / accent on a palette="deck"
// element) are content, not product chrome, so there is no token to bind them to.
function withoutDeckCalls(s) {
  let out = '';
  let at = 0;
  for (const call of s.matchAll(/\bapply(?:Canvas)?Deck\s*\(/g)) {
    if (call.index < at) continue;
    let depth = 0;
    let quote = '';
    let i = call.index + call[0].length - 1;
    for (; i < s.length; i++) {
      const ch = s[i];
      if (quote) { if (ch === '\\') i++; else if (ch === quote) quote = ''; }
      else if (ch === '"' || ch === "'" || ch === '`') quote = ch;
      else if (ch === '(') depth++;
      else if (ch === ')' && --depth === 0) break;
    }
    out += s.slice(at, call.index) + ' ';
    at = Math.min(i + 1, s.length);
  }
  return out + s.slice(at);
}
const withoutDeckColours = (s) => withoutDeckCalls(s)
  .replace(/<[\w-]+\b(?=[^>]*\bpalette\s*=\s*["']deck["'])[^>]*>/gi,
    (tag) => tag.replace(/\b(?:ink|accent)\s*=\s*(["'])[^"']*\1/gi, ' '));

const QUERY_CONDITION = /@(?:container|media)\b[^{]*/gi;
const insideQueryCondition = (line, index) =>
  [...line.matchAll(QUERY_CONDITION)].some(q => index >= q.index && index < q.index + q[0].length);

const AHASLIDES_MARK = /\b(?:thesplash|ahaslides-logo)(?:-white|-black)?\.svg\b/i;
const TYPED_WORDMARK = />\s*AhaSlides\b[^<]*</;
const HEADER_BRAND_CLASS = /\b(?:class|className|id)\s*=\s*["'{](?:[^"'}]*\s)?(?:brand|logo|header|navbar|nav-bar|topbar|top-bar|masthead|rail)/i;
const regionDepthChange = (line) =>
  (line.match(/<(?:header|nav)(?=[\s>])/g) || []).length - (line.match(/<\/(?:header|nav)\s*>/g) || []).length;

/* ---- the rules ---- */
// severity: 'hard' fails the build; 'warn' never does.
// Same length as the source, so offsets still line up. An apostrophe after a letter is prose, not a string.
function blankStrings(text) {
  const out = text.split('');
  let i = 0;
  while (i < text.length) {
    const quote = text[i];
    const opens = quote === '"' || quote === '`' || (quote === "'" && !/[\p{L}\p{N}]/u.test(text[i - 1] ?? ''));
    if (!opens) { i++; continue; }
    let end = i + 1;
    while (end < text.length && text[end] !== quote && text[end] !== '\n') {
      if (text[end] === '\\' && text[end + 1] === '\n') break;
      end += text[end] === '\\' ? 2 : 1;
    }
    if (text[end] !== quote) { i++; continue; }
    out.fill(' ', i, end + 1);
    i = end + 1;
  }
  return out.join('');
}

const CLOSES = { '(': ')', '{': '}', '[': ']' };

// Index of the bracket closing the depth `from` sits at, or `from`'s own `;` at that depth.
function armEnd(code, from) {
  const stack = [];
  for (let i = from; i < code.length; i++) {
    const ch = code[i];
    if (CLOSES[ch]) stack.push(CLOSES[ch]);
    else if (ch === ')' || ch === '}' || ch === ']') {
      if (!stack.length) return i;
      stack.pop();
    } else if (ch === ';' && !stack.length) return i;
  }
  return code.length;
}

// The `:` closing a `? …` arm: at the arm's own depth, right after markup or a bracket, right before markup or a chained ternary.
function armColon(code, from) {
  const stack = [];
  for (let i = from; i < code.length; i++) {
    const ch = code[i];
    if (CLOSES[ch]) stack.push(CLOSES[ch]);
    else if (ch === ')' || ch === '}' || ch === ']') {
      if (!stack.length) return -1;
      stack.pop();
    } else if (ch === ';' && !stack.length) return -1;
    else if (ch === ':' && !stack.length
      && /[>)]\s*$/.test(code.slice(Math.max(from, i - 40), i))
      && /^\s*(?:\(|<|null\b|undefined\b|[^:;{}<>]{1,80}\?\s*\(?\s*<)/.test(code.slice(i + 1, i + 120))) return i;
  }
  return -1;
}

function skipSpace(code, from) {
  let i = from;
  while (/\s/.test(code[i] ?? '')) i++;
  return i;
}

// Hand-scanned: `\s*\(?\s*` as a regex backtracks polynomially on long runs of spaces.
function armOpensMarkup(code, question) {
  let i = skipSpace(code, question + 1);
  if (code[i] === '(') i = skipSpace(code, i + 1);
  return code[i] === '<' && /[A-Za-z>]/.test(code[i + 1] ?? '');
}

function markupTernaries(code) {
  const found = [];
  for (let at = code.indexOf('?'); at >= 0; at = code.indexOf('?', at + 1)) {
    if (!armOpensMarkup(code, at) || code[at - 1] === '?') continue;
    const colon = armColon(code, at + 1);
    if (colon < 0) continue;
    found.push({ start: at, colon, end: armEnd(code, colon + 1) });
  }
  return found;
}

// Opposite arms of a ternary never render together, so a view's loudness counts only its louder arm.
function loudestPrimaryCount(text, primaryHits) {
  if (primaryHits.length < 2) return primaryHits.length;
  const code = blankStrings(text);
  const lineStarts = [0];
  for (const m of text.matchAll(/\n/g)) lineStarts.push(m.index + 1);
  const hits = primaryHits.map(({ line, column }) => lineStarts[line] + column);
  const ternaries = markupTernaries(code);
  const weigh = (from, to) => {
    let total = 0, at = from;
    for (const t of ternaries) {
      if (t.start < at || t.end > to) continue;
      total += hits.filter((hit) => hit >= at && hit < t.start).length;
      total += Math.max(weigh(t.start + 1, t.colon), weigh(t.colon + 1, t.end));
      at = t.end;
    }
    return total + hits.filter((hit) => hit >= at && hit < to).length;
  };
  return weigh(0, text.length);
}

function lintSource(text, surf, knownIcons, path = '') {
  const lines = text.split(/\r?\n/);
  const copyByLine = Map.groupBy(
    copyFindings(text, path).map(f => ({ ...f, severity: 'hard' })),
    f => f.line);
  const hard = [], warn = [];
  const primaryHits = [];
  let headerDepth = 0;
  const slideControlFindings = SLIDE_SURFACES.includes(surf) ? createSlideControlRules(surf) : null;
  const settingsFieldFindings = SETTINGS_SURFACES.includes(surf) ? createSettingsFieldRules() : null;
  const websitePageFindings = WEBSITE_SURFACES.includes(surf) ? createWebsitePageRules() : null;
  const report = (L, ok) => ({ rule, message, severity }) => {
    if (!ok(rule)) (severity === 'hard' ? hard : warn).push([L, rule, message]);
  };

  lines.forEach((raw, i) => {
    const L = `L${i + 1}`;
    const allow = parseAllow(raw);
    const ok = (ruleId) => allow.rules.has(ruleId);
    if (allow.bare)
      warn.push([`${L}`, 'ds-lint-allow-bare', 'bare ds-lint-allow no longer suppresses anything — name the rule(s) and give a reason: ds-lint-allow: <rule-id>[,<rule-id>] (<reason>)']);
    if (allow.sizeWithoutRequest)
      warn.push([`${L}`, 'ds-lint-allow-size-reason', `ds-lint-allow: size (or canvas-tiny-font) does not silence ${SIZE_RULES.join(' or ')} unless its reason names the slide-type developer's request: ds-lint-allow: size (developer request: <their words>)`]);
    const css = stripVars(styleText(raw));
    const inHeader = headerDepth > 0 || /<(?:header|nav)(?=[\s>])/.test(raw);
    headerDepth = Math.max(0, headerDepth + regionDepthChange(raw));

    // WARN, not hard: existing headers still show the logo file; promote once consumers have migrated
    if (!ok('hand-set-lockup') && AHASLIDES_MARK.test(raw) && !/aha-product-lockup/i.test(raw)
        && (inHeader || HEADER_BRAND_CLASS.test(raw)))
      warn.push([`${L}`, 'hand-set-lockup', 'the AhaSlides logo or The Splash set by hand in a header or nav: the top-left brand of every site, microsite and app header is <aha-product-lockup product="<name>"> (no product attribute when no name is approved) — https://design.ahaslides.io/product-lockup/index.html']);

    if (!ok('typed-wordmark') && TYPED_WORDMARK.test(raw) && !/aha-product-lockup/i.test(raw)
        && (AHASLIDES_MARK.test(raw) || (i > 0 && AHASLIDES_MARK.test(lines[i - 1])) || (inHeader && HEADER_BRAND_CLASS.test(raw))))
      warn.push([`${L}`, 'typed-wordmark', 'the word AhaSlides typed as text beside The Splash or in a header brand slot: the wordmark is always the logo artwork, never a font. Use <aha-product-lockup product="<name>"> in a header, or the logo file elsewhere — https://design.ahaslides.io/product-lockup/index.html']);

    /* ---- shared HARD ---- */
    // gradient on a background/fill (border-image AI-affordance is the documented exception)
    if (!ok('gradient-fill') && /(linear|radial|conic)-gradient/i.test(css)
        && /(background|fill)/i.test(css) && !/border-image|mask/i.test(css)
        && !everyGradientIsFlat(styleText(raw))
        && !isAnimatedSkeletonShimmer(lines, i, text))
      hard.push([`${L}`, 'gradient-fill', 'gradient on a background/fill — backgrounds are flat; only a border-image AI-affordance may gradient']);

    // off-scale border-radius
    if (!ok('radius-off-scale'))
      for (const m of css.matchAll(/border-radius\s*:\s*([0-9.]+)px/gi))
        if (!RADIUS_SCALE.has(parseFloat(m[1])))
          hard.push([`${L}`, 'radius-off-scale', `border-radius ${m[1]}px is off the 4/6/8/12/16 scale`]);

    // responsive: a fixed min-width ≥ the 360px phone floor can't reflow — it forces a horizontal scroll
    if (!ok('min-width-trap'))
      for (const m of stripVars(raw).matchAll(/min-width\s*:\s*([0-9]+)px/gi))
        if (parseFloat(m[1]) >= RESPONSIVE_FLOOR
            && !(websitePageFindings
              ? isMarketingQueryMinWidth(stripVars(raw), m.index, parseFloat(m[1]))
              : insideQueryCondition(stripVars(raw), m.index)))
          hard.push([`${L}`, 'min-width-trap', `min-width ${m[1]}px is at/above the ${RESPONSIVE_FLOOR}px phone floor — the screen can't reflow on a phone (horizontal scroll). Use a fluid width (max-width/%/min()), or justify with ds-lint-allow: responsive (why)`]);
    // responsive (WARN): overflow-x scroll/auto papers over a layout that doesn't fit — reflow instead of scroll
    if (!ok('overflow-x-scroll'))
      for (const m of stripVars(raw).matchAll(/overflow-x\s*:\s*(scroll|auto)/gi))
        warn.push([`${L}`, 'overflow-x-scroll', `overflow-x: ${m[1]} — a horizontal scroll usually hides a non-reflowing layout; prefer wrapping/stacking on small screens (a wide data table is an exception; a chip or toggle row that must stay on one line is <aha-flex scroll>, which fades the clipped edge)`]);

    if (!ok('chart-lib-import')) {
      const lib = raw.match(/(?:from\s+|import\s*\(?\s*|require\(\s*)['"](chart\.js(?:\/[^'"]*)?|react-chartjs-2|recharts|echarts(?:-for-react)?|d3(?:-[a-z-]+)?|highcharts(?:-react-official)?|apexcharts|react-apexcharts|victory|@nivo\/[a-z-]+|vue-chartjs|@ant-design\/plots)['"]/i);
      if (lib)
        hard.push([`${L}`, 'chart-lib-import', `"${lib[1]}" — result/data charts use the DS <aha-chart>; a type <aha-chart> does not ship may keep @ant-design/plots with ds-lint-allow: chart-lib-import (why)`]);
    }

    // unknown icon name — a name that isn't in the DS registry renders the dashed error box at runtime
    if (!ok('unknown-icon') && knownIcons)
      for (const nm of iconNamesIn(raw))
        if (!knownIcons.has(nm))
          hard.push([`${L}`, 'unknown-icon', `icon "${nm}" is not a glyph in the DS icon library — it renders as a dashed error box. Pick a real name from the gallery (${ICON_GALLERY}) or add the SVG to the DS`]);

    // icon-only interactive control with no accessible name
    const iconOnlyBtn = /<aha-button\b[^>]*\bicon-only\b[^>]*>/i.test(raw);
    const bareIconBtn = /<button\b[^>]*>\s*(?:<aha-icon\b|<svg\b|<i\b)[^<]*(?:<\/aha-icon>|<\/svg>|<\/i>)?\s*<\/button>/i.test(raw);
    if (!ok('icon-only-no-name') && (iconOnlyBtn || bareIconBtn)
        && !/aria-label\s*=|aria-labelledby\s*=|title\s*=/i.test(raw))
      hard.push([`${L}`, 'icon-only-no-name', 'icon-only control has no accessible name — add aria-label (X2)']);

    (copyByLine.get(i) || []).forEach(report(L, ok));
    answerColourFindings(lines, i).forEach(report(L, ok));
    statusHueFindings(raw).forEach(report(L, ok));
    if (slideControlFindings) slideControlFindings(raw).forEach(report(L, ok));
    if (SETTINGS_SURFACES.includes(surf)) settingsControlFindings(raw).forEach(report(L, ok));
    if (settingsFieldFindings) settingsFieldFindings(raw).forEach(report(L, ok));
    if (websitePageFindings) websitePageFindings(raw).forEach(report(L, ok));

    /* ---- world-specific colour ---- */
    const hexes = (css.match(/#[0-9A-Fa-f]{3,8}\b/g) || []);
    const funcs = (css.match(/\b(?:rgba?|hsla?)\s*\(/gi) || []);
    if (surf === 'audience') {
      audienceDeckFindings(css).forEach(report(L, ok));
      offDeckColourFindings(raw).forEach(report(L, ok));
    } else if (surf === 'canvas') {
      // Canvas/Audience: colour + font come from the deck (xprops) at runtime — nothing hardcoded.
      if (!ok('canvas-hardcoded-colour') && (hexes.length || funcs.length))
        hard.push([`${L}`, 'canvas-hardcoded-colour', `hardcoded colour ${(hexes[0] || funcs[0])} — canvas colour must read from the deck theme (xprops), never a literal (C1)`]);
      for (const m of css.matchAll(/font-size\s*:\s*([^;}"']*)/gi)) {
        const v = m[1];
        if (/[\d.](?:vw|vh|vmin|vmax)\b|clamp\(/i.test(v))
          hard.push([`${L}`, 'canvas-viewport-font', `font-size ${v.trim()} uses a viewport unit/clamp — resolves wrong under the stage transform (CV4)`]);
        const px = (v.match(/([0-9.]+)px/) || [])[1];
        if (px && parseFloat(px) < 16 && !ok('canvas-tiny-font'))
          hard.push([`${L}`, 'canvas-tiny-font', `font-size ${px}px is below the 16px canvas floor — illegible from the back of the room (CV4). Only when the slide-type developer explicitly asked for a smaller size: ds-lint-allow: size (developer request: <their words>)`]);
      }
      if (!ok('canvas-hardcoded-font') && /font-family\s*:/i.test(css))
        warn.push([`${L}`, 'canvas-hardcoded-font', 'font-family literal on canvas — font should read from the deck theme (xprops)']);
      offDeckColourFindings(raw).forEach(report(L, ok));
    } else {
      // Product UI: colour binds to a --aha-* token; a bare hex is a defect (border-image excepted).
      if (!ok('raw-hex'))
        for (const h of withoutDeckColours(css).match(/#[0-9A-Fa-f]{3,8}\b/g) || [])
          hard.push([`${L}`, 'raw-hex', `bare hex ${h} — bind to a token: var(--aha-…, ${h})`]);
      // the product type scale is weights 400/600 ONLY — 500/700/bold are off-scale
      if (!ok('off-scale-weight'))
        for (const m of css.matchAll(/font-weight\s*:\s*(\d{3}|bold(?:er)?)\b/gi)) {
          const w = m[1].toLowerCase();
          const n = /^bold/.test(w) ? 700 : parseInt(w, 10);
          if (n !== 400 && n !== 600)
            hard.push([`${L}`, 'off-scale-weight', `font-weight ${m[1]} — the type scale is 400/600 only (PU10)`]);
        }
    }

    /* ---- product-UI region heuristics (WARN — never fail; meaningless on a component snippet) ---- */
    if (surf === 'product') {
      const primaryAt = raw.search(/\b(?:variant|type)\s*=\s*["']primary["']|class\s*=\s*["'][^"']*\bprimary[^"']*btn/i);
      if (primaryAt >= 0) primaryHits.push({ line: i, column: primaryAt });
      // box-in-a-box: a bordered/card container whose style also sits on a line that opens another
      if (/border\s*:|box-shadow\s*:|class\s*=\s*["'][^"']*\bcard\b/i.test(raw)
          && /<[a-z][^>]*(border\s*:|box-shadow\s*:|class\s*=\s*["'][^"']*\bcard\b)[^>]*>.*<[a-z][^>]*(border\s*:|box-shadow\s*:|\bcard\b)/i.test(raw))
        warn.push([`${L}`, 'box-in-box', 'a bordered/card container nested directly inside another — hierarchy is space, not nested boxes (PU2)']);
    }
  });

  for (const finding of handRolledButtonFindings(text)) {
    const allowed = lines.slice(finding.line - 1, finding.endLine).some((line) => parseAllow(line).rules.has(finding.rule));
    if (!allowed) hard.push([`L${finding.line}`, finding.rule, finding.message]);
  }

  for (const finding of brandLogoFindings(text)) {
    const allowed = lines.slice(finding.line - 1, finding.endLine).some((line) => parseAllow(line).rules.has(finding.rule));
    if (!allowed) hard.push([`L${finding.line}`, finding.rule, finding.message]);
  }

  for (const finding of [...alertButtonLinkFindings(text), ...inlineButtonFindings(text)]) {
    const allowed = lines.slice(finding.line - 1, finding.endLine).some((line) => parseAllow(line).rules.has(finding.rule));
    if (!allowed) hard.push([`L${finding.line}`, finding.rule, finding.message]);
  }

  if (surf === 'product')
    for (const finding of statTileAccentFindings(text)) {
      const allowed = lines.slice(finding.line - 1, finding.endLine).some((line) => parseAllow(line).rules.has(finding.rule));
      if (!allowed) hard.push([`L${finding.line}`, finding.rule, finding.message]);
    }

  if (surf === 'canvas')
    for (const finding of deckFontFindings(text)) {
      // a file-level finding: the opt-out may sit anywhere, e.g. at the top of a Vue SFC
      const allowed = lines.some((line) => parseAllow(line).rules.has(finding.rule));
      if (!allowed) hard.push([`L${finding.line}`, finding.rule, finding.message]);
    }

  if (surf !== 'canvas')
    for (const finding of tooltipSizeFindings(text)) {
      const allowed = lines.slice(finding.line - 1, finding.endLine).some((line) => parseAllow(line).rules.has(finding.rule));
      if (!allowed) hard.push([`L${finding.line}`, finding.rule, finding.message]);
    }

  if (surf === 'product')
    for (const finding of buttonSizeFindings(text)) {
      const allowed = lines.slice(finding.line - 1, finding.endLine).some((line) => parseAllow(line).rules.has(finding.rule));
      if (!allowed) warn.push([`L${finding.line}`, finding.rule, finding.message]);
    }

  if (WEBSITE_SURFACES.includes(surf))
    for (const finding of [...websiteDocumentFindings(text), ...websiteCompositionFindings(text, path)]) {
      const allowed = lines.slice(finding.line - 1, finding.endLine).some((line) => parseAllow(line).rules.has(finding.rule));
      if (!allowed) hard.push([`L${finding.line}`, finding.rule, finding.message]);
    }

  if (WEBSITE_SURFACES.includes(surf))
    for (const finding of websiteGuidelineFindings(text)) {
      const allowed = lines.slice(finding.line - 1, finding.endLine).some((line) => parseAllow(line).rules.has(finding.rule));
      if (!allowed) hard.push([`L${finding.line}`, finding.rule, finding.message]);
    }

  for (const finding of documentFindings(text, { tokenRules: !SLIDE_SURFACES.includes(surf) })) {
    const allowed = lines.slice(finding.line - 1, finding.endLine).some((line) => parseAllow(line).rules.has(finding.rule));
    if (!allowed) hard.push([`L${finding.line}`, finding.rule, finding.message]);
  }

  if (isAudienceFieldPage(surf, path))
    for (const finding of audienceFieldFindings(text)) {
      const allowed = lines.slice(finding.line - 1, finding.endLine).some((line) => parseAllow(line).rules.has(finding.rule));
      if (!allowed) hard.push([`L${finding.line}`, finding.rule, finding.message]);
    }

  const primaryCount = surf === 'product' ? loudestPrimaryCount(text, primaryHits) : 0;
  if (primaryCount > 1)
    warn.push(['—', 'multi-primary', `${primaryCount} primary actions detected — a view has ONE loud action (PU1). (heuristic: ignore if these are separate regions/a component demo)`]);

  // one finding per (line, rule, message) — a hit seen in >1 CSS context is still one defect
  const uniq = (arr) => [...new Map(arr.map(f => [f.join('|'), f])).values()];
  return { hard: uniq(hard), warn: uniq(warn) };
}

const toFinding = (severity) => ([where, rule, message]) =>
  ({ rule, line: where === '—' ? 0 : parseInt(where.slice(1), 10), message, severity });

export function lintHtml(source, { surface, path = '', iconNames } = {}) {
  if (surface !== 'product' && !SLIDE_SURFACES.includes(surface) && !SETTINGS_SURFACES.includes(surface) && !WEBSITE_SURFACES.includes(surface))
    throw new Error('lintHtml: surface must be "product", "canvas", "audience", "settings" or "website"');
  const knownIcons = iconNames ? new Set(iconNames) : KNOWN_ICON_NAMES;
  const { hard, warn } = lintSource(String(source), surface, knownIcons, path);
  const findings = [...hard.map(toFinding('hard')), ...warn.map(toFinding('warn'))];
  return { path, findings };
}


