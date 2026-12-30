import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';

const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const lib = pathToFileURL(fileURLToPath(new URL('../lib/aha-answer-list.js', import.meta.url))).href;
const OPTIONS = JSON.stringify([{ id: 'a', label: 'Coffee' }, { id: 'b', label: 'Tea', correct: true }, { id: 'c', label: 'Water' }]);

async function run(attrs, body) {
  const file = join(mkdtempSync(join(tmpdir(), 'answer-list-redraws-')), 'page.html');
  writeFileSync(file, `<!doctype html><body><aha-answer-list ${attrs} options='${OPTIONS}'></aha-answer-list>
<script type="module">import { submissionLock } from '${new URL('audience-deck.js', lib).href}'; import '${lib}'; window.submissionLock = submissionLock;
await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); window.ready = true;</script>`);
  return evaluateInPage(pathToFileURL(file).href, `(async () => {
    const list = document.querySelector('aha-answer-list');
    const rows = () => [...list.shadowRoot.querySelector('.list').children];
    const part = (row, selector) => row.shadowRoot.querySelector(selector);
    const looks = () => rows().map((row) => { const { tone, verdict } = row._row.dataset; return [tone, verdict, part(row, '.count-text').textContent, row.state.mine].join(' '); });
    const prototype = customElements.get('aha-answer-option').prototype;
    const sync = prototype._sync;
    let redraws = 0;
    prototype._sync = function () { redraws += 1; return sync.call(this); };
    const redrawsOf = (change) => { redraws = 0; change(); return redraws; };
    const reset = (element) => { for (const { name, value } of [...element.attributes]) if (name !== 'options') element.setAttribute(name, value); };
    ${body}
  })()`, { readyExpr: '!!window.ready' });
}

const LIVE = 'quiz-status="4" selection-mode="single" count-mode="people" group-label="Drink" correct-label="Correct" incorrect-label="Incorrect" more-label="More" columns="tiles"';

test('setting attributes and properties to the values they hold redraws no row', { skip }, async () => {
  const result = await run(`${LIVE} value="a" counts='{"a":2}'`, `return {
    list: redrawsOf(() => reset(list)),
    properties: redrawsOf(() => { list.value = 'a'; list.counts = { a: 2 }; }),
    row: redrawsOf(() => reset(rows()[0])),
  };`);
  assert.deepEqual(result, { list: 0, properties: 0, row: 0 });
});

test('a locked list without the answered attribute redraws no row when nothing changed', { skip }, async () => {
  const result = await run(`${LIVE} lock-key="s1"`, `
    const locking = redrawsOf(() => submissionLock('s1').lock('a'));
    return { locking: locking > 0, again: redrawsOf(() => reset(list)), looks: looks(), answered: rows().map((row) => row.hasAttribute('answered')) };`);
  assert.deepEqual(result, { locking: true, again: 0, looks: ['picked none 0 true', 'idle none 0 false', 'idle none 0 false'], answered: [true, true, true] });
});

test('one changed count redraws only its row', { skip }, async () => {
  const result = await run(`${LIVE} counts='{"a":2,"b":1}'`, `return { redraws: redrawsOf(() => { list.counts = { a: 3, b: 1 }; }), looks: looks() };`);
  assert.deepEqual(result, { redraws: 1, looks: ['idle none 3 false', 'idle none 1 false', 'idle none 0 false'] });
});

test('value, counts, lock and reveal changes reach the rows', { skip }, async () => {
  const result = await run(LIVE, `
    const seen = {};
    list.setAttribute('value', 'a'); list.setAttribute('counts', '{"a":4}'); seen.picked = looks();
    list.setAttribute('answered', ''); seen.locked = [looks(), rows()[1]._row.getAttribute('aria-disabled')];
    list.setAttribute('quiz-status', '5'); list.setAttribute('revealed', ''); seen.revealed = looks();
    list.setAttribute('count-mode', 'percent'); list.setAttribute('total', '8'); seen.percent = looks()[0];
    for (const name of ['answered', 'revealed']) list.removeAttribute(name);
    list.setAttribute('quiz-status', '4'); seen.reopened = [looks()[1], rows()[1]._row.getAttribute('aria-disabled')];
    return seen;`);
  const open = ['picked none 4 true', 'idle none 0 false', 'idle none 0 false'];
  assert.deepEqual(result, {
    picked: open,
    locked: [open, 'true'],
    revealed: ['incorrect incorrect 4 true', 'correct correct 0 false', 'idle incorrect 0 false'],
    percent: 'incorrect incorrect 50% true',
    reopened: ['idle none 0% false', 'false'],
  });
});

test('setting an equal value or counts attribute still replaces the property set since', { skip }, async () => {
  const result = await run(`${LIVE} value="a" counts='{"a":2}'`, `
    list.value = 'b'; list.counts = { b: 9 }; const properties = looks();
    list.setAttribute('value', 'a'); list.setAttribute('counts', '{"a":2}');
    return { properties, attributes: looks(), value: list.value };`);
  assert.deepEqual(result, {
    properties: ['idle none 0 false', 'picked none 9 true', 'idle none 0 false'],
    attributes: ['picked none 2 true', 'idle none 0 false', 'idle none 0 false'],
    value: 'a',
  });
});

test('replaced options, translated labels and deck colours reach the rows', { skip }, async () => {
  const result = await run(`${LIVE} revealed quiz-status="5" ink="#000000"`, `
    const names = () => rows().map((row) => row._row.getAttribute('aria-label'));
    const before = names();
    list.setAttribute('correct-label', 'Richtig'); list.setAttribute('incorrect-label', 'Falsch'); list.setAttribute('position-label', 'Platz {n}');
    const translated = names();
    list.setAttribute('ink', '#FFFFFF'); const ink = list.style.getPropertyValue('--aha-deck-ink');
    list.options = [{ id: 'x', label: 'Milk', correct: true }]; const property = names();
    list.setAttribute('options', list.getAttribute('options'));
    return { before, translated, ink, property, attribute: names() };`);
  assert.deepEqual(result, {
    before: ['Coffee, Incorrect, position 1', 'Tea, Correct, position 2', 'Water, Incorrect, position 3'],
    translated: ['Coffee, Falsch, Platz 1', 'Tea, Richtig, Platz 2', 'Water, Falsch, Platz 3'],
    ink: '#FFFFFF',
    property: ['Milk, Richtig, Platz 1'],
    attribute: ['Coffee, Falsch, Platz 1', 'Tea, Richtig, Platz 2', 'Water, Falsch, Platz 3'],
  });
});

test('setting an equal other-value puts the seed text back in the Other field', { skip }, async () => {
  const result = await run('', `
    list.options = [{ id: 'o', label: 'Other', other: true, otherValue: 'Juice' }];
    const row = rows()[0]; row.otherValue = 'Typed'; row.setAttribute('other-value', 'Juice'); return row.otherValue;`);
  assert.equal(result, 'Juice');
});

test('a row named or relabelled after its attributes were set announces the new name', { skip }, async () => {
  const result = await run('', `
    const row = document.createElement('aha-answer-option');
    row.innerHTML = '<span></span>'; row.setAttribute('image', 'data:,'); document.body.append(row);
    const unnamed = row._row.getAttribute('aria-label');
    row.setAttribute('aria-label', 'Option 1'); const named = row._row.getAttribute('aria-label');
    row.setAttribute('revealed', ''); row.setAttribute('quiz-status', '5');
    row.firstChild.textContent = 'Tea, your pick'; row.setAttribute('revealed', '');
    return { unnamed, named, relabelled: row._row.getAttribute('aria-label') };`);
  assert.deepEqual(result, { unnamed: 'Image option', named: 'Option 1', relabelled: 'Tea, your pick, Incorrect' });
});

const LONG_LABELS = `
    const words = 'The quick brown fox jumps over a lazy dog while seven bakers carry warm bread to town and sing along the river road past old mills and quiet farms'.split(' ');
    const painted = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    list.style.width = '340px';
    list.options = Array.from({ length: 20 }, (_, i) => ({ id: 's' + i, label: words.slice(0, 9 + i).join(' ') }));
    const cut = (row) => row._label.scrollHeight > row._label.clientHeight + 1;
    const cutRows = () => rows().filter(cut).length;
    const wrongMore = () => rows().filter((row) => row._row.hasAttribute('data-clamped') !== cut(row)).map((row) => row.dataset.optionId);
    await painted();`;

test('More shows on every row whose label is cut off once the reveal sets count-mode last', { skip }, async () => {
  const result = await run('expandable quiz-status="4" count-mode="off"', `${LONG_LABELS}
    const open = cutRows();
    list.setAttribute('quiz-status', '5'); list.setAttribute('answered', ''); list.setAttribute('revealed', '');
    list.counts = { s0: 3 }; list.setAttribute('count-mode', 'people');
    await painted();
    return { moreCut: cutRows() > open, someWhole: cutRows() < rows().length, wrongMore: wrongMore() };`);
  assert.deepEqual(result, { moreCut: true, someWhole: true, wrongMore: [] });
});

test('More follows a late change of text width at the next equal attribute, without a redraw', { skip }, async () => {
  const result = await run('expandable quiz-status="4" count-mode="off"', `${LONG_LABELS}
    const before = cutRows();
    document.body.style.letterSpacing = '1px';
    await painted();
    const redrawn = redrawsOf(() => reset(list));
    return { moreCut: cutRows() > before, someWhole: cutRows() < rows().length, redrawn, wrongMore: wrongMore() };`);
  assert.deepEqual(result, { moreCut: true, someWhole: true, redrawn: 0, wrongMore: [] });
});
