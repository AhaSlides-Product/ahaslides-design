import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';

const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const lib = pathToFileURL(fileURLToPath(new URL('../lib/aha-pause-hint.js', import.meta.url))).href;

async function run(body, attrs = 'seconds="0.6" press-anywhere mode="click"') {
  const file = join(mkdtempSync(join(tmpdir(), 'pause-hint-')), 'page.html');
  writeFileSync(file, `<!doctype html><html lang="en"><body style="margin:0;width:375px">
<main style="display:flex;flex-direction:column;padding:16px"><aha-pause-hint ${attrs}></aha-pause-hint>
<button id="option">Option A</button><label id="lbl"><span id="inner">inside a label</span></label><p id="blank">blank area</p></main>
<script type="module">import '${lib}'; await customElements.whenDefined('aha-pause-hint'); window.ready = true;</script>`);
  return evaluateInPage(pathToFileURL(file).href, `(async () => {
    const hint = document.querySelector('aha-pause-hint');
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const press = (target) => {
      target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, isPrimary: true, pointerType: 'mouse', button: 0 }));
      target.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, composed: true, isPrimary: true, pointerType: 'mouse', button: 0 }));
    };
    const shown = () => [...hint.shadowRoot.querySelectorAll('.line > span.on')].map((s) => s.textContent);
    const events = [];
    for (const type of ['aha-pause', 'aha-resume', 'aha-timeout']) document.addEventListener(type, () => events.push(type));
    ${body}
  })()`, { readyExpr: 'window.ready === true' });
}

test('a press on a control or inside a label leaves the countdown running; a press elsewhere and Space toggle it', { skip }, async () => {
  const r = await run(`
    hint.start();
    press(document.getElementById('option'));
    press(document.getElementById('inner'));
    const afterControls = hint.state;
    press(document.getElementById('blank'));
    const afterBlank = hint.state;
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    const afterSpace = hint.state;
    document.getElementById('option').focus();
    document.getElementById('option').dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    return { afterControls, afterBlank, afterSpace, afterSpaceOnControl: hint.state, events };`);
  assert.equal(r.afterControls, 'running');
  assert.equal(r.afterBlank, 'paused');
  assert.equal(r.afterSpace, 'running');
  assert.equal(r.afterSpaceOnControl, 'running');
  assert.deepEqual(r.events, ['aha-pause', 'aha-resume']);
});

test('a pause holds with no limit and resume continues with the time that was left; timeout fires once', { skip }, async () => {
  const r = await run(`
    hint.start();
    await wait(250);
    hint.pause();
    const held = hint.remaining;
    await wait(700);
    const stillPaused = hint.state, heldAfter = hint.remaining, pausedText = shown();
    hint.resume();
    const resumedAt = performance.now();
    await new Promise((res) => document.addEventListener('aha-timeout', res, { once: true }));
    const ranFor = performance.now() - resumedAt;
    await wait(300);
    return { held, heldAfter, stillPaused, pausedText, ranFor, state: hint.state, shownAfter: shown(), events };`);
  assert.equal(r.stillPaused, 'paused');
  assert.equal(r.heldAfter, r.held);
  assert.deepEqual(r.pausedText, ['Paused. Click anywhere to continue']);
  assert.ok(r.held > 200 && r.held < 400, `held ${r.held}ms of 600`);
  assert.ok(Math.abs(r.ranFor - r.held) < 120, `ran ${r.ranFor}ms after resume, ${r.held}ms were left`);
  assert.equal(r.state, 'idle');
  assert.deepEqual(r.shownAfter, []);
  assert.deepEqual(r.events, ['aha-pause', 'aha-resume', 'aha-timeout']);
});

test('the row keeps its height idle, running and paused, and the wording follows the last pointer', { skip }, async () => {
  const r = await run(`
    const height = () => hint.getBoundingClientRect().height;
    const idle = height();
    hint.start();
    const running = [height(), shown()];
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
    const touch = shown();
    hint.pause();
    const paused = [height(), shown()];
    return { idle, running, touch, paused };`, 'seconds="2" tap-label="Chạm vào bất kỳ đâu để tạm dừng ({n}s)"');
  assert.ok(r.idle >= 24);
  assert.equal(r.running[0], r.idle);
  assert.equal(r.paused[0], r.idle);
  assert.match(r.running[1][0], /^(Click|Chạm) .*\(2s\)$/);
  assert.deepEqual(r.touch, ['Chạm vào bất kỳ đâu để tạm dừng (2s)']);
  assert.deepEqual(r.paused[1], ['Paused. Tap anywhere to continue']);
});
