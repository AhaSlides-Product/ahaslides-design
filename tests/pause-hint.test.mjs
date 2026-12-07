import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';

const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const lib = pathToFileURL(fileURLToPath(new URL('../lib/aha-pause-hint.js', import.meta.url))).href;

async function run(body, attrs = 'seconds="0.6" hold-anywhere mode="click"') {
  const file = join(mkdtempSync(join(tmpdir(), 'pause-hint-')), 'page.html');
  writeFileSync(file, `<!doctype html><html lang="en"><body style="margin:0;width:375px">
<main style="display:flex;flex-direction:column;padding:16px"><aha-pause-hint ${attrs}></aha-pause-hint>
<button id="option">Option A</button><label id="lbl"><span id="inner">inside a label</span></label><p id="blank">blank area</p></main>
<script type="module">import '${lib}'; await customElements.whenDefined('aha-pause-hint'); window.ready = true;</script>`);
  return evaluateInPage(pathToFileURL(file).href, `(async () => {
    const hint = document.querySelector('aha-pause-hint');
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const pointer = (type, target) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, isPrimary: true, pointerId: 1, pointerType: 'mouse', button: 0 }));
    const key = (type, target, repeat = false) => target.dispatchEvent(new KeyboardEvent(type, { key: ' ', bubbles: true, cancelable: true, repeat }));
    const shown = () => [...hint.shadowRoot.querySelectorAll('.line > span.on')].map((s) => s.textContent);
    const events = [];
    for (const type of ['aha-pause', 'aha-resume', 'aha-timeout']) document.addEventListener(type, () => events.push(type));
    ${body}
  })()`, { readyExpr: 'window.ready === true' });
}

test('holding anywhere off a control pauses until release; holding a control or Space on a button does nothing', { skip }, async () => {
  const r = await run(`
    hint.start();
    for (const id of ['option', 'inner']) { pointer('pointerdown', document.getElementById(id)); pointer('pointerup', document.getElementById(id)); }
    const afterControls = hint.state;
    pointer('pointerdown', document.getElementById('blank'));
    const held = hint.remaining;
    await wait(300);
    const whileHeld = [hint.state, hint.remaining];
    pointer('pointerup', document.body);
    const released = hint.state;
    pointer('pointerdown', document.getElementById('blank'));
    pointer('pointercancel', document.body);
    const afterCancel = hint.state;
    document.getElementById('option').focus();
    const onButton = key('keydown', document.getElementById('option'));
    const afterSpaceOnControl = hint.state;
    key('keyup', document.getElementById('option'));
    return { afterControls, held, whileHeld, released, afterCancel, onButton, afterSpaceOnControl, events };`);
  assert.equal(r.afterControls, 'running');
  assert.deepEqual(r.whileHeld, ['paused', r.held]);
  assert.equal(r.released, 'running');
  assert.equal(r.afterCancel, 'running');
  assert.equal(r.onButton, true);
  assert.equal(r.afterSpaceOnControl, 'running');
  assert.deepEqual(r.events, ['aha-pause', 'aha-resume', 'aha-pause', 'aha-resume']);
});

test('a hold also ends, with the time left, on window blur, the mouse leaving the page, the page hiding and a scroll', { skip }, async () => {
  const r = await run(`
    hint.start();
    const blank = document.getElementById('blank');
    let hidden = false;
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hidden ? 'hidden' : 'visible') });
    const ends = {
      blur: () => window.dispatchEvent(new Event('blur')),
      mouseleave: () => document.documentElement.dispatchEvent(new MouseEvent('mouseleave')),
      hidden: () => { hidden = true; document.dispatchEvent(new Event('visibilitychange')); hidden = false; },
      scroll: () => document.dispatchEvent(new Event('scroll')),
    };
    const after = {};
    for (const [name, end] of Object.entries(ends)) {
      pointer('pointerdown', blank);
      const held = hint.state;
      end();
      after[name] = [held, hint.state];
    }
    return { after, events };`);
  for (const name of ['blur', 'mouseleave', 'hidden', 'scroll']) assert.deepEqual(r.after[name], ['paused', 'running'], name);
  assert.equal(r.events.length, 8);
});

test('holding Space pauses through key repeat and keyup resumes with the time left; timeout fires once', { skip }, async () => {
  const r = await run(`
    hint.start();
    await wait(250);
    const first = key('keydown', document.body);
    const held = hint.remaining;
    const repeat = key('keydown', document.body, true);
    await wait(700);
    const stillPaused = hint.state, heldAfter = hint.remaining, pausedText = shown();
    key('keyup', document.body);
    const resumedAt = performance.now();
    await new Promise((res) => document.addEventListener('aha-timeout', res, { once: true }));
    const ranFor = performance.now() - resumedAt;
    pointer('pointerdown', document.getElementById('blank'));
    await wait(300);
    return { first, repeat, held, heldAfter, stillPaused, pausedText, ranFor, state: hint.state, shownAfter: shown(), events };`);
  assert.equal(r.first, false);
  assert.equal(r.repeat, false);
  assert.equal(r.stillPaused, 'paused');
  assert.equal(r.heldAfter, r.held);
  assert.deepEqual(r.pausedText, ['Paused. Release to continue']);
  assert.ok(r.held > 200 && r.held < 400, `held ${r.held}ms of 600`);
  assert.ok(Math.abs(r.ranFor - r.held) < 120, `ran ${r.ranFor}ms after release, ${r.held}ms were left`);
  assert.equal(r.state, 'idle');
  assert.deepEqual(r.shownAfter, []);
  assert.deepEqual(r.events, ['aha-pause', 'aha-resume', 'aha-timeout']);
});

test('the row keeps its height idle, running and paused, with equal gaps above and below; the wording follows the last pointer and the locale, and a label attribute overrides it', { skip }, async () => {
  const r = await run(`
    const height = () => hint.getBoundingClientRect().height;
    const line = hint.shadowRoot.querySelector('.line').getBoundingClientRect();
    const box = hint.getBoundingClientRect();
    const gaps = [line.top - box.top, box.bottom - line.bottom];
    const idle = height();
    hint.start();
    const running = [height(), shown()];
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
    const touch = shown();
    hint.pause();
    const paused = [height(), shown()];
    hint.setAttribute('paused-label', 'Held');
    const overridden = shown();
    return { gaps, idle, running, touch, paused, overridden };`, 'seconds="2" locale="vi"');
  assert.deepEqual(r.gaps, [16, 16]);
  assert.ok(r.idle >= 56);
  assert.equal(r.running[0], r.idle);
  assert.equal(r.paused[0], r.idle);
  assert.match(r.running[1][0], /^(Nhấp|Chạm) và giữ để tạm dừng \(2 giây\)$/);
  assert.deepEqual(r.touch, ['Chạm và giữ để tạm dừng (2 giây)']);
  assert.deepEqual(r.paused[1], ['Đã tạm dừng. Thả ra để tiếp tục']);
  assert.deepEqual(r.overridden, ['Held']);
});
