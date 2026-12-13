import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { withPage, resolveChrome } from '../cdp.mjs';

const fixture = pathToFileURL(fileURLToPath(new URL('./tooltip-reveal.html', import.meta.url))).href;
const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const ROWS = 40;

const appendRows = String.raw`(() => {
  const list = document.createElement('div');
  list.id = 'list';
  list.style.cssText = 'height:300px;width:320px;overflow:auto;margin-top:200px';
  for (let i = 0; i < ${ROWS}; i++) {
    const tip = document.createElement('aha-tooltip');
    tip.setAttribute('text', 'Row hint ' + i);
    tip.setAttribute('placement', 'right');
    const button = document.createElement('button');
    button.textContent = 'Row ' + i;
    tip.append(button);
    list.append(tip, document.createElement('br'));
  }
  document.body.append(list);
})()`;

const hoverRow = String.raw`(async () => {
  const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  const tip = document.querySelectorAll('#list aha-tooltip')[5];
  tip.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
  await frame();
  const bubble = tip.shadowRoot.querySelector('.bubble');
  const anchor = tip.getBoundingClientRect(), box = bubble.getBoundingClientRect();
  return {
    visible: getComputedStyle(bubble).visibility === 'visible',
    side: tip.getAttribute('data-placement'),
    gap: Math.round(box.left - anchor.right),
    centred: Math.abs((box.top + box.height / 2) - (anchor.top + anchor.height / 2)) < 1,
    triggerWidth: bubble.style.getPropertyValue('--aha-tip-trigger-w') === tip.offsetWidth + 'px',
  };
})()`;

test('closed tooltips force no layout on connect, and a first hover still places the bubble beside its trigger', { skip }, async () => {
  const result = await withPage(fixture, async (command) => {
    await command('Performance.enable');
    const layouts = async () => (await command('Performance.getMetrics')).metrics.find((m) => m.name === 'LayoutCount').value;
    const before = await layouts();
    await command('Runtime.evaluate', { expression: appendRows });
    const connectLayouts = (await layouts()) - before;
    const hover = (await command('Runtime.evaluate', { expression: hoverRow, awaitPromise: true, returnByValue: true })).result.value;
    return { connectLayouts, ...hover };
  }, { readyExpr: '!!window.tooltipFixtureReady' });
  assert.ok(result.connectLayouts <= 2, `connecting ${ROWS} closed tooltips ran ${result.connectLayouts} layouts`);
  assert.equal(result.visible, true);
  assert.equal(result.side, 'right');
  assert.equal(result.gap, 8);
  assert.equal(result.centred, true);
  assert.equal(result.triggerWidth, true);
});
