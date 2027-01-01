import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';

const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const lib = pathToFileURL(fileURLToPath(new URL('../lib/aha-dropdown.js', import.meta.url))).href;
const attr = (value) => JSON.stringify(value).replace(/"/g, '&quot;');
const items = [
  { key: 'rename', label: 'Rename', icon: 'system-pencil-simple' },
  { key: 'more', label: 'More', icon: 'system-gear', children: [{ key: 'a', label: 'Archive' }] },
];

const page = `<!doctype html><html dir="rtl"><body style="margin:0">
<div style="position:absolute; top:20px; right:400px"><aha-dropdown id="rtl" label="Actions" items="${attr(items)}"></aha-dropdown></div>
<script type="module">import '${lib}'; window.ready = true;</script>`;

test('under dir="rtl" menu rows start on the right: label text, leading icon, the submenu flyout and its arrow keys follow the document direction', { skip }, async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'dropdown-rtl-')), 'page.html');
  writeFileSync(file, page);
  const result = await evaluateInPage(pathToFileURL(file).href, `(async () => {
    const dd = document.getElementById('rtl'); const root = dd.shadowRoot;
    root.querySelector('.trigger').click();
    await new Promise((r) => setTimeout(r, 300));
    const row = root.querySelector('.item[data-key="rename"]');
    const label = row.querySelector('.label'); const icon = row.querySelector('aha-icon');
    const range = document.createRange(); range.selectNodeContents(label);
    const text = range.getBoundingClientRect(); const box = label.getBoundingClientRect();
    const parent = root.querySelector('.item[data-key="more"]');
    parent.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
    await new Promise((r) => setTimeout(r, 300));
    const fly = parent.parentElement.querySelector('.flyout').getBoundingClientRect();
    const key = (el, k) => { el.focus(); el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, composed: true })); return new Promise((r) => setTimeout(r, 300)); };
    await key(parent.parentElement.querySelector('.flyout .item'), 'ArrowRight');
    const closedByRight = parent.getAttribute('aria-expanded') === 'false';
    await key(parent, 'ArrowLeft');
    const openedByLeft = parent.getAttribute('aria-expanded') === 'true';
    return { textAtStart: Math.abs(box.right - text.right) < 2, iconOnRight: icon.getBoundingClientRect().left > box.right,
      flyoutOnLeft: fly.right <= parent.getBoundingClientRect().left + 1, closedByRight, openedByLeft };
  })()`, { readyExpr: '!!window.ready && !!customElements.get("aha-dropdown")' });
  assert.deepEqual(result, { textAtStart: true, iconOnRight: true, flyoutOnLeft: true, closedByRight: true, openedByLeft: true });
});
