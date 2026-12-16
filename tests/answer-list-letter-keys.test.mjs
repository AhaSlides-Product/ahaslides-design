import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';

const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const lib = pathToFileURL(fileURLToPath(new URL('../lib/aha-answer-list.js', import.meta.url))).href;
const OPTIONS = JSON.stringify([{ id: 'a', label: 'Coffee' }, { id: 'b', label: 'Tea' }, { id: 'o', label: 'Other', other: true }]);

async function run(attrs, body, extra = '') {
  const file = join(mkdtempSync(join(tmpdir(), 'answer-list-letter-keys-')), 'page.html');
  writeFileSync(file, `<!doctype html><body><input id="field"><aha-answer-list id="one" ${attrs} options='${OPTIONS}'></aha-answer-list>${extra}
<script type="module">import '${lib}'; await new Promise((r) => requestAnimationFrame(r)); window.ready = true;</script>`);
  return evaluateInPage(pathToFileURL(file).href, `(() => {
    const list = document.querySelector('#one');
    const rows = [...list.shadowRoot.querySelector('.list').children];
    const press = (key, init = {}, target = document.body) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...init });
      target.dispatchEvent(event);
      return event.defaultPrevented;
    };
    ${body}
  })()`, { readyExpr: '!!window.ready' });
}

test('a letter key picks its row from anywhere on the page and emits change', { skip }, async () => {
  const result = await run('option-labels="alphabet"', `
    const changes = []; list.addEventListener('change', (e) => changes.push(e.detail.value));
    const handled = [press('b'), press('A'), press('z'), press('и', { code: 'KeyB' })];
    return { handled, changes, hint: rows[1]._choice().getAttribute('aria-keyshortcuts') };`);
  assert.deepEqual(result, { handled: [true, true, false, true], changes: ['b', 'a', 'b'], hint: 'B' });
});

test('multiple mode toggles, and number chips take number keys', { skip }, async () => {
  assert.deepEqual(await run('option-labels="alphabet" selection-mode="multiple"', `press('a'); press('b'); press('a'); return list.value;`), ['b']);
  assert.equal(await run('option-labels="number"', `press('2', { code: 'Numpad2' }); return list.value;`), 'b');
});

test('the Other letter opens its field without typing the letter, and typing there never picks', { skip }, async () => {
  const result = await run('option-labels="alphabet"', `
    const prevented = press('c'); const input = rows[2]._otherInput;
    const typed = press('a', {}, input);
    return { prevented, focused: rows[2].shadowRoot.activeElement === input, typed, value: list.value };`);
  assert.deepEqual(result, { prevented: true, focused: true, typed: false, value: 'o' });
});

test('no pick while typing, with a modifier, on repeat, under a dialog, or with no chip', { skip }, async () => {
  const result = await run('option-labels="alphabet"', `
    press('a', {}, document.querySelector('#field')); press('a', { ctrlKey: true }); press('a', { metaKey: true }); press('a', { repeat: true });
    const dialog = document.createElement('dialog'); document.body.append(dialog); dialog.showModal(); press('a'); dialog.remove();
    const sheet = rows[0].ownerDocument.createElement('aha-bottom-sheet'); sheet.setAttribute('label', 'Picture'); document.body.append(sheet); sheet.show(); press('a'); press('a', {}, sheet); sheet.remove();
    list.setAttribute('letter-keys', 'off'); press('a'); const hint = rows[0]._choice().hasAttribute('aria-keyshortcuts'); list.removeAttribute('letter-keys');
    list.removeAttribute('option-labels'); press('a');
    return { value: list.value, hint };`);
  assert.deepEqual(result, { value: null, hint: false });
});

test('no pick once answered or revealed, or after the list leaves the page', { skip }, async () => {
  for (const state of ['answered', 'revealed']) assert.equal(await run(`option-labels="alphabet" ${state}`, `press('a'); return list.value;`), null);
  assert.equal(await run('option-labels="alphabet"', `list.remove(); press('a'); return list.value;`), null);
});

test('with two lettered lists only the one holding focus answers', { skip }, async () => {
  const two = `<aha-answer-list id="two" option-labels="alphabet" options='${OPTIONS}'></aha-answer-list>`;
  const result = await run('option-labels="alphabet"', `
    const other = document.querySelector('#two'); press('a'); const unfocused = [list.value, other.value];
    press('b', {}, rows[0]._choice()); return { unfocused, focused: [list.value, other.value] };`, two);
  assert.deepEqual(result, { unfocused: [null, null], focused: ['b', null] });
});

test('a list inside an open dialog answers its letters', { skip }, async () => {
  assert.equal(await run('option-labels="alphabet"', `
    const dialog = document.createElement('dialog'); document.body.append(dialog); dialog.append(list); dialog.showModal(); press('b'); return list.value;`), 'b');
});
