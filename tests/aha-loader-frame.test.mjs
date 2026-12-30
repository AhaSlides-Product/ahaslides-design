import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { withPage, resolveChrome } from '../cdp.mjs';

const fixture = pathToFileURL(fileURLToPath(new URL('./aha-loader-frame.html', import.meta.url))).href;
const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';

const run = String.raw`(async () => {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  let errors = 0;
  addEventListener('error', () => { errors++; });
  const frame = document.getElementById('frame');
  const loader = document.createElement('aha-loader');
  const cycles = [];
  loader.addEventListener('aha-loader-cycle', () => cycles.push(1));
  const dots = () => loader.shadowRoot.querySelectorAll('.dot').length;
  const at = async (px) => { loader.style.setProperty('--aha-loader-size', px + 'px'); await wait(200); return dots(); };
  loader.style.setProperty('--aha-loader-size', '48px');
  frame.contentDocument.body.append(loader);
  await wait(200);
  const shown = [dots(), await at(78), await at(32)];
  const animating = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (animating) await wait(2300);
  const cyclesBefore = cycles.length;
  frame.remove();
  await wait(200);
  errors = 0;
  cycles.length = 0;
  await wait(animating ? 2300 : 500);
  const afterRemoval = { errors, cycles: cycles.length };
  document.body.append(loader);
  await wait(200);
  return { shown, animating, cyclesBefore, afterRemoval, moved: [await at(78), await at(48)] };
})()`;

const measure = (motion) => withPage(fixture, async (command) => {
  await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: motion }] });
  const { result, exceptionDetails } = await command('Runtime.evaluate', { expression: run, awaitPromise: true, returnByValue: true });
  assert.equal(exceptionDetails, undefined);
  return result.value;
}, { readyExpr: '!!window.loaderFixtureReady' });

for (const motion of ['no-preference', 'reduce']) {
  test(`a loader whose frame is removed goes quiet and works again when moved back to the page (motion: ${motion})`, { skip }, async () => {
    const { shown, animating, cyclesBefore, afterRemoval, moved } = await measure(motion);
    assert.equal(animating, motion === 'no-preference');
    if (animating) assert.ok(cyclesBefore > 0);
    assert.deepEqual(shown, [4, 6, 4]);
    assert.deepEqual(afterRemoval, { errors: 0, cycles: 0 });
    assert.deepEqual(moved, [6, 4]);
  });
}
