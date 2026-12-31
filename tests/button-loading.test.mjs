import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { withPage, resolveChrome } from '../cdp.mjs';

const fixture = pathToFileURL(fileURLToPath(new URL('./button-loading.html', import.meta.url))).href;
const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';

const source = readFileSync(new URL('../lib/aha-button.js', import.meta.url), 'utf8');
const style = source.slice(source.indexOf('const STYLE'), source.indexOf('const SPINNER'));

test('the spinner is sized by its own rule, not inside an invalid ::slotted(...) descendant selector', () => {
  assert.match(style, /(?:^|\n)\s*\.spin\{[^}]*width:16px;\s*height:16px/);
  for (const selectorList of style.match(/[^{}]+(?=\{)/g)) {
    assert.ok(!/::slotted\([^)]*\)\s+[\w.[]/.test(selectorList), `invalid selector: ${selectorList.trim()}`);
  }
});

test('the spinner draws in the label colour of the variant', () => {
  assert.match(source, /class="spin"[^>]*><circle[^>]*stroke="currentColor"/);
});

const innerBusy = `document.getElementById('save').shadowRoot.querySelector('button').getAttribute('aria-busy')`;

test('a loading button is announced as busy, keeps focus, and no mouse, key or click() activation reaches a click listener on it', { skip }, async () => {
  const seen = await withPage(fixture, async (command) => {
    const run = async (expression) => (await command('Runtime.evaluate', { expression, returnByValue: true })).result.value;
    const { x, y } = await run(`(() => { const box = document.getElementById('save').getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
    const mouse = async () => {
      await command('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 });
      await command('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
      await command('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
      await command('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
    };
    const press = async (key, code, keyCode, text) => {
      const base = { key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode };
      await command('Input.dispatchKeyEvent', { type: 'keyDown', text, unmodifiedText: text, ...base });
      await command('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
    };
    await mouse();
    await run(`document.getElementById('save').focus()`);
    await press('Enter', 'Enter', 13, '\r');
    await press(' ', 'Space', 32, ' ');
    await run(`document.getElementById('save').click()`);
    const loading = await run(`({ heard: window.heard.splice(0), focused: document.activeElement.id, busy: ${innerBusy} })`);
    await run(`document.getElementById('save').removeAttribute('loading')`);
    await mouse();
    return { loading, loaded: await run(`({ clicks: window.heard, busy: ${innerBusy} })`) };
  }, { readyExpr: '!!window.loadingFixtureReady' });
  assert.deepEqual(seen.loading, { heard: [], focused: 'save', busy: 'true' });
  assert.deepEqual(seen.loaded, { clicks: ['after-upgrade-capture:click', 'before-upgrade:click', 'after-upgrade:click'], busy: null });
});

test('a popconfirm or popover stays shut when its loading trigger is clicked', { skip }, async () => {
  const open = await withPage(fixture, async (command) => {
    const run = async (expression) => (await command('Runtime.evaluate', { expression, returnByValue: true })).result.value;
    const opened = [];
    for (const wrapper of ['aha-popconfirm', 'aha-popover']) {
      const selector = `${wrapper} > aha-button`;
      const { x, y } = await run(`(() => { const box = document.querySelector('${selector}').getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
      await command('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
      await command('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
      if (await run(`document.querySelector('${wrapper}').hasAttribute('open')`)) opened.push(wrapper);
    }
    return opened;
  }, { readyExpr: '!!window.loadingFixtureReady' });
  assert.deepEqual(open, []);
});

test('a click on a loading button inside a link does not follow the link', { skip }, async () => {
  const hashes = await withPage(fixture, async (command) => {
    const run = async (expression) => (await command('Runtime.evaluate', { expression, returnByValue: true })).result.value;
    const { x, y } = await run(`(() => { const box = document.getElementById('linked').getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
    const clickAndReadHash = async () => {
      await command('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
      await command('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
      return run('location.hash');
    };
    const loading = await clickAndReadHash();
    await run(`document.getElementById('linked').removeAttribute('loading')`);
    return { loading, loaded: await clickAndReadHash() };
  }, { readyExpr: '!!window.loadingFixtureReady' });
  assert.deepEqual(hashes, { loading: '', loaded: '#followed' });
});

test('a double click whose first click starts loading reaches the listeners exactly once', { skip }, async () => {
  const heard = await withPage(fixture, async (command) => {
    const run = async (expression) => (await command('Runtime.evaluate', { expression, returnByValue: true })).result.value;
    const { x, y } = await run(`(() => {
      const button = document.getElementById('starts-loading');
      window.activations = [];
      for (const type of ['click', 'dblclick']) {
        button.addEventListener(type, (event) => { window.activations.push(event.type); button.setAttribute('loading', ''); }, true);
      }
      const box = button.getBoundingClientRect();
      return { x: box.x + 10, y: box.y + box.height / 2 };
    })()`);
    for (const clickCount of [1, 2]) {
      await command('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount });
      await command('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount });
    }
    return run('window.activations');
  }, { readyExpr: '!!window.loadingFixtureReady' });
  assert.deepEqual(heard, ['click']);
});
