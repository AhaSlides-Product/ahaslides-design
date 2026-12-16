import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const readJson = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));

function dtcgTokens(node, path = [], out = new Map()) {
  if ('$value' in node) return out.set(path.join('.'), node);
  for (const [key, child] of Object.entries(node)) if (!key.startsWith('$')) dtcgTokens(child, [...path, key], out);
  return out;
}

test('tokens.dtcg.json keeps the canonical aliases, and each one resolves to a token of the same type', () => {
  const tokens = dtcgTokens(readJson('tokens.dtcg.json'));
  assert.equal(readJson('tokens.canonical.json').color.success, '{color.textDefault}');
  assert.equal(tokens.get('color.success').$value, '{color.textDefault}');
  for (const [path, token] of tokens) {
    if (typeof token.$value !== 'string') continue;
    const target = tokens.get(token.$value.slice(1, -1));
    assert.ok(target, `${path} points at ${token.$value}, which is not a token`);
    assert.equal(target.$type, token.$type, `${path} is ${token.$type} but ${token.$value} is ${target.$type}`);
  }
});

test('custom-elements.json lists bracketed slots and leaves standalone exported functions off the element', () => {
  const declaration = (tag) => readJson('custom-elements.json').modules.flatMap(m => m.declarations).find(d => d.tagName === tag);
  assert.deepEqual(declaration('aha-popover').slots.map(s => s.name).sort(), ['', 'trigger']);
  assert.ok(declaration('aha-split-button').slots.some(s => s.name === 'icon'));
  assert.ok(!(declaration('aha-paywall').members || []).some(m => m.name === 'toggleLockedPaywall'));
});
