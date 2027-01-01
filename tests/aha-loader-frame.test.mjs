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
  let draws = 0;
  const request = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (step) => { draws++; return request(step); };
  const dots = () => loader.shadowRoot.querySelectorAll('.dot').length;
  const at = async (px, expected) => {
    loader.style.setProperty('--aha-loader-size', px + 'px');
    const deadline = performance.now() + 5000;
    while (dots() !== expected && performance.now() < deadline) await wait(20);
    return dots();
  };
  loader.style.setProperty('--aha-loader-size', '48px');
  frame.contentDocument.body.append(loader);
  await wait(200);
  const shown = [dots(), await at(78, 6), await at(32, 4)];
  const animating = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  draws = 0;
  await wait(500);
  const drawsBefore = draws;
  frame.remove();
  await wait(200);
  errors = 0;
  draws = 0;
  await wait(500);
  const afterRemoval = { errors, draws };
  document.body.append(loader);
  await wait(200);
  return { shown, animating, drawsBefore, afterRemoval, moved: [await at(78, 6), await at(48, 4)] };
})()`;

const measure = (motion) => withPage(fixture, async (command) => {
  await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: motion }] });
  const { result, exceptionDetails } = await command('Runtime.evaluate', { expression: run, awaitPromise: true, returnByValue: true });
  assert.equal(exceptionDetails, undefined);
  return result.value;
}, { readyExpr: '!!window.loaderFixtureReady' });

for (const motion of ['no-preference', 'reduce']) {
  test(`a loader whose frame is removed goes quiet and works again when moved back to the page (motion: ${motion})`, { skip }, async () => {
    const { shown, animating, drawsBefore, afterRemoval, moved } = await measure(motion);
    assert.equal(animating, motion === 'no-preference');
    if (animating) assert.ok(drawsBefore > 0);
    assert.deepEqual(shown, [4, 6, 4]);
    assert.deepEqual(afterRemoval, { errors: 0, draws: 0 });
    assert.deepEqual(moved, [6, 4]);
  });
}

const handOver = String.raw`(async () => {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const pose = (loader) => loader.shadowRoot.getAnimations().map((a) => Math.round(a.currentTime % loader.cycleMs));
  const add = async () => { const loader = document.createElement('aha-loader'); document.body.append(loader); await wait(50); return loader; };
  await wait(700);
  const first = await add();
  const opening = pose(first);
  await wait(700);
  const beside = await add();
  const besidePose = pose(beside);
  await wait(700);
  first.remove();
  beside.remove();
  const after = await add();
  return { opening, beside: besidePose, after: pose(after) };
})()`;

test('every loader opens on its loop start, also one drawn beside or right after a visible one', { skip }, async () => {
  const poses = await withPage(fixture, async (command) => {
    await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    const { result, exceptionDetails } = await command('Runtime.evaluate', { expression: handOver, awaitPromise: true, returnByValue: true });
    assert.equal(exceptionDetails, undefined);
    return result.value;
  }, { readyExpr: '!!window.loaderFixtureReady' });
  for (const [name, pose] of Object.entries(poses)) {
    assert.ok(pose.length > 0, name);
    assert.ok(pose.every((ms) => ms < 150), `${name}: ${pose}`);
  }
});
