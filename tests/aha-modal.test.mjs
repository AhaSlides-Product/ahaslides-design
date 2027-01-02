import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome, withPage } from '../cdp.mjs';

const fixture = pathToFileURL(fileURLToPath(new URL('./aha-modal.html', import.meta.url))).href;
const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';

const scenarios = String.raw`(async () => {
  const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  const settle = () => new Promise((done) => setTimeout(done, 450));
  const key = (name, init = {}) => { const event = new KeyboardEvent('keydown', { key: name, bubbles: true, composed: true, cancelable: true, ...init }); let target = document.activeElement || document; while (target.shadowRoot && target.shadowRoot.activeElement) target = target.shadowRoot.activeElement; target.dispatchEvent(event); return event.defaultPrevented; };
  const modal = document.querySelector('#modal');
  const opener = document.querySelector('#opener');
  const root = modal.shadowRoot;
  const panel = root.querySelector('.panel');
  const ok = root.querySelector('.ok');
  const cancel = root.querySelector('.cancel');
  const events = [];
  for (const type of ['ok', 'cancel', 'close', 'closed']) modal.addEventListener(type, (event) => events.push(type + ':' + ((event.detail && event.detail.source) || '')));
  const out = {};

  opener.focus();
  modal.show(); await frame(); await frame(); await settle();
  out.visible = getComputedStyle(root.querySelector('.layer')).visibility;
  out.width = getComputedStyle(panel).width;
  out.focusOnPanel = root.activeElement === panel;
  out.scrollLocked = document.documentElement.style.overflow;
  out.labels = [ok.textContent, cancel.textContent, ok.getAttribute('variant'), cancel.getAttribute('variant')];

  const where = () => { const a = root.activeElement; if (a === panel) return 'panel'; for (const [name, el] of [['close', root.querySelector('.close')], ['cancel', cancel], ['ok', ok]]) if (a === el) return name; return document.activeElement.id || 'outside'; };
  key('Tab'); out.tabFromPanel = where();
  ok.focus(); key('Tab'); out.tabWrapsForward = where();
  key('Tab', { shiftKey: true }); out.tabWrapsBackward = where();

  modal.setAttribute('ok-danger', '');
  modal.setAttribute('size', 'complexity');
  out.dangerVariants = [ok.getAttribute('variant'), cancel.getAttribute('variant')];
  out.complexityWidth = getComputedStyle(panel).width;
  root.querySelector('.mask').click(); await frame();
  out.dangerIgnoresMask = modal.open;
  modal.removeAttribute('ok-danger');
  modal.removeAttribute('size');

  modal.setAttribute('confirm-loading', '');
  out.loadingAttrs = [ok.hasAttribute('loading'), cancel.hasAttribute('disabled')];
  key('Escape'); ok.click(); root.querySelector('.mask').click(); await frame();
  out.loadingKeepsOpen = modal.open;
  modal.removeAttribute('confirm-loading');

  modal.setAttribute('keyboard', 'false');
  key('Escape'); await frame();
  out.keyboardFalseKeepsOpen = modal.open;
  modal.removeAttribute('keyboard');
  modal.setAttribute('mask-closable', 'false');
  root.querySelector('.mask').click(); await frame();
  out.maskClosableFalseKeepsOpen = modal.open;
  modal.removeAttribute('mask-closable');
  modal.setAttribute('ok-disabled', '');
  ok.click(); await frame();
  out.okDisabledKeepsOpen = modal.open;
  modal.removeAttribute('ok-disabled');

  out.eventsBefore = events.length;
  const keepOpen = (event) => event.preventDefault();
  modal.addEventListener('ok', keepOpen, { once: true });
  ok.click(); await frame();
  out.cancelledOkKeepsOpen = modal.open;
  modal.addEventListener('cancel', keepOpen, { once: true });
  key('Escape'); await frame();
  out.cancelledEscapeKeepsOpen = modal.open;
  key('Escape'); await frame(); await settle();
  out.escapeClosed = !modal.open;
  out.focusReturned = document.activeElement === opener;
  out.scrollUnlocked = document.documentElement.style.overflow === '';
  modal.show(); await frame(); ok.click(); await frame();
  modal.show(); await frame(); root.querySelector('.mask').click(); await frame();
  modal.show(); await frame(); cancel.click(); await frame();
  modal.show(); await frame(); root.querySelector('.close').click(); await frame();
  out.events = events;

  const custom = document.querySelector('#custom');
  custom.show(); await frame(); await settle();
  out.defaultsHidden = custom.shadowRoot.querySelector('.ok').getClientRects().length === 0;
  document.querySelector('#send').focus(); key('Tab');
  out.customTabWraps = custom.shadowRoot.activeElement === custom.shadowRoot.querySelector('.close');
  custom.close(); await frame(); await settle();

  const nest = document.querySelector('#nest');
  nest.show(); await frame(); await settle();
  document.querySelector('#last-visible').focus(); key('Tab');
  out.hiddenNestedSkipped = nest.shadowRoot.activeElement === nest.shadowRoot.querySelector('.close');
  document.querySelector('#hint').focus(); await frame();
  out.hoverPopoverOpen = document.querySelector('#nest aha-popover').open;
  key('Escape'); await frame(); await settle();
  out.escapePastFocusPopover = nest.open;
  nest.close(); await frame(); await settle();

  const plain = document.querySelector('#plain');
  plain.show(); await frame(); await settle();
  out.nestedInRichWidth = getComputedStyle(plain.shadowRoot.querySelector('.panel')).width;
  plain.close(); await frame(); await settle();

  const built = document.createElement('aha-modal');
  out.createdUpgraded = built instanceof customElements.get('aha-modal');
  let builtClosed = 0;
  built.addEventListener('closed', () => { builtClosed += 1; });
  built.setAttribute('heading', 'Built');
  built.setAttribute('open', 'false');
  document.body.append(built); await frame();
  out.falseStaysClosed = [built.open, document.documentElement.style.overflow, builtClosed];
  built.setAttribute('open', 'true'); await frame();
  out.trueOpens = [built.open, document.documentElement.style.overflow];
  built.setAttribute('open', 'false'); await frame();
  out.falseCloses = [built.open, document.documentElement.style.overflow, builtClosed];
  built.setAttribute('ok-danger', 'false');
  out.falseFlagOff = built.shadowRoot.querySelector('.ok').getAttribute('variant');
  return out;
})()`;

test('aha-modal maps the antd props, traps focus, and closes only through uncancelled ok / cancel / close', { skip }, async () => {
  const r = await evaluateInPage(fixture, scenarios, { readyExpr: '!!window.modalFixtureReady', timeout: 45000 });
  assert.equal(r.visible, 'visible');
  assert.equal(r.width, '504px');
  assert.equal(r.focusOnPanel, true);
  assert.equal(r.scrollLocked, 'hidden');
  assert.deepEqual(r.labels, ['Move', 'Not now', 'primary', 'secondary']);
  assert.deepEqual([r.tabFromPanel, r.tabWrapsForward, r.tabWrapsBackward], ['close', 'close', 'ok']);
  assert.deepEqual(r.dangerVariants, ['secondary', 'primary']);
  assert.equal(r.complexityWidth, '720px');
  assert.equal(r.dangerIgnoresMask, true);
  assert.deepEqual(r.loadingAttrs, [true, true]);
  assert.equal(r.loadingKeepsOpen, true);
  assert.equal(r.keyboardFalseKeepsOpen, true);
  assert.equal(r.maskClosableFalseKeepsOpen, true);
  assert.equal(r.okDisabledKeepsOpen, true);
  assert.equal(r.eventsBefore, 0);
  assert.equal(r.cancelledOkKeepsOpen, true);
  assert.equal(r.cancelledEscapeKeepsOpen, true);
  assert.equal(r.escapeClosed, true);
  assert.equal(r.focusReturned, true);
  assert.equal(r.scrollUnlocked, true);
  assert.deepEqual(r.events, [
    'ok:', 'cancel:escape',
    'cancel:escape', 'close:escape', 'closed:escape',
    'ok:', 'close:ok', 'closed:ok',
    'cancel:mask', 'close:mask', 'closed:mask',
    'cancel:cancel-button', 'close:cancel-button', 'closed:cancel-button',
    'cancel:close-button', 'close:close-button', 'closed:close-button',
  ]);
  assert.equal(r.defaultsHidden, true);
  assert.equal(r.customTabWraps, true);
  assert.equal(r.hiddenNestedSkipped, true);
  assert.deepEqual([r.hoverPopoverOpen, r.escapePastFocusPopover], [true, false]);
  assert.equal(r.nestedInRichWidth, '504px');
  assert.equal(r.createdUpgraded, true);
  assert.deepEqual(r.falseStaysClosed, [false, '', 0]);
  assert.deepEqual(r.trueOpens, [true, 'hidden']);
  assert.deepEqual(r.falseCloses, [false, '', 1]);
  assert.equal(r.falseFlagOff, 'primary');
});

const phoneWidths = String.raw`(async () => {
  document.head.insertAdjacentHTML('beforeend', '<meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=0.5">');
  document.body.insertAdjacentHTML('beforeend', '<div style="position:relative; width:960px; height:600px"><aha-modal id="boxed" contained heading="Boxed">Body</aha-modal></div>');
  await new Promise((done) => setTimeout(done, 300));
  const widths = { layer: document.querySelector('#modal').shadowRoot.querySelector('.layer').getBoundingClientRect().width };
  for (const id of ['modal', 'rich', 'boxed']) widths[id] = getComputedStyle(document.getElementById(id).shadowRoot.querySelector('.panel')).width;
  return widths;
})()`;

test('aha-modal fits the phone screen on a page laid out wider than it', { skip }, async () => {
  const r = await withPage(fixture, async (command) => {
    await command('Emulation.setDeviceMetricsOverride', { width: 375, height: 667, deviceScaleFactor: 1, mobile: true });
    const { result } = await command('Runtime.evaluate', { expression: phoneWidths, awaitPromise: true, returnByValue: true });
    return result.value;
  }, { readyExpr: '!!window.modalFixtureReady' });
  assert.deepEqual(r, { layer: 750, modal: '343px', rich: '343px', boxed: '504px' });
});

const wideFooters = String.raw`(async () => {
  const label = 'A label about as long as a German one gets';
  const overflow = async (modal, buttons) => {
    modal.show();
    await new Promise((done) => setTimeout(done, 450));
    const panel = modal.shadowRoot.querySelector('.panel').getBoundingClientRect();
    const outside = buttons().filter((button) => button.getBoundingClientRect().left < panel.left).length;
    modal.removeAttribute('open');
    await new Promise((done) => setTimeout(done, 450));
    return outside;
  };
  const builtIn = document.querySelector('#modal');
  builtIn.setAttribute('ok-text', label);
  builtIn.setAttribute('cancel-text', label);
  const slotted = document.createElement('aha-modal');
  slotted.innerHTML = ('<aha-button slot="footer">' + label + '</aha-button>').repeat(2);
  document.body.append(slotted);
  return {
    builtIn: await overflow(builtIn, () => [...builtIn.shadowRoot.querySelectorAll('.cancel, .ok')]),
    slotted: await overflow(slotted, () => [...slotted.querySelectorAll('aha-button')]),
  };
})()`;

test('aha-modal keeps footer buttons with long labels inside the window', { skip }, async () => {
  const r = await evaluateInPage(fixture, wideFooters, { readyExpr: '!!window.modalFixtureReady', timeout: 45000 });
  assert.deepEqual(r, { builtIn: 0, slotted: 0 });
});

const wireOpener = `(() => {
  const modal = document.querySelector('#modal');
  window.timesOpened = 0;
  document.querySelector('#opener').addEventListener('click', () => { window.timesOpened += 1; modal.show(); });
})()`;

test('aha-modal: a second key press right after closing does not open it again', { skip }, async () => {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const r = await withPage(fixture, async (command) => {
    const run = async (expression) => (await command('Runtime.evaluate', { expression, returnByValue: true })).result.value;
    const press = async (key) => {
      const code = { Enter: 13, ' ': 32, Escape: 27 }[key];
      const text = { Enter: '\r', ' ': ' ' }[key];
      const base = { key, code: key === ' ' ? 'Space' : key, windowsVirtualKeyCode: code };
      await command('Input.dispatchKeyEvent', { ...base, type: 'keyDown', text });
      await command('Input.dispatchKeyEvent', { ...base, type: 'keyUp' });
    };
    await run(wireOpener);
    const out = {};
    for (const [name, selector, first, second, gap] of [
      ['cancel 120', '.cancel', 'Enter', 'Enter', 120],
      ['cancel 300', '.cancel', 'Enter', 'Enter', 300],
      ['cross 120', '.close', 'Enter', 'Enter', 120],
      ['ok 120', '.ok', 'Enter', 'Enter', 120],
      ['space 120', '.cancel', ' ', ' ', 120],
      ['escape 120', '.cancel', 'Escape', 'Enter', 120],
      ['later 800', '.cancel', 'Enter', 'Enter', 800],
    ]) {
      await run("document.querySelector('#opener').focus(); document.querySelector('#modal').show(); window.timesOpened = 0;");
      await wait(450);
      await run(`document.querySelector('#modal').shadowRoot.querySelector('${selector}').focus()`);
      await press(first);
      await wait(gap);
      const focused = await run('document.activeElement.id');
      await press(second);
      await wait(50);
      out[name] = [focused, await run('window.timesOpened')];
      await run("document.querySelector('#modal').removeAttribute('open')");
      await wait(700);
    }
    await run("document.querySelector('#modal').show()");
    await wait(450);
    await run("window.timesOpened = 0; document.querySelector('#modal').close(); document.querySelector('#opener').click()");
    out.script = await run('window.timesOpened');
    return out;
  }, { readyExpr: '!!window.modalFixtureReady' });
  assert.deepEqual(r, {
    'cancel 120': ['opener', 0],
    'cancel 300': ['opener', 0],
    'cross 120': ['opener', 0],
    'ok 120': ['opener', 0],
    'space 120': ['opener', 0],
    'escape 120': ['opener', 0],
    'later 800': ['opener', 1],
    script: 1,
  });
});
