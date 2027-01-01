import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';

const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const lib = pathToFileURL(fileURLToPath(new URL('../lib/aha-dropdown.js', import.meta.url))).href;
const items = JSON.stringify([{ key: 'a', label: 'A' }, { key: 'b', label: 'B' }]).replace(/"/g, '&quot;');

const page = `<!doctype html><body>
<div id="rowA"><aha-dropdown id="dd" label="Actions" items="${items}"></aha-dropdown></div><div id="rowB"></div>
<script type="module">import '${lib}'; window.ready = true;</script>`;

test('a menu moved to another row still emits one select per Enter', { skip }, async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'dropdown-reattach-')), 'page.html');
  writeFileSync(file, page);
  const result = await evaluateInPage(pathToFileURL(file).href, `(async () => {
    const host = document.getElementById('dd');
    const selected = [];
    host.addEventListener('select', (e) => selected.push(e.detail.key));
    const pick = async () => {
      const root = host.shadowRoot;
      const key = (target, k) => target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, composed: true, cancelable: true }));
      const trigger = root.querySelector('.trigger');
      trigger.focus();
      key(trigger, 'Enter');
      await new Promise((r) => setTimeout(r, 300));
      key(root.querySelector('.item'), 'Enter');
      return selected.length;
    };
    await pick();
    const before = selected.length;
    document.getElementById('rowB').appendChild(host);
    document.getElementById('rowA').appendChild(host);
    document.getElementById('rowB').appendChild(host);
    await pick();
    return { before, after: selected.length - before };
  })()`, { readyExpr: 'window.ready === true' });
  assert.deepEqual(result, { before: 1, after: 1 });
});
