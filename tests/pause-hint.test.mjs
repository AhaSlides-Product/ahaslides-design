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
<button id="option">Option A</button><div id="card" tabindex="0">focusable card</div><label id="lbl"><span id="inner">inside a label</span></label><p id="blank">blank area</p></main>
<script type="module">import '${lib}'; await customElements.whenDefined('aha-pause-hint'); window.ready = true;</script>`);
  return evaluateInPage(pathToFileURL(file).href, `(async () => {
    const hint = document.querySelector('aha-pause-hint');
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const pointer = (type, target, extra = {}) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, isPrimary: true, pointerId: 1, pointerType: 'mouse', button: 0, ...extra }));
    const key = (type, target, repeat = false, extra = {}) => target.dispatchEvent(new KeyboardEvent(type, { key: ' ', bubbles: true, cancelable: true, repeat, ...extra }));
    const menu = () => document.getElementById('blank').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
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

test('a hold also ends, with the time left, on window blur, the mouse leaving the page and the page hiding, but not on a scroll', { skip }, async () => {
  const r = await run(`
    hint.start();
    const blank = document.getElementById('blank');
    let hidden = false;
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hidden ? 'hidden' : 'visible') });
    const ends = {
      blur: () => window.dispatchEvent(new Event('blur')),
      mouseleave: () => document.documentElement.dispatchEvent(new MouseEvent('mouseleave')),
      hidden: () => { hidden = true; document.dispatchEvent(new Event('visibilitychange')); hidden = false; },
    };
    const after = {};
    for (const [name, end] of Object.entries(ends)) {
      pointer('pointerdown', blank);
      const held = hint.state;
      end();
      after[name] = [held, hint.state];
    }
    pointer('pointerdown', blank);
    window.dispatchEvent(new Event('scroll'));
    const afterScroll = hint.state;
    pointer('pointerup', blank);
    return { after, afterScroll, events };`);
  for (const name of ['blur', 'mouseleave', 'hidden']) assert.deepEqual(r.after[name], ['paused', 'running'], name);
  assert.equal(r.afterScroll, 'paused');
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
    window.matchMedia = () => ({ matches: true });
    hint.start();
    const running = [height(), shown()];
    window.matchMedia = () => ({ matches: false });
    hint.start();
    const noHover = shown();
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
    const touch = shown();
    hint.pause();
    const paused = [height(), shown()];
    hint.setAttribute('paused-label', 'Held');
    const overridden = shown();
    hint.removeAttribute('paused-label');
    hint.locale = 'kr';
    const korean = [hint.getAttribute('locale'), shown()];
    hint.locale = null;
    return { gaps, idle, running, noHover, touch, paused, overridden, korean, wording: hint.wording, inputMode: hint.inputMode, unset: hint.hasAttribute('locale') };`, 'seconds="2" locale="vi"');
  assert.deepEqual(r.gaps, [16, 16]);
  assert.ok(r.idle >= 56);
  assert.equal(r.running[0], r.idle);
  assert.equal(r.paused[0], r.idle);
  assert.deepEqual(r.running[1], ['Nhấp và giữ để tạm dừng (2 giây)']);
  assert.deepEqual(r.noHover, ['Chạm và giữ để tạm dừng (2 giây)']);
  assert.deepEqual(r.touch, ['Chạm và giữ để tạm dừng (2 giây)']);
  assert.deepEqual(r.paused[1], ['Đã tạm dừng. Thả ra để tiếp tục']);
  assert.deepEqual(r.overridden, ['Held']);
  assert.equal(r.korean[0], 'kr');
  assert.match(r.korean[1][0], /^[\uAC00-\uD7A3]/);
  assert.equal(r.wording, 'tap');
  assert.equal(r.inputMode, '');
  assert.equal(r.unset, false);
});

test('a hold cut short by a disconnect or by removing hold-anywhere resumes instead of staying paused', { skip }, async () => {
  const r = await run(`
    const blank = document.getElementById('blank');
    hint.start({ seconds: 5 });
    pointer('pointerdown', blank);
    const held = hint.state;
    const parent = hint.parentNode;
    hint.remove();
    parent.prepend(hint);
    const afterReconnect = hint.state;
    pointer('pointerdown', blank);
    const heldAgain = hint.state;
    hint.removeAttribute('hold-anywhere');
    const afterOptOut = hint.state;
    pointer('pointerdown', blank);
    const ignored = hint.state;
    return { held, afterReconnect, heldAgain, afterOptOut, ignored };`);
  assert.deepEqual([r.held, r.afterReconnect, r.heldAgain, r.afterOptOut, r.ignored], ['paused', 'running', 'paused', 'running', 'running']);
});

test('a release never undoes a pause() by the page; start() and reset() drop a hold; a non-primary pointer is ignored', { skip }, async () => {
  const r = await run(`
    const blank = document.getElementById('blank');
    hint.start({ seconds: 5 });
    pointer('pointerdown', blank);
    hint.pause();
    pointer('pointerup', blank);
    const afterRelease = hint.state;
    hint.resume();
    const afterResume = hint.state;
    pointer('pointerdown', blank);
    hint.resume();
    const resumeWhileHeld = hint.state;
    pointer('pointerup', blank);
    const releasedAfterResume = hint.state;
    pointer('pointerdown', blank);
    hint.start({ seconds: 5 });
    const restarted = hint.state;
    pointer('pointerup', blank);
    pointer('pointerdown', blank);
    const heldAfterRestart = hint.state;
    hint.reset();
    pointer('pointerup', blank);
    const afterReset = hint.state;
    hint.start({ seconds: 5 });
    pointer('pointerdown', blank, { isPrimary: false, pointerId: 2 });
    const secondary = hint.state;
    return { afterRelease, afterResume, resumeWhileHeld, releasedAfterResume, restarted, heldAfterRestart, afterReset, secondary };`);
  assert.deepEqual(r, { afterRelease: 'paused', afterResume: 'running', resumeWhileHeld: 'paused', releasedAfterResume: 'running',
    restarted: 'running', heldAfterRestart: 'paused', afterReset: 'idle', secondary: 'running' });
});

test('Space with a modifier, an already handled key or focus on a focusable element does not hold; after blur ends a Space hold its repeats do not scroll; a touch hold blocks the long-press menu', { skip }, async () => {
  const r = await run(`
    hint.start({ seconds: 5 });
    key('keydown', document.body, false, { shiftKey: true });
    const shift = hint.state;
    const handled = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    handled.preventDefault();
    document.body.dispatchEvent(handled);
    const prevented = hint.state;
    document.getElementById('card').focus();
    key('keydown', document.getElementById('card'));
    const onCard = hint.state;
    key('keyup', document.getElementById('card'));
    key('keydown', document.body);
    window.dispatchEvent(new Event('blur'));
    const afterBlur = hint.state;
    const repeatScrolls = key('keydown', document.body, true);
    key('keyup', document.body);
    const nextRepeat = key('keydown', document.body, true);
    pointer('pointerdown', document.getElementById('blank'), { pointerType: 'touch' });
    const menuWhileHeld = menu();
    pointer('pointerup', document.getElementById('blank'), { pointerType: 'touch' });
    const menuAfter = menu();
    return { shift, prevented, onCard, afterBlur, repeatScrolls, nextRepeat, menuWhileHeld, menuAfter };`);
  assert.deepEqual(r, { shift: 'running', prevented: 'running', onCard: 'running', afterBlur: 'running', repeatScrolls: false, nextRepeat: true, menuWhileHeld: false, menuAfter: true });
});

test('the live region speaks on start, pause and resume but not on a tick; the timeout fires once after a reconnect past the end', { skip }, async () => {
  const r = await run(`
    const status = hint.shadowRoot.querySelector('.status');
    const said = [];
    new MutationObserver(() => said.push(status.textContent)).observe(status, { childList: true, characterData: true, subtree: true });
    hint.start({ seconds: 1.4 });
    await wait(0);
    const before = shown();
    await wait(600);
    const after = shown();
    hint.pause();
    await wait(0);
    hint.resume();
    await wait(0);
    const parent = hint.parentNode;
    hint.remove();
    await wait(1000);
    parent.prepend(hint);
    await wait(200);
    return { said, before, after, events };`, 'seconds="2" hold-anywhere mode="click"');
  assert.deepEqual(r.before, ['Click and hold to pause (2s)']);
  assert.deepEqual(r.after, ['Click and hold to pause (1s)']);
  assert.deepEqual(r.said, ['Click and hold to pause (2s)', 'Paused. Release to continue', 'Click and hold to pause (1s)', '']);
  assert.deepEqual(r.events, ['aha-pause', 'aha-resume', 'aha-timeout']);
});
