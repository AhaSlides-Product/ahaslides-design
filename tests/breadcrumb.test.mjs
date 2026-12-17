import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.HTMLElement = class {};
const { AhaBreadcrumb } = await import('../lib/aha-breadcrumb.js');

const ITEMS = [{ label: 'Home', href: '/' }, { label: 'Games', href: '/games' }, { label: 'Christmas quizzes', href: '/games/xmas' }];

function render(attrs) {
  const el = Object.create(AhaBreadcrumb.prototype);
  el.getAttribute = (n) => (n === 'items' ? JSON.stringify(ITEMS) : attrs[n] ?? null);
  el.hasAttribute = (n) => n in attrs;
  el.shadowRoot = { innerHTML: '', querySelectorAll: () => [], querySelector: () => null };
  el._render();
  return el.shadowRoot.innerHTML;
}

test('by default the last crumb is the current page, not a link', () => {
  const html = render({});
  assert.match(html, /aria-current="page">Christmas quizzes/);
  assert.equal((html.match(/<a class="crumb"/g) || []).length, 2);
});

test('no-current renders the last crumb with an href as a link', () => {
  const html = render({ 'no-current': '' });
  assert.doesNotMatch(html, /aria-current/);
  assert.equal((html.match(/<a class="crumb"/g) || []).length, 3);
});
