import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, measureAtViewports, resolveChrome } from '../cdp.mjs';

const fixture = pathToFileURL(fileURLToPath(new URL('./image-preview-host-backdrop.html', import.meta.url))).href;
const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const ready = { readyExpr: '!!window.previewReady', timeout: 45000 };

const layout = String.raw`(async () => {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const seen = {};
  for (const id of ['tall', 'wide', 'default']) {
    const preview = document.getElementById(id);
    const root = preview.shadowRoot;
    preview.show();
    await wait(350);
    const picture = root.querySelector('.pv-img').getBoundingClientRect();
    const button = root.querySelector('.pv-close').getBoundingClientRect();
    const inside = (box) => box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight;
    const hit = (x, y) => root.elementFromPoint(x, y)?.closest('.pv-close') !== null;
    seen[id] = {
      overlay: getComputedStyle(root.querySelector('.pv')).backgroundColor,
      pictureInside: inside(picture),
      ratio: picture.width / picture.height,
      fillsOneSide: Math.max(picture.width / (innerWidth - 32), picture.height / (innerHeight - 112)),
      closeInside: inside(button),
      closeSize: button.width,
      closeHitArea: hit(button.left - 3, button.top + 18) && hit(button.left + 18, button.bottom + 3),
      closeOverPicture: button.left < picture.right && button.right > picture.left && button.bottom > picture.top,
      overflow: document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight,
      dialogFocused: root.activeElement === root.querySelector('.pv-panel'),
    };
    root.querySelector('[data-tool="rotate-right"]').click();
    await wait(350);
    const turned = root.querySelector('.pv-img').getBoundingClientRect();
    seen[id].turnedRatio = turned.width / turned.height;
    seen[id].turnedInside = inside(turned);
    seen[id].turnedRoom = Math.min(turned.left - 16, innerWidth - 16 - turned.right, turned.top - 56, innerHeight - 56 - turned.bottom);
    preview.close();
    await wait(300);
  }
  return seen;
})()`;

test('with backdrop="none" a tall and a wide picture fit the window whole, with no overlay and a reachable close button beside them', { skip }, async () => {
  const viewports = [[320, 568], [390, 844], [1280, 800]].map(([width, height]) => ({ label: String(width), width, height }));
  const measured = await measureAtViewports(fixture, layout, { ...ready, viewports });
  for (const { label } of viewports) {
    const seen = measured[label];
    for (const [id, ratio] of [['tall', 0.15], ['wide', 4000 / 600]]) {
      const where = `${id} at ${label}`;
      const out = seen[id];
      assert.equal(out.overlay, 'rgba(0, 0, 0, 0)', where + ' leaves the dimming to the host');
      assert.ok(out.pictureInside, where + ' picture inside the window');
      assert.ok(Math.abs(out.ratio - ratio) / ratio < 0.02, where + ' picture not cropped or stretched');
      assert.ok(Math.abs(out.fillsOneSide - 1) < 0.01, where + ' picture as large as the window allows');
      assert.ok(Math.abs(out.turnedRatio - 1 / ratio) * ratio < 0.02, where + ' picture turns a quarter');
      assert.ok(out.turnedInside, where + ' turned picture inside the window');
      assert.ok(out.turnedRoom > -1, `${where} turned picture leaves the close button its room (${out.turnedRoom})`);
      assert.ok(out.closeInside, where + ' close button inside the window');
      assert.equal(out.closeSize, 36, where + ' close button size');
      assert.ok(out.closeHitArea, where + ' close button hit area reaches past its edge');
      assert.equal(out.closeOverPicture, false, where + ' close button clear of the picture');
      assert.equal(out.overflow, false, where + ' page does not scroll');
      assert.ok(out.dialogFocused, where + ' focus moves into the dialog');
    }
    assert.equal(seen.default.overlay, 'rgba(0, 0, 0, 0.4)', 'without backdrop the overlay stays');
    assert.equal(seen.default.closeSize, 20, 'without backdrop the close button stays 20px');
  }
});

const closing = String.raw`(async () => {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const preview = document.getElementById('tall');
  const root = preview.shadowRoot;
  const sources = [];
  preview.addEventListener('close', (event) => sources.push(event.detail.source));
  const ways = [
    () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true })),
    () => root.elementFromPoint(8, innerHeight / 2).click(),
    () => root.querySelector('.pv-close').click(),
  ];
  const closed = [];
  for (const way of ways) {
    preview.show();
    await wait(300);
    way();
    closed.push(!preview.open);
    await wait(300);
  }
  return { sources, closed };
})()`;

test('with backdrop="none" Escape, a tap beside the picture and the close button each fire close once', { skip }, async () => {
  const result = await evaluateInPage(fixture, closing, ready);
  assert.deepEqual(result, { sources: ['escape', 'mask', 'close-button'], closed: [true, true, true] });
});
