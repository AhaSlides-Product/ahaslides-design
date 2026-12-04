import { test } from 'node:test';
import assert from 'node:assert/strict';
globalThis.HTMLElement ??= class {};
const { parseColour, deckVars } = await import('../lib/audience-deck.js');

test('an 8-digit hex is composited over white', () => {
  assert.deepEqual(parseColour('#E70E680D'), [254, 243, 247]);
  assert.deepEqual(parseColour('#E70E684D'), [248, 182, 209]);
  assert.deepEqual(parseColour('#E70E68FF'), [231, 14, 104]);
});

test('a 4-digit hex expands then composites over white', () => {
  assert.deepEqual(parseColour('#0008'), [119, 119, 119]);
  assert.deepEqual(parseColour('#f00f'), [255, 0, 0]);
});

test('6 and 3-digit hex and rgba() are unchanged', () => {
  assert.deepEqual(parseColour('#E70E68'), [231, 14, 104]);
  assert.deepEqual(parseColour('#fff'), [255, 255, 255]);
  assert.deepEqual(parseColour('rgba(231, 14, 104, 0.05)'), [231, 14, 104]);
});

test('the primary hover glow takes the deck accent, not the brand pink', () => {
  assert.equal(deckVars({ accent: '#3B5BA5' })['--aha-button-elevate-primary-hover'], '0 4px 12px rgba(59,91,165,.32)');
  assert.equal(deckVars({ accent: 'var(--brand)' })['--aha-button-elevate-primary-hover'], '0 4px 12px color-mix(in srgb, var(--brand) 32%, transparent)');
});

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

test('a palette graphic colour holds 3:1 on the row surface, and a colour that already does is left as it is', () => {
  const light = deckVars({ ink: '#1A1A1A', palette: ['#E70E68', '#A8A8A8', '#F8B7D2', '#F9D976'] });
  assert.equal(light['--aha-deck-palette-1-graphic'].toUpperCase(), '#E70E68');
  for (const n of [2, 3, 4]) assert.ok(contrast(light[`--aha-deck-palette-${n}-graphic`], '#FFFFFF') >= 3, `light colour ${n}`);
  const dark = deckVars({ ink: '#FFFFFF', palette: ['#E70E68', '#F5A524'] });
  assert.equal(dark['--aha-deck-palette-2-graphic'].toUpperCase(), '#F5A524');
  assert.notEqual(dark['--aha-deck-palette-1-graphic'].toUpperCase(), '#E70E68');
  assert.ok(contrast(dark['--aha-deck-palette-1-graphic'], '#1A1A1A') > contrast('#E70E68', '#1A1A1A'));
});

test('the answer discs are lifted toward white on a dark deck and deepened toward black on a light one; the control ring is the ink on both', () => {
  const dark = deckVars({ ink: '#FFFFFF' });
  assert.equal(dark['--aha-deck-answer-wrong'], 'color-mix(in srgb, var(--aha-answer-wrong) 75%, white)');
  assert.equal(dark['--aha-deck-answer-correct'], 'color-mix(in srgb, var(--aha-answer-correct) 75%, white)');
  assert.equal(dark['--aha-deck-control-ring'], '#FFFFFF');
  const light = deckVars({ ink: '#1A1A1A' });
  assert.equal(light['--aha-deck-control-ring'], '#1A1A1A');
  assert.equal(light['--aha-deck-answer-wrong'], 'color-mix(in srgb, var(--aha-answer-wrong) 85%, black)');
  assert.equal(light['--aha-deck-answer-correct'], 'color-mix(in srgb, var(--aha-answer-correct) 85%, black)');
});
