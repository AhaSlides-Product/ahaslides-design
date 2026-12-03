import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { withPage, resolveChrome } from '../cdp.mjs';

const fixture = pathToFileURL(fileURLToPath(new URL('./aha-slide-type-row.html', import.meta.url))).href;
const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';

test('aha-slide-type-row turns compact from the named container width and falls back from a broken still to the icon', { skip }, async () => {
  const r = await withPage(fixture, async (command) => {
    const evaluate = async (expression) => (await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
    const settle = () => evaluate('new Promise((r) => setTimeout(r, 300))');
    const state = () => evaluate(`(() => { const s = document.getElementById('row').shadowRoot;
      return { compact: s.querySelector('.row').classList.contains('is-compact'), tryShown: getComputedStyle(s.querySelector('.try')).visibility,
        peek: getComputedStyle(s.querySelector('.peek')).display, still: s.querySelector('.still').hidden, icon: s.querySelector('.media-icon').hidden, tryLabel: s.querySelector('.try').getAttribute('aria-label') }; })()`);
    const hover = async () => {
      const box = await evaluate(`(() => { const b = document.getElementById('row').getBoundingClientRect(); return [b.left + 20, b.top + 20]; })()`);
      await command('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box[0], y: box[1] });
      await settle();
    };
    await evaluate(`customElements.whenDefined('aha-slide-type-row')`);
    await hover();
    const wide = await state();
    await evaluate(`document.getElementById('column').style.width = '600px'`);
    await hover();
    const narrow = await state();
    await evaluate(`document.getElementById('column').style.width = '900px'`);
    await settle();
    const wideAgain = await state();
    return { wide, narrow, wideAgain };
  }, { readyExpr: "!!document.getElementById('row').shadowRoot" });

  assert.equal(r.wide.compact, false);
  assert.equal(r.wide.peek, 'block');
  assert.equal(r.narrow.compact, true);
  assert.equal(r.narrow.peek, 'none');
  assert.equal(r.narrow.tryShown, 'visible');
  assert.equal(r.wideAgain.compact, false);
  assert.deepEqual([r.wide.still, r.wide.icon], [true, false], 'a still that fails to load gives way to the icon');
  assert.equal(r.wide.tryLabel, 'Try Correct Order');
});
