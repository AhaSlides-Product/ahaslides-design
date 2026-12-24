import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { measureAtViewports, resolveChrome } from '../cdp.mjs';

const fixture = pathToFileURL(fileURLToPath(new URL('./audience-modal-fit-image.html', import.meta.url))).href;
const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';

const layout = String.raw`(async () => {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const seen = {};
  for (const id of ['tall', 'wide', 'long', 'default', 'bare']) {
    const modal = document.getElementById(id);
    const root = modal.shadowRoot;
    modal.show();
    await wait(350);
    const box = (selector) => root.querySelector(selector).getBoundingClientRect();
    const inside = (b) => b.top >= 0 && b.left >= 0 && b.bottom <= innerHeight && b.right <= innerWidth;
    const body = root.querySelector('.body');
    const picture = box('.picture');
    const text = box('.text');
    const panel = box('.panel');
    seen[id] = {
      panelInside: inside(box('.panel')),
      closeInside: inside(box('.close')),
      pictureHeight: picture.height,
      pictureWidth: picture.width,
      textBelowPicture: text.top >= picture.bottom,
      bodyScrolls: body.scrollHeight > body.clientHeight + 1,
      sideGap: picture.left - panel.left,
      bottomGap: panel.bottom - picture.bottom,
    };
    modal.close();
    await wait(300);
  }
  const edited = document.getElementById('edited');
  const panelOf = () => edited.shadowRoot.querySelector('.panel');
  edited.firstChild.data = '';
  await wait(0);
  seen.editedEmptied = panelOf().classList.contains('no-text');
  edited.firstChild.data = 'Answer';
  await wait(0);
  seen.editedRefilled = !panelOf().classList.contains('no-text');
  return seen;
})()`;

test('fit-image shows the whole picture and a short text at once on a phone; a long text scrolls under a 120px picture; a picture with no text sits evenly in the card', { skip }, async () => {
  const viewports = [[360, 640], [390, 844]].map(([width, height]) => ({ label: `${width}x${height}`, width, height }));
  const measured = await measureAtViewports(fixture, layout, { readyExpr: '!!window.modalReady', timeout: 45000, viewports });
  for (const { label } of viewports) {
    const seen = measured[label];
    for (const id of ['tall', 'wide']) {
      const where = `${id} at ${label}`;
      assert.ok(seen[id].panelInside, where + ' card inside the window');
      assert.ok(seen[id].closeInside, where + ' close button inside the window');
      assert.ok(seen[id].textBelowPicture, where + ' text under the picture');
      assert.equal(seen[id].bodyScrolls, false, where + ' picture and text fit with no scroll');
      assert.ok(seen[id].pictureHeight >= 120, where + ' picture at least 120px tall');
    }
    assert.equal(seen.long.pictureHeight, 120, `long text at ${label} shrinks the picture to 120px`);
    assert.ok(seen.long.bodyScrolls, `long text at ${label} scrolls inside the body`);
    assert.ok(Math.abs(seen.long.pictureWidth / seen.long.pictureHeight - 600 / 4000) < 0.01, `long text at ${label} narrows the picture with it, so its corners stay round`);
    assert.ok(seen.long.closeInside, `long text at ${label} keeps the close button reachable`);
    assert.ok(Math.abs(seen.bare.bottomGap - seen.bare.sideGap) < 1, `a picture with no text at ${label} has the same gap below as beside it (${seen.bare.bottomGap} vs ${seen.bare.sideGap})`);
    assert.ok(seen.editedEmptied && seen.editedRefilled, `editing the text node in place at ${label} resyncs the no-text gap`);
    const natural = seen.default.pictureWidth * 4000 / 600;
    assert.ok(Math.abs(seen.default.pictureHeight - natural) < 1, `without fit-image at ${label} the picture keeps its full height`);
  }
});
