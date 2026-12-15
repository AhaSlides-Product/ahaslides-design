import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keyboardIssues } from '../keyboard.mjs';

const ct = (keyboard, extra = {}) => ({ tier: 'leaf-lit', props: [], a11y: { keyboard }, ...extra });

test('a static claim on source with a native control needs a note', () => {
  const src = 'this.shadowRoot.innerHTML = `<button part="close"></button>`;';
  const issues = keyboardIssues(ct({ focusable: false, basis: 'lib/x.js' }), src);
  assert.equal(issues.length, 1);
  assert.match(issues[0], /native control/);
  assert.deepEqual(keyboardIssues(ct({ focusable: false, basis: 'lib/x.js', note: 'the button is slotted by the author' }), src), []);
});

test('a control mentioned only in a comment does not count', () => {
  assert.deepEqual(keyboardIssues(ct({ focusable: false, basis: 'lib/x.js' }), '/* wraps a <button> */ const a = 1;'), []);
});

test('a focusable contract with a disabled prop must say what disabled does', () => {
  const kb = { focusable: true, keys: [{ keys: ['Enter'], action: 'opens' }], focus: { tab: 'one tab stop' }, notSupported: [], basis: 'lib/x.js' };
  const issues = keyboardIssues(ct(kb, { props: [{ name: 'disabled' }] }), '');
  assert.deepEqual(issues, ['a11y.keyboard.focus.disabled: the component has a disabled prop, so say what disabled does to focus']);
});

test('key names are checked', () => {
  const kb = { focusable: true, keys: [{ keys: ['Esc'], action: 'closes' }], focus: { tab: 'one tab stop' }, notSupported: [], basis: 'lib/x.js' };
  assert.match(keyboardIssues(ct(kb), '').join(), /"Esc" is not a key name/);
});
