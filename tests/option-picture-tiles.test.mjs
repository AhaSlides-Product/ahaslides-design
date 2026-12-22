import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';
import { bundleEntry } from '../bundle-entries.mjs';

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

const reveal = String.raw`(async () => {
  const source = document.getElementById('revealed');
  const out = [];
  for (const attributes of [{}, { 'count-mode': 'people' }, { 'count-mode': 'percent', 'result-position': 'end' }, { 'control-at-reveal': 'drop' }, { 'selection-mode': 'multiple' }, { dir: 'rtl', 'option-labels': 'alphabet', 'count-mode': 'people' }]) {
    const list = document.createElement('aha-answer-list');
    for (const [name, value] of Object.entries({ columns: 'tiles', total: '40', counts: '{"a":12,"b":22,"c":4,"d":2}', ...attributes })) list.setAttribute(name, value);
    list.options = source.options;
    source.parentElement.append(list);
    const rows = [...list.shadowRoot.querySelectorAll('aha-answer-option')].map((option) => option.shadowRoot.querySelector('.row'));
    const measure = () => rows.map((row) => {
      const box = (part) => { const r = row.querySelector(part).getBoundingClientRect(); return { x: r.left + r.width / 2, top: r.top, bottom: r.bottom, width: r.width }; };
      const tile = row.getBoundingClientRect();
      const picture = box('.picture');
      return { height: tile.height, label: row.querySelector('.label').getBoundingClientRect().left - tile.left, control: box('.control').width,
        mark: box('.verdict'), count: box('.count'), picture, middle: (picture.top + picture.bottom) / 2 };
    });
    await new Promise((done) => setTimeout(done, 100));
    const open = measure();
    list.setAttribute('revealed', '');
    await new Promise((done) => setTimeout(done, 300));
    measure().forEach((after, index) => out.push({ name: JSON.stringify(attributes) + ' option ' + index, counted: 'count-mode' in attributes, open: open[index], after }));
    list.remove();
  }
  return out;
})()`;

test('a tile shows the tick or cross and the count in the middle of its picture, and nothing else moves at the reveal', { skip }, async () => {
  const tiles = await evaluateInPage(fixture, reveal, ready);
  assert.equal(tiles.length, 24);
  const near = (a, b, message) => assert.ok(Math.abs(a - b) < 0.6, message + ': ' + a + ' and ' + b);
  for (const { name, counted, open, after } of tiles) {
    assert.ok(after.mark.width > 0, name + ' mark shown');
    near(after.mark.x, after.picture.x, name + ' mark centred across');
    near((after.mark.top + (counted ? after.count : after.mark).bottom) / 2, after.middle, name + ' result centred down the picture');
    if (counted) {
      near(open.count.x, open.picture.x, name + ' open count centred across');
      near((open.count.top + open.count.bottom) / 2, open.middle, name + ' open count centred down the picture');
      near(after.count.x, after.picture.x, name + ' count centred across');
      assert.ok(after.count.top >= after.mark.bottom, name + ' count under the mark');
    }
    assert.ok(after.control > 0, name + ' control kept');
    near(after.label, open.label, name + ' label start');
    near(after.height, open.height, name + ' tile height');
  }
});

const placeholder = String.raw`(() => {
  const shown = (id) => [...document.getElementById(id).shadowRoot.querySelectorAll('aha-answer-option')].map((option) => {
    const art = option.shadowRoot.querySelector('.no-picture');
    const { width, height } = art.getBoundingClientRect();
    if (!width) return 0;
    const panel = option.shadowRoot.querySelector('.picture').getBoundingClientRect();
    const { fill, opacity, transform } = getComputedStyle(art);
    return [Math.round(width - panel.width), Math.round(height - panel.height), fill, opacity, transform].join(' ');
  });
  const counted = document.getElementById('rtl');
  const idle = shown('rtl');
  counted.setAttribute('count-mode', 'people');
  counted.setAttribute('total', '3');
  counted.setAttribute('counts', '{"a":1,"b":2,"c":0,"d":0}');
  const noVotes = shown('rtl');
  counted.setAttribute('counts', '{"a":1,"b":1,"c":0,"d":1}');
  return { idle, noVotes, voted: shown('rtl'), revealed: shown('revealed'), grid: shown('grid') };
})()`;

test('only a tile with no picture shows the placeholder, and it looks the same with no votes, with votes and at the reveal', { skip }, async () => {
  const result = await evaluateInPage(fixture, placeholder, ready);
  const last = (state) => [0, 0, 0, state];
  const same = '0 0 rgb(227, 227, 227) 1 none';
  assert.deepEqual(result, { idle: last(same), noVotes: last(same), voted: last(same), revealed: last(same), grid: last(0) });
});

const brokenPicture = String.raw`(async () => {
  const option = document.getElementById('rtl').shadowRoot.querySelector('aha-answer-option');
  const row = option.shadowRoot.querySelector('.row');
  const img = row.querySelector('.picture img');
  const working = option.getAttribute('image');
  const state = () => ({ placeholder: getComputedStyle(row.querySelector('.no-picture')).display !== 'none', expand: getComputedStyle(row.querySelector('.expand')).display !== 'none' });
  const settled = (name) => new Promise((done) => img.addEventListener(name, () => setTimeout(done, 50), { once: true }));
  const failed = settled('error');
  option.setAttribute('image', 'data:image/png;base64,AAAA');
  await failed;
  const broken = state();
  const loaded = settled('load');
  option.setAttribute('image', working);
  await loaded;
  const replaced = state();
  img.dispatchEvent(new Event('error'));
  const failedOnce = state();
  const other = settled('load');
  option.setAttribute('image', 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7');
  await other;
  const back = settled('load');
  option.setAttribute('image', working);
  await back;
  return { broken, replaced, failedOnce, recovered: state() };
})()`;

test('a tile whose picture fails to load shows the placeholder with no expand button, until it gets a picture that loads', { skip }, async () => {
  assert.deepEqual(await evaluateInPage(fixture, brokenPicture, ready), { broken: { placeholder: true, expand: false }, replaced: { placeholder: false, expand: true }, failedOnce: { placeholder: true, expand: false }, recovered: { placeholder: false, expand: true } });
});

test('the canvas and audience entries the CDN serves export the no-picture drawing', async () => {
  for (const entry of ['canvas', 'audience']) {
    const { outputFiles } = await bundleEntry(entry, { outfile: entry + '.js', write: false });
    assert.match(outputFiles[0].text, /export\s*\{[^}]*\bnoPictureHtml\b/, entry);
  }
});

const bars = String.raw`(async () => {
  const out = {};
  for (const palette of ['brand', 'deck']) {
    const chart = document.createElement('aha-chart');
    chart.setAttribute('type', 'bar');
    chart.setAttribute('palette', palette);
    chart.setAttribute('style', 'width:600px');
    document.body.append(chart);
    chart.data = [{ label: 'Tea', value: 2, image: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7' }, { label: 'No picture', value: 1 }];
    await new Promise((done) => setTimeout(done, 300));
    const box = chart.shadowRoot.querySelector('.bar-img.is-empty');
    const art = box.querySelector('.no-picture');
    const outer = box.getBoundingClientRect();
    const inner = art.getBoundingClientRect();
    const fill = getComputedStyle(art).fill;
    out[palette] = { icon: !!box.querySelector('aha-icon'), fills: Math.abs(outer.width - inner.width) < 0.5 && Math.abs(outer.height - inner.height) < 0.5,
      stepsOffBox: fill !== 'rgb(0, 0, 0)' && fill !== getComputedStyle(box).backgroundColor };
  }
  return out;
})()`;

test('a bar with no picture beside bars with pictures shows the drawing filling its square, in both palettes', { skip }, async () => {
  const expected = { icon: false, fills: true, stepsOffBox: true };
  assert.deepEqual(await evaluateInPage(fixture, bars, ready), { brand: expected, deck: expected });
});
