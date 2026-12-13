import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';

const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const lib = (f) => pathToFileURL(fileURLToPath(new URL(`../lib/${f}`, import.meta.url))).href;

const page = `<!doctype html><body style="margin:0">
<div id="deck" style="background:#1A1A1A;padding:24px"><i id="ink-secondary" style="color:var(--aha-deck-ink-secondary)"></i><aha-segmented size="canvas" options="Whole quiz|Since last leaderboard" value="Since last leaderboard"></aha-segmented></div>
<script type="module">
  import '${lib('aha-segmented.js')}';
  import { applyCanvasDeck } from '${lib('canvas-deck.js')}';
  applyCanvasDeck(document.getElementById('deck'), { ink: '#FFFFFF', background: '#1A1A1A' });
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  window.ready = true;
</script>`;

test('size="canvas" is the 48px canvas step, inked by the deck, with the thumb on the selected segment', { skip }, async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'segmented-canvas-')), 'page.html');
  writeFileSync(file, page);
  const r = await evaluateInPage(pathToFileURL(file).href, `(() => {
    const sr = document.querySelector('aha-segmented').shadowRoot;
    const box = (n) => n.getBoundingClientRect();
    const on = sr.querySelector('.seg.on'), off = sr.querySelector('.seg:not(.on)'), thumb = sr.querySelector('.thumb');
    return { track: box(sr.querySelector('.track')).height, seg: box(on).height, font: getComputedStyle(on).fontSize,
      onColor: getComputedStyle(on).color, offIsInkSecondary: getComputedStyle(off).color === getComputedStyle(document.getElementById('ink-secondary')).color,
      thumbLeft: Math.round(box(thumb).left - box(on).left), thumbWidth: Math.round(box(thumb).width - box(on).width) };
  })()`, { readyExpr: '!!window.ready' });
  assert.deepEqual(r, { track: 48, seg: 40, font: '18px', onColor: 'rgb(255, 255, 255)', offIsInkSecondary: true, thumbLeft: 0, thumbWidth: 0 });
});
