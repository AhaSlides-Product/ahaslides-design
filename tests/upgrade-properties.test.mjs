import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

globalThis.HTMLElement = class {
  #attributes = new Map();
  getAttribute(name) { return this.#attributes.has(name) ? this.#attributes.get(name) : null; }
  setAttribute(name, value) { this.#attributes.set(name, String(value)); }
  removeAttribute(name) { this.#attributes.delete(name); }
  hasAttribute(name) { return this.#attributes.has(name); }
  attachShadow() { this.shadowRoot = {}; return this.shadowRoot; }
  attachInternals() { return null; }
  closest() { return null; }
};
globalThis.customElements ??= { get: () => undefined, define: () => {} };

const { upgradeProperties } = await import('../lib/upgrade-properties.js');
const { AhaCountedInput } = await import('../lib/aha-counted-input.js');
const { AhaCountedTextarea } = await import('../lib/aha-counted-textarea.js');
const { AhaInput } = await import('../lib/aha-input.js');
const { AhaRate } = await import('../lib/aha-rate.js');

test('upgradeProperties re-assigns an own property through the prototype setter', () => {
  const received = [];
  class Target { set value(next) { received.push(next); } }
  const target = new Target();
  Object.defineProperty(target, 'value', { value: 'typed', writable: true, configurable: true, enumerable: true });
  upgradeProperties(target, ['value']);
  assert.deepEqual(received, ['typed']);
  assert.equal(Object.hasOwn(target, 'value'), false);
});

test('upgradeProperties leaves properties without an own value alone', () => {
  const received = [];
  class Target { set value(next) { received.push(next); } }
  upgradeProperties(new Target(), ['value']);
  assert.deepEqual(received, []);
});

const controls = [
  ['aha-counted-input', AhaCountedInput, { value: 'hello' }, 'value'],
  ['aha-counted-textarea', AhaCountedTextarea, { value: 'hello' }, 'value'],
  ['aha-input', AhaInput, { value: 'hello' }, 'value'],
  ['aha-rate', AhaRate, { value: 3 }, 'value'],
];

for (const [tag, Element, properties, observed] of controls) {
  test(`${tag} routes a pre-upgrade property through its setter on connect`, () => {
    const element = new Element();
    for (const [name, value] of Object.entries(properties)) {
      Object.defineProperty(element, name, { value, writable: true, configurable: true, enumerable: true });
    }
    element._render = element._build = () => {};
    element.connectedCallback();
    for (const name of Object.keys(properties)) assert.equal(Object.hasOwn(element, name), false);
    assert.equal(element[observed], properties[observed]);
    assert.equal(element.hasAttribute(observed), true);
  });
}

const { AhaPoll } = await import('../lib/aha-poll.js');
const { readdirSync, readFileSync } = await import('node:fs');

test('aha-poll routes pre-upgrade value, options and counts through its setters on connect', () => {
  const element = new AhaPoll();
  const early = { value: ['a'], options: ['a', 'b'], counts: { a: 1 } };
  for (const [name, value] of Object.entries(early)) {
    Object.defineProperty(element, name, { value, writable: true, configurable: true, enumerable: true });
  }
  element._build = element._sync = () => {};
  element.connectedCallback();
  for (const name of Object.keys(early)) assert.equal(Object.hasOwn(element, name), false);
  assert.deepEqual(element.value, ['a']);
  element.setAttribute('value', JSON.stringify(['b']));
  assert.deepEqual(element.value, ['b']);
});

test('every control with a value setter upgrades an early value on connect', () => {
  const libUrl = new URL('../lib/', import.meta.url);
  const missing = readdirSync(libUrl)
    .filter((file) => /^aha-.*\.js$/.test(file))
    .filter((file) => {
      const source = readFileSync(new URL(file, libUrl), 'utf8');
      return /\n\s*set value\(/.test(source) && !/upgradeProperties\(this, \[[^\]]*'value'/.test(source);
    });
  assert.deepEqual(missing, []);
});

const { existsSync, mkdtempSync, writeFileSync } = await import('node:fs');
const { tmpdir } = await import('node:os');
const { join } = await import('node:path');
const { evaluateInPage, resolveChrome } = await import('../cdp.mjs');

const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const choices = [{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly', disabled: true }];

const settable = {
  'aha-radio': { base: { value: 'a' }, sets: [[{ name: 'mode' }, { name: 'mode' }]] },
  'aha-segmented': {
    base: { value: 'yearly' },
    sets: [
      [{ options: choices }, { options: JSON.stringify(choices) }],
      [{ options: JSON.stringify(choices) }, { options: JSON.stringify(choices) }],
      [{ options: 'Day|Week' }, { options: 'Day|Week' }],
    ],
  },
  'aha-avatar': {
    base: {},
    sets: [
      [{ name: 'Ada Lovelace', src: 'data:,', size: 24, tooltip: 'Owner' }, { name: 'Ada Lovelace', src: 'data:,', size: '24', tooltip: 'Owner' }],
      [{ name: 'Ada Lovelace', size: 'large', tooltip: '' }, { name: 'Ada Lovelace', size: 'large', tooltip: '' }],
      [{ name: 'Ada Lovelace', tooltip: true }, { name: 'Ada Lovelace', tooltip: '' }],
    ],
  },
  'aha-popover': {
    base: { content: 'Hi' },
    sets: [
      [{ flip: true, trigger: 'hover' }, { flip: '', trigger: 'hover' }],
      [{ flip: '' }, { flip: '' }],
    ],
  },
  'aha-rate': { base: { value: '3' }, sets: [[{ readonly: true }, { readonly: '' }], [{ readonly: '' }, { readonly: '' }]] },
  'aha-user-info': {
    base: {},
    sets: [[{ name: 'Ada', email: 'ada@example.com', src: 'data:,' }, { name: 'Ada', email: 'ada@example.com', src: 'data:,' }]],
  },
  'aha-uploader': {
    base: {},
    sets: [
      [{ accept: '.png,.jpg', multiple: true }, { accept: '.png,.jpg', multiple: '' }],
      [{ multiple: '' }, { multiple: '' }],
    ],
  },
};

const compareInPage = async (tag, moduleUrl, { base, sets }) => {
  const create = () => {
    const element = document.createElement(tag);
    for (const [name, value] of Object.entries(base)) element.setAttribute(name, value);
    return element;
  };
  const assign = (element, properties) => { for (const [name, value] of Object.entries(properties)) element[name] = value; return element; };
  const setAttributes = (element, attributes) => { for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value); };
  const renderedAlone = (element, whileConnected) => {
    document.body.append(element);
    if (whileConnected) whileConnected();
    const html = `${element.outerHTML}\n${element.shadowRoot.innerHTML}`.replace(/aha-tip-\d+/g, 'aha-tip');
    element.remove();
    return html;
  };

  const early = sets.map(([properties]) => assign(create(), properties));
  await import(moduleUrl);

  const pairs = [];
  sets.forEach(([properties, attributes], index) => {
    const attributesFirst = create();
    setAttributes(attributesFirst, attributes);
    const expected = renderedAlone(attributesFirst);
    pairs.push(['set before the element is defined', index, renderedAlone(early[index]), expected]);
    pairs.push(['set before connect', index, renderedAlone(assign(create(), properties)), expected]);

    const [byProperty, byAttribute] = [create(), create()];
    pairs.push(['set after connect', index,
      renderedAlone(byProperty, () => assign(byProperty, properties)),
      renderedAlone(byAttribute, () => setAttributes(byAttribute, attributes))]);

    const [clearedProperty, clearedAttribute] = [create(), create()];
    setAttributes(clearedProperty, attributes);
    setAttributes(clearedAttribute, attributes);
    pairs.push(['cleared', index,
      renderedAlone(clearedProperty, () => { for (const name of Object.keys(properties)) clearedProperty[name] = index % 2 ? undefined : null; }),
      renderedAlone(clearedAttribute, () => { for (const name of Object.keys(properties)) clearedAttribute.removeAttribute(name); })]);
  });
  return pairs;
};

for (const [tag, cases] of Object.entries(settable)) {
  test(`${tag} gives the same HTML whether ${Object.keys(Object.assign({}, ...cases.sets.map(([properties]) => properties))).join(', ')} is set as a property or an attribute`, { skip }, async () => {
    const file = join(mkdtempSync(join(tmpdir(), 'settable-properties-')), 'page.html');
    writeFileSync(file, '<!doctype html><body>');
    const moduleUrl = new URL(`../lib/${tag}.js`, import.meta.url).href;
    const pairs = await evaluateInPage(pathToFileURL(file).href,
      `(${compareInPage})(${JSON.stringify(tag)}, ${JSON.stringify(moduleUrl)}, ${JSON.stringify(cases)})`,
      { readyExpr: `location.protocol === 'file:' && document.readyState === 'complete'` });
    assert.equal(pairs.length, cases.sets.length * 4);
    for (const [when, index, byProperty, byAttribute] of pairs) {
      assert.equal(byProperty, byAttribute, `${when}: ${JSON.stringify(cases.sets[index][0])}`);
    }
  });
}
