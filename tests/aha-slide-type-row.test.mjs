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

test('aha-slide-type-row keeps focus out of the preview card and pauses its video when compact turns on', { skip }, async () => {
  const r = await withPage(fixture, async (command) => {
    const evaluate = async (expression) => (await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
    await evaluate(`customElements.whenDefined('aha-slide-type-row')`);
    await evaluate(`document.getElementById('row').setAttribute('rating', '3.6')`);
    const box = await evaluate(`(() => { const b = document.getElementById('row').getBoundingClientRect(); return [b.left + 20, b.top + 20]; })()`);
    await command('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box[0], y: box[1] });
    await evaluate('new Promise((r) => setTimeout(r, 300))');
    const peekShown = await evaluate(`getComputedStyle(document.getElementById('row').shadowRoot.querySelector('.peek')).display`);
    const focusable = await evaluate(`(() => {
      const deepActive = () => { let a = document.activeElement; while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement; return a; };
      const walk = (root, out) => { for (const el of root.querySelectorAll('*')) { out.push(el); if (el.shadowRoot) walk(el.shadowRoot, out); } return out; };
      const peek = document.getElementById('row').shadowRoot.querySelector('.peek');
      return walk(peek, []).filter((el) => el.tabIndex >= 0).filter((el) => { el.focus(); return deepActive() === el; }).map((el) => el.className || el.tagName);
    })()`);
    const paused = await evaluate(`(() => {
      const row = document.getElementById('row');
      const video = row.shadowRoot.querySelector('.video');
      let pausedCalls = 0;
      Object.defineProperty(video, 'paused', { configurable: true, get: () => pausedCalls > 0 });
      video.pause = () => { pausedCalls += 1; };
      row.setAttribute('compact', '');
      return pausedCalls;
    })()`);
    return { peekShown, focusable, paused };
  }, { readyExpr: "!!document.getElementById('row').shadowRoot" });

  assert.equal(r.peekShown, 'block');
  assert.deepEqual(r.focusable, [], 'nothing inside the aria-hidden preview takes focus');
  assert.equal(r.paused, 1, 'a playing preview video pauses when the row turns compact');
});

test('aha-slide-type-row that replaces a sibling in an already-narrow watched container turns compact at once', { skip }, async () => {
  const r = await withPage(fixture, async (command) => {
    const evaluate = async (expression) => (await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
    const settle = () => evaluate('new Promise((r) => setTimeout(r, 300))');
    await evaluate(`customElements.whenDefined('aha-slide-type-row')`);
    await evaluate(`document.getElementById('row').parentElement.append(Object.assign(document.getElementById('row').cloneNode(), { id: 'swap' }))`);
    await evaluate(`document.getElementById('column').style.width = '600px'`);
    await settle();
    await evaluate(`document.getElementById('swap').replaceWith(Object.assign(document.getElementById('row').cloneNode(), { id: 'late' }))`);
    await settle();
    return evaluate(`document.getElementById('late').shadowRoot.querySelector('.row').classList.contains('is-compact')`);
  }, { readyExpr: "!!document.getElementById('row').shadowRoot" });

  assert.equal(r, true);
});

test('aha-slide-type-row pauses a playing preview video when the video attribute is removed', { skip }, async () => {
  const r = await withPage(fixture, async (command) => {
    const evaluate = async (expression) => (await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
    await evaluate(`customElements.whenDefined('aha-slide-type-row')`);
    return evaluate(`(() => {
      const row = document.getElementById('row');
      row.setAttribute('video', './missing.mp4');
      const video = row.shadowRoot.querySelector('.video');
      let pausedCalls = 0;
      Object.defineProperty(video, 'paused', { configurable: true, get: () => pausedCalls > 0 });
      video.pause = () => { pausedCalls += 1; };
      row.removeAttribute('video');
      return pausedCalls;
    })()`);
  }, { readyExpr: "!!document.getElementById('row').shadowRoot" });

  assert.equal(r, 1, 'a hidden video does not keep playing after its source is removed');
});

test('aha-slide-type-row plays its preview video on hover and resumes it when compact turns off under the pointer', { skip }, async () => {
  const r = await withPage(fixture, async (command) => {
    const evaluate = async (expression) => (await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
    await evaluate(`customElements.whenDefined('aha-slide-type-row')`);
    await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await evaluate(`(() => {
      const row = document.getElementById('row');
      row.setAttribute('video', './missing.mp4');
      const video = row.shadowRoot.querySelector('.video');
      window.plays = 0;
      video.play = () => { window.plays += 1; return Promise.resolve(); };
    })()`);
    const box = await evaluate(`(() => { const b = document.getElementById('row').getBoundingClientRect(); return [b.left + 20, b.top + 20]; })()`);
    await command('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box[0], y: box[1] });
    await evaluate('new Promise((r) => setTimeout(r, 200))');
    const onHover = await evaluate('window.plays');
    await evaluate(`document.getElementById('row').setAttribute('compact', '')`);
    await evaluate(`document.getElementById('row').removeAttribute('compact')`);
    return { onHover, afterCompact: await evaluate('window.plays') };
  }, { readyExpr: "!!document.getElementById('row').shadowRoot" });

  assert.equal(r.onHover, 1);
  assert.equal(r.afterCompact, 2, 'the card shows again under the pointer, so its video plays again');
});
