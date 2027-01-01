import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';

const fixture = pathToFileURL(fileURLToPath(new URL('./aha-modal-focus.html', import.meta.url))).href;
const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const run = (body) => evaluateInPage(fixture, String.raw`(async () => {
  const settle = () => new Promise((done) => setTimeout(done, 450));
  const open = async (id) => { document.querySelector('#opener').focus(); const modal = document.querySelector(id); modal.show(); await settle(); return modal; };
  const active = () => { let node = document.activeElement; while (node.shadowRoot && node.shadowRoot.activeElement) node = node.shadowRoot.activeElement; return node; };
  const hosted = () => { const node = active(); const host = node.getRootNode().host; return node.id || (host && host.localName === 'aha-button' ? host.className.split(' ')[0] : node.className || (host && host.id)); };
  // A scripted keydown moves focus only when the modal moves it, so "left to the browser" is the modal not taking the key.
  const tab = (shiftKey = false) => { const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, composed: true, cancelable: true }); active().dispatchEvent(event); return event.defaultPrevented ? hosted() : 'left to the browser'; };
  ${body}
})()`, { readyExpr: '!!window.modalFixtureReady', timeout: 45000 });

test('opening puts focus on the field with autofocus, inside a DS field too, and on the dialog when that field is unusable', { skip }, async () => {
  const r = await run(`
    const out = [];
    let modal = await open('#native'); out.push(active().id); modal.close(); await settle(); out.push(active().id);
    modal = await open('#shadow'); out.push(document.activeElement.id, active().localName); modal.close(); await settle();
    modal = await open('#unusable'); out.push(active().getAttribute('role'));
    return out;`);
  assert.deepEqual(r, ['points', 'opener', 'name', 'input', 'dialog']);
});

test('a field with autofocus low in a scrolling modal is scrolled into view', { skip }, async () => {
  const r = await run(`
    const out = [];
    for (const id of ['#low-native', '#low-shadow']) {
      const modal = await open(id);
      const field = active().getBoundingClientRect();
      const body = modal._body.getBoundingClientRect();
      out.push([active().localName, field.top >= body.top && field.bottom <= body.bottom]);
      modal.close(); await settle();
    }
    return out;`);
  assert.deepEqual(r, [['input', true], ['input', true]]);
});

test('a scrolling list is a Tab stop: Tab goes on from it, and reaches it when it is the last stop', { skip }, async () => {
  const r = await run(`
    const out = [];
    let modal = await open('#list-middle');
    document.querySelector('#folders').focus(); out.push(active().id, tab(), tab(true)); modal.close(); await settle();
    modal = await open('#list-last');
    modal.shadowRoot.querySelector('.close').focus(); out.push(tab(), tab(true));
    out.push(tab());
    return out;`);
  assert.deepEqual(r, ['folders', 'left to the browser', 'left to the browser', 'last-folders', 'left to the browser', 'close']);
});

test('Tab reaches an open popover drawn outside the modal, right after its trigger, and comes back', { skip }, async () => {
  const r = await run(`
    const out = [];
    await open('#popup');
    out.push(tab(), tab(), tab(), tab(), tab(true), tab(true), tab(true));
    document.querySelector('#upgrade').style.display = 'none';
    out.push(tab());
    return out;`);
  assert.deepEqual(r, ['close', 'see-plans', 'upgrade-now', 'folder', 'upgrade-now', 'see-plans', 'close', 'left to the browser']);
});

test('Tab from a focused control with tabindex="-1" goes on to its neighbours, not to the cross', { skip }, async () => {
  const r = await run(`
    await open('#roving'); document.querySelector('#current').focus();
    return [tab(), tab(true)];`);
  assert.deepEqual(r, ['left to the browser', 'left to the browser']);
});
