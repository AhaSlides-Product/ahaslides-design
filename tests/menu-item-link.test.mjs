import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';

const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const libUrl = pathToFileURL(fileURLToPath(new URL('../lib/aha-menu.js', import.meta.url))).href;
const row = { label: 'Discover', description: 'All templates', shortcut: 'Mod+D' };
const items = JSON.stringify([
  { key: 'button', ...row },
  { key: 'link', ...row, href: '#discover' },
  { key: 'off', label: 'Off', href: '#off', disabled: true },
  { key: 'script', label: 'Script', href: ' JavaScript:alert(1)' },
]).replace(/"/g, '&quot;');

const page = `<!doctype html><body style="letter-spacing:2px;text-transform:uppercase">
<aha-menu id="menu" value="button" items="${items}"></aha-menu>
<script type="module">import '${libUrl}'; window.ready = true;</script>`;

test('an href row is a link that looks like a button row and leaves modified clicks to the browser', { skip }, async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'menu-link-')), 'page.html');
  writeFileSync(file, page);
  const result = await evaluateInPage(pathToFileURL(file).href, `(() => {
    const menu = document.getElementById('menu');
    const [button, link, off, script] = menu.shadowRoot.querySelectorAll('.item');
    const keys = [];
    let cancel = false;
    menu.addEventListener('select', (e) => { keys.push(e.detail.key); if (cancel) e.preventDefault(); });
    const look = (el) => {
      const s = getComputedStyle(el);
      return [s.height, s.width, s.color, s.fontSize, s.lineHeight, s.letterSpacing, s.textTransform, s.textDecorationLine, s.paddingLeft].join();
    };
    // a listener after the component's own reads what it decided, then stops the test page navigating
    const click = (el, init) => {
      let prevented;
      const stop = (e) => { prevented = e.defaultPrevented; e.preventDefault(); };
      menu.addEventListener('click', stop, { once: true });
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, cancelable: true, ...init }));
      return prevented;
    };
    const modified = ['metaKey', 'ctrlKey', 'shiftKey', 'altKey'].map((k) => click(link, { [k]: true }));
    const afterModified = { keys: keys.length, selected: link.classList.contains('selected') };
    const plain = click(link);
    const afterPlain = { keys: [...keys], checked: link.getAttribute('aria-checked') };
    cancel = true;
    const cancelled = click(link);
    cancel = false;
    const enter = link.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    // ' ' follows the link through a real click
    link.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    const hash = location.hash;
    button.click(); link.click();
    return {
      tags: [button, link, off, script].map((el) => el.localName),
      href: link.getAttribute('href'), role: link.getAttribute('role'),
      modified, afterModified, plain, afterPlain, cancelled, enter, hash,
      sameLook: (() => { menu.setAttribute('value', 'none'); return look(button) === look(link); })(),
    };
  })()`, { readyExpr: '!!window.ready && !!customElements.get("aha-menu")' });
  assert.deepEqual(result.tags, ['button', 'a', 'button', 'button']);
  assert.equal(result.href, '#discover');
  assert.equal(result.role, 'menuitemradio');
  assert.deepEqual(result.modified, [false, false, false, false]);
  assert.deepEqual(result.afterModified, { keys: 0, selected: false });
  assert.equal(result.plain, false);
  assert.deepEqual(result.afterPlain, { keys: ['link'], checked: 'true' });
  assert.equal(result.cancelled, true);
  assert.equal(result.enter, true);
  assert.equal(result.hash, '#discover');
  assert.equal(result.sameLook, true);
});
