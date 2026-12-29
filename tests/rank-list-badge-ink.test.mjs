import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../lib/aha-rank-list.js', import.meta.url), 'utf8');
const badge = source.match(/\.badge\{[^}]*\}/)[0];

test('the ordinal badge numeral follows the deck accent ink and falls back to white', () => {
  assert.match(badge, /color:var\(--aha-deck-accent-ink, var\(--aha-white, #FFFFFF\)\)/);
});

test('the badge fill is the raw deck accent, the colour the accent ink is chosen against', () => {
  assert.match(badge, /background:var\(--aha-deck-accent, var\(--_mark\)\)/);
});
