import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';

const fixture = pathToFileURL(fileURLToPath(new URL('./option-picture-tiles.html', import.meta.url))).href;
const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const ready = { readyExpr: '!!window.tilesReady', timeout: 45000 };

const geometry = String.raw`(() => {
  const box = (element) => element.getBoundingClientRect();
  const out = {};
  for (const id of ['w343', 'w375']) {
    const list = document.querySelector('#' + id + ' aha-answer-list');
    out[id] = [...list.shadowRoot.querySelectorAll('aha-answer-option')].map((option) => {
      const row = option.shadowRoot.querySelector('.row');
      const picture = box(row.querySelector('.picture'));
      const label = row.querySelector('.label');
      const control = box(row.querySelector('.control'));
      return { left: box(row).left, top: box(row).top, height: box(row).height, pictureTop: picture.top, pictureWidth: picture.width, pictureHeight: picture.height,
        controlBelowPicture: control.top >= picture.bottom, labelCut: label.scrollHeight > label.clientHeight + 1, labelHeight: label.clientHeight };
    });
  }
  return out;
})()`;

test('tiles sit two across at 343 and 375px, side-by-side tiles share one height with pictures level, and every label shows whole', { skip }, async () => {
  const result = await evaluateInPage(fixture, geometry, ready);
  for (const [width, tiles] of Object.entries(result)) {
    const [tea, long, pictureOnly, noPicture] = tiles;
    assert.equal(tea.top, long.top, width + ' first two tiles share a grid row');
    assert.ok(long.left > tea.left, width + ' two across');
    assert.equal(pictureOnly.top, noPicture.top, width + ' last two tiles share a grid row');
    assert.ok(long.labelHeight > 3 * 24, width + ' the long label runs past three lines');
    for (const [a, b, row] of [[tea, long, 'first'], [pictureOnly, noPicture, 'second']]) {
      assert.ok(Math.abs(a.height - b.height) < 0.5, width + ' ' + row + ' row heights ' + a.height + ' and ' + b.height);
      assert.ok(Math.abs(a.pictureTop - b.pictureTop) < 0.5, width + ' ' + row + ' row pictures at the same top');
    }
    for (const tile of tiles) {
      assert.equal(tile.labelCut, false, width + ' no label is clamped');
      assert.ok(tile.controlBelowPicture, width + ' control under the picture');
      assert.ok(Math.abs(tile.pictureWidth / tile.pictureHeight - 4 / 3) < 0.02, width + ' picture panel is 4:3, also with no picture');
      assert.ok(Math.abs(tile.pictureWidth - tea.pictureWidth) < 0.5, width + ' every picture panel is the same size');
    }
  }
});

const corner = String.raw`(async () => {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const results = {};
  for (const id of ['w343', 'rtl']) {
    const list = id === 'rtl' ? document.getElementById('rtl') : document.querySelector('#w343 aha-answer-list');
    const row = list.shadowRoot.querySelector('aha-answer-option').shadowRoot.querySelector('.row');
    const picture = row.querySelector('.picture').getBoundingClientRect();
    const button = row.querySelector('.expand');
    const chip = button.getBoundingClientRect();
    const idle = { opacity: getComputedStyle(button).opacity, pointerEvents: getComputedStyle(button).pointerEvents };
    button.focus();
    await wait(300);
    const focusedOpacity = getComputedStyle(button).opacity;
    const ring = [getComputedStyle(button).outlineColor, getComputedStyle(button).boxShadow];
    button.blur();
    let changed = 0;
    list.addEventListener('change', () => { changed += 1; });
    button.click();
    await wait(300);
    const sheet = document.querySelector('aha-bottom-sheet');
    const opened = !!sheet && sheet.hasAttribute('open');
    sheet?.close();
    await wait(300);
    results[id] = { idle, focusedOpacity, ring, width: chip.width, height: chip.height, top: chip.top - picture.top,
      fromStart: chip.left - picture.left, fromEnd: picture.right - chip.right, opened, changed, value: list.value };
  }
  return results;
})()`;

test('the expand button is a corner chip in the picture\'s top trailing corner, hidden until keyboard focus, that opens the sheet and never picks', { skip }, async () => {
  const result = await evaluateInPage(fixture, corner, ready);
  for (const [name, out] of Object.entries(result)) {
    assert.deepEqual(out.idle, { opacity: '0', pointerEvents: 'none' }, name + ' hidden and not hit-testable at rest, so a tap picks the option');
    assert.equal(out.focusedOpacity, '1', name + ' shown on keyboard focus');
    assert.equal(out.ring[0], 'rgb(255, 255, 255)', name + ' white outer focus ring');
    assert.match(out.ring[1], /rgb\(26, 26, 26\).*inset/, name + ' dark inner focus ring, so one of the two shows on any picture');
    assert.equal(out.width, 32, name);
    assert.equal(out.height, 32, name);
    assert.equal(out.top, 4, name + ' 4px from the top');
    assert.ok(out.opened, name + ' opens the bottom sheet');
    assert.equal(out.changed, 0, name + ' no change event');
    assert.equal(out.value, null, name + ' nothing picked');
  }
  assert.equal(result.w343.fromEnd, 4, 'right corner left-to-right');
  assert.equal(result.rtl.fromStart, 4, 'left corner right-to-left');
});

const gridUntouched = String.raw`(() => {
  const option = document.getElementById('grid').shadowRoot.querySelector('aha-answer-option');
  const picture = option.shadowRoot.querySelector('.picture').getBoundingClientRect();
  return { tile: option.hasAttribute('tile'), dataTile: option.shadowRoot.querySelector('.row').hasAttribute('data-tile'), picture: [picture.width, picture.height] };
})()`;

test('columns="grid" rows stay list rows with the 44px picture', { skip }, async () => {
  const result = await evaluateInPage(fixture, gridUntouched, ready);
  assert.deepEqual(result, { tile: false, dataTile: false, picture: [44, 44] });
});

const revealed = String.raw`(() => [...document.getElementById('revealed').shadowRoot.querySelectorAll('aha-answer-option')].map((option) => {
  const row = option.shadowRoot.querySelector('.row');
  const label = row.querySelector('.label').getBoundingClientRect();
  const count = row.querySelector('.count').getBoundingClientRect();
  return { tile: row.getBoundingClientRect().width, label: label.width, labelBottom: label.bottom, countTop: count.top, countRight: count.right, labelRight: label.right, text: row.querySelector('.count-text').textContent, chip: getComputedStyle(row.querySelector('.expand')).opacity, touch: matchMedia('(hover: none)').matches };
}))()`;

test('a revealed tile puts its count on its own line under the label, so the label keeps the tile width', { skip }, async () => {
  const [mine, correct] = await evaluateInPage(fixture, revealed, ready);
  assert.equal(mine.text, '30%');
  for (const tile of [mine, correct]) {
    assert.ok(tile.countTop >= tile.labelBottom, 'count under the label');
    assert.ok(tile.label > tile.tile - 60, 'label ' + tile.label + ' wide in a ' + tile.tile + ' tile');
    assert.ok(Math.abs(tile.countRight - tile.labelRight) < 0.5, 'count at the trailing edge');
    assert.equal(tile.chip, tile.touch ? '1' : '0', 'a revealed tile keeps its chip openable on touch');
  }
});

const pickedChip = String.raw`(async () => {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const list = document.querySelector('#w343 aha-answer-list');
  list.value = 'a';
  await wait(300);
  const [picked, other] = [...list.shadowRoot.querySelectorAll('aha-answer-option')].slice(0, 2)
    .map((option) => option.shadowRoot.querySelector('.expand'));
  return { touch: matchMedia('(hover: none)').matches, picked: getComputedStyle(picked).opacity, other: getComputedStyle(other).opacity };
})()`;

test('on a touch device the chip shows only on the picked tile', { skip }, async () => {
  const result = await evaluateInPage(fixture, pickedChip, ready);
  assert.equal(result.other, '0', 'unpicked tile keeps the chip hidden');
  assert.equal(result.picked, result.touch ? '1' : '0', 'picked tile shows the chip on touch only');
});

const markPlace = String.raw`(async () => {
  const source = document.getElementById('revealed');
  const centre = (element) => { const r = element.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const out = [];
  for (const attributes of [{}, { 'result-position': 'end' }, { 'control-at-reveal': 'keep' }, { 'selection-mode': 'multiple' }, { 'option-labels': 'alphabet' }, { dir: 'rtl', 'option-labels': 'alphabet' }]) {
    const list = document.createElement('aha-answer-list');
    for (const [name, value] of Object.entries({ columns: 'tiles', ...attributes })) list.setAttribute(name, value);
    list.options = source.options;
    source.parentElement.append(list);
    await new Promise((done) => setTimeout(done, 100));
    const rows = [...list.shadowRoot.querySelectorAll('aha-answer-option')].map((option) => option.shadowRoot.querySelector('.row'));
    const read = (row, part) => { const origin = row.getBoundingClientRect(); const [x, y] = centre(row.querySelector(part)); return [x - origin.left, y - origin.top]; };
    const labelStart = (row) => row.querySelector('.label').getBoundingClientRect().left - row.getBoundingClientRect().left;
    const open = rows.map((row) => ({ at: read(row, '.control'), label: labelStart(row) }));
    list.setAttribute('revealed', '');
    await new Promise((done) => setTimeout(done, 300));
    const name = JSON.stringify(attributes);
    rows.forEach((row, index) => out.push({ name: name + ' option ' + index, open: open[index], revealed: { at: read(row, '.verdict'), label: labelStart(row) },
      markShown: getComputedStyle(row.querySelector('.verdict')).visibility === 'visible' && row.querySelector('.verdict').offsetWidth > 0, controlGone: getComputedStyle(row.querySelector('.control')).display === 'none' }));
    list.remove();
  }
  return out;
})()`;

test('at the reveal the tick or cross takes the exact place of the control in every tile setup, and the label stays put', { skip }, async () => {
  const tiles = await evaluateInPage(fixture, markPlace, ready);
  assert.equal(tiles.length, 24);
  for (const tile of tiles) {
    assert.ok(tile.markShown, tile.name + ' mark shown');
    assert.ok(tile.controlGone, tile.name + ' control gone');
    for (const axis of [0, 1]) assert.ok(Math.abs(tile.revealed.at[axis] - tile.open.at[axis]) < 0.6, tile.name + ' mark at ' + tile.revealed.at + ', control was at ' + tile.open.at);
    assert.ok(Math.abs(tile.revealed.label - tile.open.label) < 0.6, tile.name + ' label moved');
  }
});
