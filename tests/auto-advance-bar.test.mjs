import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';

const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const lib = pathToFileURL(fileURLToPath(new URL('../lib/aha-auto-advance-bar.js', import.meta.url))).href;
const tokens = pathToFileURL(fileURLToPath(new URL('../lib/tokens.css', import.meta.url))).href;

async function run(body, attrs = 'duration="400"') {
  const file = join(mkdtempSync(join(tmpdir(), 'auto-advance-bar-')), 'page.html');
  writeFileSync(file, `<!doctype html><html lang="en"><head><link rel="stylesheet" href="${tokens}"></head><body style="margin:0;width:375px;height:600px">
<aha-auto-advance-bar ${attrs}></aha-auto-advance-bar>
<script type="module">import '${lib}'; await customElements.whenDefined('aha-auto-advance-bar'); window.ready = true;</script>`);
  return evaluateInPage(pathToFileURL(file).href, `(async () => {
    const bar = document.querySelector('aha-auto-advance-bar');
    const fill = bar.shadowRoot.querySelector('.fill');
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const events = [];
    document.addEventListener('aha-advance', (e) => events.push(e.detail));
    ${body}
  })()`, { readyExpr: 'window.ready === true' });
}

test('drains to aha-advance once; a pause freezes the fill and the clock until resume', { skip }, async () => {
  const r = await run(`
    bar.result = 'wrong';
    bar.start();
    const running = [bar.state, fill.getAnimations().length];
    await wait(150);
    bar.pause();
    const frozen = [bar.state, bar.remaining, fill.style.transform, fill.getAnimations().length];
    await wait(500);
    const afterWait = [bar.state, bar.remaining, events.length];
    bar.resume();
    await wait(bar.remaining + 150);
    return { running, frozen, afterWait, end: bar.state, events };`);
  assert.deepEqual(r.running, ['running', 1]);
  const [state, left, transform, animations] = r.frozen;
  assert.equal(state, 'paused');
  assert.ok(left > 100 && left < 400, `remaining ${left}`);
  assert.equal(transform, `scaleX(${left / 400})`);
  assert.equal(animations, 0);
  assert.deepEqual(r.afterWait, ['paused', left, 0]);
  assert.equal(r.end, 'idle');
  assert.deepEqual(r.events, [{ remaining: 0, endsAt: null, result: 'wrong' }]);
});

test('aha-advance comes from the clock, not the animation, and reset fires nothing', { skip }, async () => {
  const r = await run(`
    bar.start({ duration: 300 });
    for (const a of fill.getAnimations()) a.cancel();
    await wait(450);
    const fired = events.length;
    bar.start({ duration: 200 });
    bar.reset();
    await wait(350);
    return { fired, after: events.length, state: bar.state };`);
  assert.equal(r.fired, 1);
  assert.equal(r.after, 1);
  assert.equal(r.state, 'idle');
});

test('each result takes its fill; placement bottom with offset puts the bottom edge that far above the viewport bottom', { skip }, async () => {
  const r = await run(`
    const fills = {};
    for (const result of ['correct', 'wrong', 'timeup', 'other']) { bar.setAttribute('result', result); fills[result] = getComputedStyle(fill).backgroundColor; }
    const rect = bar.getBoundingClientRect();
    return { fills, bottom: innerHeight - rect.bottom, width: rect.width, height: rect.height, hidden: bar.getAttribute('aria-hidden') };`,
    'placement="bottom" offset="95"');
  assert.equal(r.fills.correct, 'rgb(0, 138, 5)');
  assert.equal(r.fills.wrong, 'rgb(199, 64, 30)');
  assert.equal(r.fills.timeup, r.fills.other);
  assert.notEqual(r.fills.timeup, r.fills.correct);
  assert.equal(r.bottom, 95);
  assert.equal(r.height, 4);
  assert.equal(r.hidden, 'true');
});
