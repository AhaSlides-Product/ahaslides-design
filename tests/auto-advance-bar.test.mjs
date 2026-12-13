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
  assert.deepEqual(r.events, [{ remaining: 0, endsAt: null }]);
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

test('the fill is the deck ink with no edge line, fill="accent" switches it mid-run and an unknown value is the ink; placement bottom with offset puts the bottom edge that far above the viewport bottom', { skip }, async () => {
  const r = await run(`
    bar.start({ duration: 5000 });
    const fills = { ink: getComputedStyle(fill).backgroundColor, edge: getComputedStyle(fill).boxShadow };
    bar.setAttribute('fill', 'accent');
    fills.accent = getComputedStyle(fill).backgroundColor;
    bar.setAttribute('accent', '#2F6FED');
    fills.override = getComputedStyle(fill).backgroundColor;
    const drain = [bar.state, fill.getAnimations().length, bar.fraction > 0.9];
    bar.setAttribute('fill', 'brand');
    fills.unknown = getComputedStyle(fill).backgroundColor;
    bar.setAttribute('ink', '#FFFFFF');
    fills.white = getComputedStyle(fill).backgroundColor;
    const rect = bar.getBoundingClientRect();
    return { fills, drain, bottom: innerHeight - rect.bottom, height: rect.height, hostHidden: bar.getAttribute('aria-hidden'), fillHidden: fill.getAttribute('aria-hidden') };`,
    'placement="bottom" offset="95"');
  assert.deepEqual(r.fills, { ink: 'rgb(26, 26, 26)', edge: 'none', accent: 'rgb(231, 14, 104)', override: 'rgb(47, 111, 237)', unknown: 'rgb(26, 26, 26)', white: 'rgb(255, 255, 255)' });
  assert.deepEqual(r.drain, ['running', 1, true]);
  assert.equal(r.bottom, 95);
  assert.equal(r.height, 4);
  assert.equal(r.hostHidden, null);
  assert.equal(r.fillHidden, 'true');
});

test('the status line says the wait once at start, never in the start tick, again on a same-words restart, Paused at pause, and empties at reset and at the end', { skip }, async () => {
  const r = await run(`
    const status = bar.shadowRoot.querySelector('[role="status"]');
    const said = [];
    new MutationObserver(() => said.push(status.textContent)).observe(status, { childList: true, characterData: true, subtree: true });
    bar.start({ duration: 3000 });
    const startTick = status.textContent;
    await wait(300);
    const settled = [...said];
    bar.start({ duration: 3000 });
    await wait(300);
    const restarted = said.slice(settled.length);
    bar.pause();
    await wait(300);
    const paused = status.textContent;
    bar.reset();
    const reset = status.textContent;
    bar.start({ duration: 200 });
    await wait(350);
    return { live: status.getAttribute('aria-live'), startTick, settled, restarted, paused, reset, ended: status.textContent, fired: events.length };`);
  assert.equal(r.live, 'polite');
  assert.equal(r.startTick, '');
  assert.deepEqual(r.settled, ['Next question in 3 seconds']);
  assert.deepEqual(r.restarted, ['', 'Next question in 3 seconds']);
  assert.equal(r.paused, 'Paused');
  assert.equal(r.reset, '');
  assert.equal(r.ended, '');
  assert.equal(r.fired, 1);
});

test('the status follows locale, then the nearest lang across a shadow root, and advance-label overrides the words', { skip }, async () => {
  const r = await run(`
    const status = bar.shadowRoot.querySelector('[role="status"]');
    const say = async (el) => { el.start({ duration: 3000 }); await wait(150); const text = el.shadowRoot.querySelector('[role="status"]').textContent; el.reset(); return text; };
    const vi = await say(bar);
    bar.removeAttribute('locale');
    document.documentElement.lang = 'ja';
    const ja = await say(bar);
    const outer = document.body.appendChild(document.createElement('div'));
    outer.lang = 'de';
    const nested = outer.appendChild(document.createElement('div')).attachShadow({ mode: 'open' })
      .appendChild(document.createElement('aha-auto-advance-bar'));
    const de = await say(nested);
    bar.setAttribute('advance-label', 'Moving on in {n}s');
    const custom = await say(bar);
    return { vi, ja, de, custom };`,
    'locale="vi"');
  assert.match(r.vi, /^Câu hỏi tiếp theo .*3 giây/);
  assert.match(r.ja, /次の質問/);
  assert.equal(r.de, 'Nächste Frage in 3 Sekunden');
  assert.equal(r.custom, 'Moving on in 3s');
});

test('a pause that lands after the end instant still fires aha-advance instead of holding an empty bar', { skip }, async () => {
  const r = await run(`
    bar.start({ duration: 5000 });
    const realNow = Date.now;
    Date.now = () => realNow() + 6000;
    bar.pause();
    Date.now = realNow;
    return { state: bar.state, fired: events.length };`);
  assert.deepEqual(r, { state: 'idle', fired: 1 });
});

test('resume to an endsAt past the original length keeps fraction in step with the time left', { skip }, async () => {
  const r = await run(`
    bar.start({ duration: 400 });
    bar.pause();
    bar.resume({ endsAt: Date.now() + 800 });
    await wait(200);
    return { fraction: bar.fraction, remaining: bar.remaining };`);
  assert.ok(r.fraction < 0.9 && r.fraction > 0.6, `fraction ${r.fraction}`);
  assert.ok(Math.abs(r.fraction - r.remaining / 800) < 0.02);
});
