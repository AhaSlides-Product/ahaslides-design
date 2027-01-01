import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';

const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const lib = pathToFileURL(fileURLToPath(new URL('../lib/aha-dropdown.js', import.meta.url))).href;
const items = [{ key: 'more', label: 'More', children: [{ key: 'a', label: 'Archive every presentation in this folder and its subfolders' }] }];

// Each case sits in a 400px-wide frame, so the room on either side of the parent row is fixed.
const frame = (id, side) => `<iframe id="${id}" style="width:400px; height:300px; border:0" srcdoc="${`<!doctype html><html><body style='margin:0'>
<div style='position:absolute; top:10px; ${side}:10px'><aha-dropdown label='Actions' items='${JSON.stringify(items).replace(/'/g, '&#39;')}'></aha-dropdown></div>
<script type='module'>import '${lib}'; window.ready = true;</script>`.replace(/"/g, '&quot;')}"></iframe>`;

const page = `<!doctype html><html><body style="margin:0">${frame('near-right', 'right')}${frame('near-left', 'left')}</body></html>`;

test('a flyout that overflows flips to the other side only when that side has more room', { skip }, async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'dropdown-flip-')), 'page.html');
  writeFileSync(file, page);
  const result = await evaluateInPage(pathToFileURL(file).href, `(async () => {
    const flipped = async (id) => {
      const win = document.getElementById(id).contentWindow;
      await win.customElements.whenDefined('aha-dropdown');
      const root = win.document.querySelector('aha-dropdown').shadowRoot;
      root.querySelector('.trigger').click();
      await new Promise((r) => setTimeout(r, 300));
      const parent = root.querySelector('.item[data-key="more"]');
      parent.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 300));
      return parent.parentElement.querySelector('.flyout').classList.contains('flip');
    };
    return { nearRight: await flipped('near-right'), nearLeft: await flipped('near-left') };
  })()`, { readyExpr: '[...document.querySelectorAll("iframe")].every((f) => f.contentWindow && f.contentWindow.ready)' });
  assert.deepEqual(result, { nearRight: true, nearLeft: false });
});
