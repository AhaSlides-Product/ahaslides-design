/* Standard machine formats generated from the DS sources, for tools that read a format rather than our feeds:
   custom-elements.json (Custom Elements Manifest 2.x, read by IDEs, Storybook and agents) from the contracts, and
   tokens.dtcg.json (W3C Design Tokens Format, 2025.10) from tokens.canonical.json. */

const ANNOTATION = /\s*\((events?|methods?|properties|property|exports)\)\s*$/i;
const pieces = (s) => String(s).split(/\s+\/\s+|\s+·\s+|,\s+/).map(x => x.trim()).filter(Boolean);
const textOrUndefined = (v) => {
  const s = String(v ?? '').trim();
  return s && s !== '—' && s !== '-' ? s : undefined;
};

function cssPropertyNames(name) {
  const [first, ...rest] = pieces(name);
  const alt = first.match(/^(--[\w-]+)\(([^)]*)\)$/);
  const names = alt ? [alt[1], ...alt[2].split('|').map(s => alt[1] + s)] : [first];
  for (const piece of rest)
    names.push(piece.startsWith('--') ? piece : first.replace(/-[\w]+$/, '') + piece);
  return names;
}

function slotName(name, type) {
  const n = name.trim();
  if (/^\(?(default slot|slot \(default\)|\(slot\)|slot|\(children\))\)?$/i.test(n) || n === '(slot)' || n === '(default slot)') return '';
  const attr = n.match(/^slot=["']?([\w-]+)["']?$/);
  if (attr) return attr[1];
  const tagged = n.match(/^([\w-]+)\s*\(slot\)$/);
  if (tagged) return tagged[1];
  if (type === 'slot' && /^[a-z][\w-]*$/.test(n)) return n;
  return null;
}

/* One contract API row → the CEM parts it describes. Rows are prose, so anything not clearly one kind is left out. */
function classifyRow(row) {
  const raw = String(row.name || '');
  const type = String(row.type ?? '').trim();
  const annotation = (raw.match(ANNOTATION) || [])[1]?.toLowerCase() || '';
  const name = raw.replace(ANNOTATION, '').trim();
  const description = textOrUndefined(row.desc);
  const out = { attributes: [], events: [], slots: [], methods: [], fields: [], cssProperties: [], cssParts: [] };
  if (name.includes('::part(') || /^(css )?part$/i.test(type)) {
    for (const m of name.matchAll(/::part\(([\w-]+)\)/g)) out.cssParts.push({ name: m[1], description });
    return out;
  }
  if (name.startsWith('--')) {
    for (const n of cssPropertyNames(name)) out.cssProperties.push({ name: n, description, default: textOrUndefined(row.default) });
    return out;
  }
  if (annotation === 'exports' || type === 'key' || /\.\w/.test(name)) return out;
  if (/^CustomEvent/.test(type) || /^(composed )?events?\b/i.test(type) || annotation.startsWith('event')) {
    for (const n of pieces(name)) if (/^[a-z][\w-]*$/.test(n)) out.events.push({ name: n, type: { text: /^CustomEvent/.test(type) ? type : 'Event' }, description });
    return out;
  }
  if (type === 'slot' || /slot|\(children\)/i.test(name)) {
    const n = slotName(name, type);
    if (n !== null) out.slots.push({ name: n, description });
    return out;
  }
  if (/\w\(/.test(name) || /^methods?$/i.test(type) || annotation.startsWith('method')) {
    for (const piece of pieces(name)) {
      const m = piece.match(/^([a-zA-Z_]\w*)\(/);
      if (m) out.methods.push({ kind: 'method', name: m[1], description });
    }
    return out;
  }
  if (annotation === 'properties' || annotation === 'property' || /[A-Z]/.test(name) || type.includes('=>') || type.startsWith('property')) {
    const reflected = type.match(/^(.*?)\s*\(attr ([a-z][a-z0-9-]*)\)$/);
    for (const n of pieces(name)) if (/^[a-zA-Z_]\w*$/.test(n)) out.fields.push({ kind: 'field', name: n, type: { text: reflected ? reflected[1] : type }, description, ...(reflected ? { attribute: reflected[2] } : {}) });
    if (reflected) out.attributes.push({ name: reflected[2], fieldName: name, type: { text: reflected[1] }, description, default: textOrUndefined(row.default) });
    return out;
  }
  const names = pieces(name);
  const types = pieces(type).length === names.length && names.length > 1 ? pieces(type) : null;
  names.forEach((n, i) => {
    if (!/^[a-z][a-z0-9-]*$/.test(n)) return;
    const attribute = { name: n, type: { text: types ? types[i] : type || 'string' }, description };
    const fallback = textOrUndefined(row.default);
    if (fallback && !types) attribute.default = fallback;
    out.attributes.push(attribute);
  });
  return out;
}

const pascal = (tag) => tag.split('-').map(s => s[0].toUpperCase() + s.slice(1)).join('');
const uniqueBy = (list) => [...new Map(list.map(x => [x.name, x])).values()];

function exportPath(exportsMap, entry) {
  const target = exportsMap?.[entry];
  const path = typeof target === 'string' ? target : target?.import || target?.default;
  return path ? path.replace(/^\.\//, '') : null;
}

export function customElementsManifest(contracts, pkg) {
  const modules = [];
  for (const c of contracts) {
    if (!c.element || c.mergedInto) continue;
    const path = exportPath(pkg.exports, c.reuse?.entry);
    if (!path) continue;
    const className = (c.reuse?.exportsNamed || []).find(n => !/^define/.test(n)) || pascal(c.element);
    const parts = { attributes: [], events: [], slots: [], methods: [], fields: [], cssProperties: [], cssParts: [] };
    for (const row of c.props || []) {
      const found = classifyRow(row);
      for (const key of Object.keys(parts)) parts[key].push(...found[key]);
    }
    for (const e of c.events || []) parts.events.push({ name: e.name, type: { text: e.detail ? `CustomEvent<${e.detail}>` : 'Event' }, description: textOrUndefined(e.desc) });
    for (const s of c.slots || []) parts.slots.push({ name: s.name, description: textOrUndefined(s.desc) });
    const declaration = {
      kind: 'class', name: className, customElement: true, tagName: c.element,
      summary: c.summary,
      description: `${c.summary} Docs: ${c.slug}.agent.json`,
      ...(parts.attributes.length ? { attributes: uniqueBy(parts.attributes) } : {}),
      ...(parts.methods.length || parts.fields.length ? { members: uniqueBy([...parts.fields, ...parts.methods]) } : {}),
      ...(parts.events.length ? { events: uniqueBy(parts.events) } : {}),
      ...(parts.slots.length ? { slots: uniqueBy(parts.slots) } : {}),
      ...(parts.cssProperties.length ? { cssProperties: uniqueBy(parts.cssProperties) } : {}),
      ...(parts.cssParts.length ? { cssParts: uniqueBy(parts.cssParts) } : {}),
    };
    modules.push({
      kind: 'javascript-module', path, declarations: [declaration],
      exports: [
        { kind: 'js', name: className, declaration: { name: className, module: path } },
        { kind: 'custom-element-definition', name: c.element, declaration: { name: className, module: path } },
      ],
    });
  }
  return { schemaVersion: '2.1.0', readme: `${pkg.name}@${pkg.version}: generated from contracts/*.json, do not edit by hand.`, modules };
}

const HEX = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i;
const RGBA = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/i;
const ALIAS = /^\{[^{}]+\}$/;
const round = (n) => Math.round(n * 10000) / 10000;

function dtcgColour(value) {
  const hex = String(value).match(HEX);
  if (hex) {
    const rgb = [0, 2, 4].map(i => parseInt(hex[1].slice(i, i + 2), 16));
    const alpha = hex[2] ? round(parseInt(hex[2], 16) / 255) : 1;
    return { colorSpace: 'srgb', components: rgb.map(v => round(v / 255)), alpha, hex: `#${hex[1].toLowerCase()}` };
  }
  const rgba = String(value).match(RGBA);
  if (rgba) {
    const rgb = rgba.slice(1, 4).map(Number);
    return { colorSpace: 'srgb', components: rgb.map(v => round(v / 255)), alpha: rgba[4] === undefined ? 1 : Number(rgba[4]), hex: '#' + rgb.map(v => v.toString(16).padStart(2, '0')).join('') };
  }
  return null;
}

function dtcgShadow(value) {
  const m = String(value).match(/^(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?\s+([\d.]+)(?:px)?(?:\s+(-?[\d.]+)(?:px)?)?\s+(rgba?\([^)]*\)|#[0-9a-f]{6,8})$/i);
  if (!m) return null;
  const px = (v) => ({ value: Number(v ?? 0), unit: 'px' });
  return { color: dtcgColour(m[5]), offsetX: px(m[1]), offsetY: px(m[2]), blur: px(m[3]), spread: px(m[4]) };
}

function dtcgDimension(value) {
  if (typeof value === 'number') return { value, unit: 'px' };
  const m = String(value).match(/^(-?[\d.]+)(px|rem)$/);
  return m ? { value: Number(m[1]), unit: m[2] } : null;
}

const fontFamily = (value) => String(value).split(',').map(s => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);

/* Which DTCG type each canonical group holds; a value that does not parse as its type is left out and listed. */
const GROUP_TYPE = {
  color: 'color', font: 'fontFamily', weight: 'fontWeight', lineHeight: 'number', letterSpacing: 'dimension',
  size: 'dimension', radius: 'dimension', controlHeight: 'dimension', space: 'dimension', sectionSpace: 'dimension',
  webFrame: 'dimension', breakpoints: 'dimension', layout: 'dimension', effect: 'dimension', viz: 'dimension',
};

function dtcgToken(type, path, value) {
  if (typeof value === 'string' && ALIAS.test(value)) return { $type: type, $value: value };
  if (path[0] === 'viz' && path[1] === 'mix') return typeof value === 'number' ? { $type: 'number', $value: value } : null;
  if (type === 'color') {
    const colour = dtcgColour(value);
    if (colour) return { $type: 'color', $value: colour };
    const shadow = dtcgShadow(value);
    return shadow ? { $type: 'shadow', $value: shadow } : null;
  }
  if (type === 'fontFamily') return typeof value === 'string' ? { $type: type, $value: fontFamily(value) } : null;
  if (type === 'fontWeight' || type === 'number') return typeof value === 'number' ? { $type: type, $value: value } : null;
  const dimension = dtcgDimension(value);
  return dimension ? { $type: 'dimension', $value: dimension } : null;
}

export function tokensDtcg(tokens, { version } = {}) {
  const skipped = [];
  const walk = (node, path, type) => {
    if (Array.isArray(node) && path[0] === 'space') node = Object.fromEntries(node.map(v => [String(v), v]));
    if (node && typeof node === 'object' && !Array.isArray(node)) {
      const group = {};
      for (const [key, value] of Object.entries(node)) {
        if (key.startsWith('$')) {
          if (typeof value === 'string' && !group.$description) group.$description = value;
          continue;
        }
        const child = walk(value, [...path, key], type);
        if (child) group[key] = child;
      }
      return Object.keys(group).some(k => !k.startsWith('$')) ? group : null;
    }
    if (node === null || node === undefined) return null;
    const token = dtcgToken(type, path, node);
    if (!token) skipped.push(path.join('.'));
    return token;
  };
  const out = {
    $description: `AhaSlides design tokens${version ? ` ${version}` : ''} in the W3C Design Tokens Format (2025.10). Generated from tokens.canonical.json, do not edit by hand; the CSS layer is tokens.css (--aha-*).`,
  };
  for (const [group, type] of Object.entries(GROUP_TYPE)) {
    if (!(group in tokens)) continue;
    const node = walk(tokens[group], [group], type);
    if (node) out[group] = node;
  }
  if (skipped.length) out.$extensions = { 'io.ahaslides.design': { notExported: skipped } };
  return out;
}

export function countDtcgTokens(node) {
  if (!node || typeof node !== 'object') return 0;
  if ('$value' in node) return 1;
  return Object.entries(node).filter(([k]) => !k.startsWith('$')).reduce((n, [, v]) => n + countDtcgTokens(v), 0);
}
