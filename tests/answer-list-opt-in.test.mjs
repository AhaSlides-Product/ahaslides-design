import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';

const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const lib = pathToFileURL(fileURLToPath(new URL('../lib/aha-answer-list.js', import.meta.url))).href;
const OPTIONS = JSON.stringify([{ id: 'a', label: 'Coffee' }, { id: 'b', label: 'Tea' }, { id: 'o', label: 'Other (please specify)', other: true, otherValue: 'Mate' }]);

async function run(attrs, body) {
  const file = join(mkdtempSync(join(tmpdir(), 'answer-list-opt-in-')), 'page.html');
  writeFileSync(file, `<!doctype html><body><aha-answer-list ${attrs} options='${OPTIONS}'></aha-answer-list>
<script type="module">import { answerOptionLabel } from '${lib}'; window.answerOptionLabel = answerOptionLabel; await customElements.whenDefined('aha-answer-list'); await new Promise((r) => requestAnimationFrame(r)); window.ready = true;</script>`);
  return evaluateInPage(pathToFileURL(file).href, `(() => {
    const list = document.querySelector('aha-answer-list');
    const rows = [...list.shadowRoot.querySelector('.list').children];
    const stops = () => rows.map((r) => r._choice().tabIndex);
    ${body}
  })()`, { readyExpr: '!!window.ready' });
}

test('answerOptionLabel runs A to Z then AA, numbers from 1, and nothing for an unknown style', { skip }, async () => {
  const result = await run('', `return { alphabet: [0, 25, 26, 27].map((i) => answerOptionLabel('alphabet', i)), other: [answerOptionLabel('number', 0), answerOptionLabel(null, 0)] };`);
  assert.deepEqual(result, { alphabet: ['A', 'Z', 'AA', 'AB'], other: ['1', ''] });
});

test('without the opt-in attributes the rows carry no letter and each is a Tab stop', { skip }, async () => {
  const result = await run('', `return { letters: rows.map((r) => r.getAttribute('letter')), stops: stops() };`);
  assert.deepEqual(result, { letters: [null, null, null], stops: [0, 0, 0] });
});

test('option-labels, roving and an other option reach the rows; other-input carries the option id', { skip }, async () => {
  const result = await run('option-labels="alphabet" roving other-placeholder="Type it"', `
    const seen = [];
    list.addEventListener('other-input', (e) => seen.push(e.detail));
    const other = rows[2];
    const input = other.shadowRoot.querySelector('.other-input');
    input.value = 'Yerba mate';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    return { letters: rows.map((r) => r.getAttribute('letter')), stops: stops(), other: other.hasAttribute('other'),
      seeded: other.getAttribute('other-value'), placeholder: input.placeholder, seen };`);
  assert.deepEqual(result, {
    letters: ['A', 'B', 'C'], stops: [0, -1, -1], other: true, seeded: 'Mate', placeholder: 'Type it',
    seen: [{ id: 'o', value: 'Yerba mate' }],
  });
});

test('option-colours="palette" cycles a colour index over palette-size or the deck palette; without it the rows have none', { skip }, async () => {
  const off = await run('', `return rows.map((r) => r.getAttribute('colour-index'));`);
  assert.deepEqual(off, [null, null, null]);
  const on = await run('option-colours="palette" palette-size="2"', `
    return rows.map((r) => [r.getAttribute('colour-index'), getComputedStyle(r.shadowRoot.querySelector('.strip')).display]);`);
  assert.deepEqual(on, [['1', 'block'], ['2', 'block'], ['1', 'block']]);
  const late = await run('option-colours="palette"', `
    for (const n of [1, 2]) document.documentElement.style.setProperty('--aha-deck-palette-' + n, '#E70E68');
    return new Promise((done) => setTimeout(() => done(rows.map((r) => r.getAttribute('colour-index'))), 0));`);
  assert.deepEqual(late, ['1', '2', '1'], 'a deck palette applied after the list renders still cycles');
});

test('columns="tiles" draws no palette strip and keeps even padding on a tile; the Other row keeps its strip', { skip }, async () => {
  const result = await run('columns="tiles" option-colours="palette" palette-size="2"', `
    return rows.map((r) => { const row = r.shadowRoot.querySelector('.row'); const style = getComputedStyle(row);
      return [getComputedStyle(row.querySelector('.strip')).display, style.paddingInlineStart === style.paddingInlineEnd]; });`);
  assert.deepEqual(result, [['none', true], ['none', true], ['block', false]]);
});

test('result-position="end" puts the mark after the text without moving the text or the row height at the reveal', { skip }, async () => {
  const result = await run('result-position="end" answered value="a"', `
    const row = rows[0];
    const measure = () => { const label = row.shadowRoot.querySelector('.label').getBoundingClientRect();
      const mark = row.shadowRoot.querySelector('.verdict').getBoundingClientRect();
      return { x: label.left, height: row.getBoundingClientRect().height, markAfter: mark.left >= label.right }; };
    const before = measure();
    list.setAttribute('revealed', '');
    const after = measure();
    return { sameX: before.x === after.x, sameHeight: before.height === after.height, markAfter: after.markAfter };`);
  assert.deepEqual(result, { sameX: true, sameHeight: true, markAfter: true });
});

test('strip-at-reveal="keep" holds the palette strip at the reveal on every row; the default fades it', { skip }, async () => {
  const body = `const strips = () => rows.map((r) => getComputedStyle(r.shadowRoot.querySelector('.strip')).opacity);
    list.setAttribute('revealed', ''); list.setAttribute('value', 'a');
    return strips();`;
  const kept = await run('option-colours="palette" palette-size="3" strip-at-reveal="keep" answered', body);
  assert.deepEqual(kept.map(Number).map((o) => o > 0), [true, true, true]);
  const faded = await run('option-colours="palette" palette-size="3" answered', body);
  assert.deepEqual(faded.map(Number), [0, 0, 0]);
});

test('result-position="end" with counts keeps the label width and row height at the reveal, and a dimmed row keeps its text undimmed', { skip }, async () => {
  const result = await run('result-position="end" count-mode="people" total="40" counts=\'{"a":7,"b":12,"o":3}\' answered value="a" style="width:300px"', `
    const row = rows[0]; row.style.width = '300px';
    const measure = () => ({ w: row.shadowRoot.querySelector('.label').getBoundingClientRect().width, h: row.getBoundingClientRect().height });
    const before = measure();
    const hiddenBefore = getComputedStyle(row.shadowRoot.querySelector('.count')).visibility;
    list.setAttribute('revealed', '');
    const after = measure();
    const dim = rows[1];
    const opacity = (n) => getComputedStyle(dim.shadowRoot.querySelector(n)).opacity;
    return { hiddenBefore, sameW: before.w === after.w, sameH: before.h === after.h, label: opacity('.label'), count: opacity('.count'), content: opacity('.content') };`);
  assert.deepEqual(result, { hiddenBefore: 'hidden', sameW: true, sameH: true, label: '1', count: '1', content: '1' });
});

test('control-at-reveal="keep" keeps the disabled control with its pick at the reveal, and the row never rewraps; the default drops it', { skip }, async () => {
  const body = `const row = rows[0]; row.style.width = '300px';
    const state = () => { const c = row.shadowRoot.querySelector('.control');
      return { display: getComputedStyle(c).display, mine: row.shadowRoot.querySelector('.row').hasAttribute('data-mine'), pe: getComputedStyle(c).pointerEvents,
        w: row.shadowRoot.querySelector('.label').getBoundingClientRect().width, h: row.getBoundingClientRect().height }; };
    const before = state(); list.setAttribute('revealed', ''); const after = state();
    return { shown: after.display !== 'none', mine: after.mine, inert: after.pe === 'none', sameW: before.w === after.w, sameH: before.h === after.h };`;
  const attrs = 'selection-mode="multiple" count-mode="people" total="40" counts=\'{"a":7,"b":12,"o":3}\' answered value=\'["a"]\'';
  const start = await run(`${attrs} control-at-reveal="keep"`, body);
  assert.deepEqual(start, { shown: true, mine: true, inert: true, sameW: true, sameH: true });
  const end = await run(`${attrs} result-position="end" control-at-reveal="keep"`, body);
  assert.deepEqual(end, { shown: true, mine: true, inert: true, sameW: true, sameH: true });
  const plain = await run(attrs, body);
  assert.equal(plain.shown, false);
  assert.equal(plain.sameW, true, 'the start-position count slot holds the label width at the reveal');
});
