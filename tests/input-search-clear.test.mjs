import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { withPage, resolveChrome } from '../cdp.mjs';

const fixture = pathToFileURL(fileURLToPath(new URL('./input-search-clear.html', import.meta.url))).href;
const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';

test('a search aha-input shows only the DS clear, never the browser search ✕, and still clears', { skip }, async () => {
  const r = await withPage(fixture, async (command) => {
    const evaluate = async (expression) => (await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
    await command('DOM.enable');
    await command('CSS.enable');
    const { root } = await command('DOM.getDocument', { depth: -1, pierce: true });
    const cancels = [];
    const walk = (node) => {
      if (node.pseudoType === undefined && (node.attributes || []).some((v, i, a) => i % 2 === 0 && v === 'pseudo' && a[i + 1] === '-webkit-search-cancel-button')) cancels.push(node);
      for (const child of [...(node.children || []), ...(node.shadowRoots || [])]) walk(child);
    };
    walk(root);
    const nativeDisplays = [];
    for (const node of cancels) {
      const { computedStyle } = await command('CSS.getComputedStyleForNode', { nodeId: node.nodeId });
      nativeDisplays.push(computedStyle.find((p) => p.name === 'display').value);
    }
    const dsClear = await evaluate(`Object.fromEntries(['search-clearable', 'search-plain', 'text-plain'].map((id) => {
      const clear = document.getElementById(id).shadowRoot.querySelector('.clear');
      return [id, clear ? !clear.hidden : null];
    }))`);
    const cleared = await evaluate(`(async () => {
      const el = document.getElementById('search-plain');
      let detail = null;
      el.addEventListener('clear', (e) => { detail = e.detail; });
      el.shadowRoot.querySelector('.clear').click();
      return { value: el.value, field: el.shadowRoot.querySelector('.field').value, type: el.shadowRoot.querySelector('.field').type, detail };
    })()`);
    return { nativeDisplays, dsClear, cleared };
  }, { readyExpr: '!!window.inputSearchFixtureReady' });

  assert.equal(r.nativeDisplays.length, 2, 'both search fields carry a native cancel button in the UA shadow tree');
  assert.deepEqual(r.nativeDisplays, ['none', 'none']);
  assert.deepEqual(r.dsClear, { 'search-clearable': true, 'search-plain': true, 'text-plain': null });
  assert.deepEqual(r.cleared, { value: '', field: '', type: 'search', detail: { value: '' } });
});
