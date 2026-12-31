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

const inStep = String.raw`(async () => {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  await wait(700);
  const first = document.createElement('aha-loader');
  document.body.append(first);
  const pose = (loader) => loader.shadowRoot.getAnimations().map((a) => Math.round(a.currentTime % loader.cycleMs));
  const opening = pose(first);
  await wait(700);
  const second = document.createElement('aha-loader');
  document.body.append(second);
  await wait(50);
  return { opening, first: pose(first), second: pose(second) };
})()`;

test('the first loader on a page opens on its loop start and a later one plays in step with it', { skip }, async () => {
  const { opening, first, second } = await withPage(fixture, async (command) => {
    await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    const { result, exceptionDetails } = await command('Runtime.evaluate', { expression: inStep, awaitPromise: true, returnByValue: true });
    assert.equal(exceptionDetails, undefined);
    return result.value;
  }, { readyExpr: '!!window.loaderFixtureReady' });
  assert.ok(opening.length > 0);
  assert.ok(opening.every((ms) => ms < 150));
  assert.ok(second.length > 0);
  assert.deepEqual(second, first);
});

const alone = String.raw`(async () => {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const pose = (loader) => loader.shadowRoot.getAnimations().map((a) => Math.round(a.currentTime % loader.cycleMs));
  const add = (hidden) => { const loader = document.createElement('aha-loader'); if (hidden) loader.style.visibility = 'hidden'; document.body.append(loader); return loader; };
  const first = add();
  await wait(700);
  first.remove();
  await wait(4100);
  const later = add();
  const laterPose = pose(later);
  later.remove();
  const hidden = add(true);
  await wait(1300);
  const beside = add();
  return { later: laterPose, hidden: pose(hidden), beside: pose(beside) };
})()`;

test('a loader that appears alone later, or beside only a hidden loader, opens on its loop start', { skip }, async () => {
  const { later, hidden, beside } = await withPage(fixture, async (command) => {
    await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    const { result, exceptionDetails } = await command('Runtime.evaluate', { expression: alone, awaitPromise: true, returnByValue: true });
    assert.equal(exceptionDetails, undefined);
    return result.value;
  }, { readyExpr: '!!window.loaderFixtureReady' });
  assert.ok(later.length > 0);
  assert.ok(later.every((ms) => ms < 150), `later: ${later}`);
  assert.ok(hidden.some((ms) => ms >= 150), `hidden: ${hidden}`);
  assert.ok(beside.length > 0);
  assert.ok(beside.every((ms) => ms < 150), `beside: ${beside}`);
});

const blank = String.raw`(async () => {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const animation = (loader) => loader.shadowRoot.getAnimations()[0];
  const add = () => { const loader = document.createElement('aha-loader'); document.body.append(loader); return loader; };
  const out = {};
  for (const gap of [250, 500, 4100]) {
    const old = add();
    await wait(700);
    const oldStart = animation(old).startTime;
    old.remove();
    await wait(gap);
    const next = add();
    out['removed' + gap] = { drift: animation(next).startTime - oldStart, cycle: old.cycleMs };
    next.remove();
    await wait(4100);
  }
  for (const gap of [300, 1300]) {
    const old = add();
    await wait(700);
    old.style.visibility = 'hidden';
    await wait(gap);
    const next = add();
    out['hidden' + gap] = { age: animation(next).currentTime % next.cycleMs };
    next.remove();
    old.remove();
    await wait(4100);
  }
  return out;
})()`;

test('a loader drawn within a second of the last visible one carries on its loop, a later one opens on the logo', { skip }, async () => {
  const out = await withPage(fixture, async (command) => {
    await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    const { result, exceptionDetails } = await command('Runtime.evaluate', { expression: blank, awaitPromise: true, returnByValue: true });
    assert.equal(exceptionDetails, undefined);
    return result.value;
  }, { readyExpr: '!!window.loaderFixtureReady' });
  const phase = ({ drift, cycle }) => Math.abs(drift % cycle);
  const missed = ['removed250', 'removed500'].filter((key) => !(phase(out[key]) < 50));
  assert.deepEqual(missed.map((key) => `${key}: ${JSON.stringify(out[key])}`), []);
  assert.ok(phase(out.removed4100) > 150, `removed4100: ${JSON.stringify(out.removed4100)}`);
  assert.ok(out.hidden300.age >= 150, `hidden300: ${JSON.stringify(out.hidden300)}`);
  assert.ok(out.hidden1300.age < 150, `hidden1300: ${JSON.stringify(out.hidden1300)}`);
});
