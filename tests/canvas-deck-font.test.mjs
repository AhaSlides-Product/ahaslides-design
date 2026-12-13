import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';

const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const lib = (f) => pathToFileURL(fileURLToPath(new URL(`../lib/${f}`, import.meta.url))).href;

const elements = `
  <aha-segmented size="canvas" options='[{"value":"whole","label":"Whole quiz","shortcut":"1"},{"value":"round","label":"This round","shortcut":"2"}]' value="whole"></aha-segmented>
  <aha-button variant="primary" size="lg" shortcut="Enter">Next</aha-button>
  <aha-button variant="secondary-deck" size="md">Skip</aha-button>
  <aha-tooltip size="lg" text="Mute music" shortcut="M" open><aha-button size="lg" icon-only aria-label="Mute music (M)"><aha-icon name="system-x" size="16" decorative></aha-icon></aha-button></aha-tooltip>
  <aha-canvas-count answered="24"></aha-canvas-count>
  <aha-canvas-status text="Voting is open"></aha-canvas-status>
  <aha-stepper size="lg" steps="Ideas|Group|Vote" current="1"></aha-stepper>
  <aha-chart type="bar" palette="deck" style="width:400px" data='[{"label":"Yes","value":3},{"label":"No","value":1}]'></aha-chart>
  <aha-autocomplete placeholder="Owner" value="Linh"></aha-autocomplete>
  <aha-leaderboard size="stage" style="height:240px" entries='[{"id":"u1","name":"Linh","score":1200}]'></aha-leaderboard>`;

const page = `<!doctype html><body style="margin:0;font-family:Georgia">
<div id="deck">${elements}</div>
<div id="product">${elements}</div>
<script type="module">
  import '${lib('canvas.js')}';
  import { applyCanvasDeck } from '${lib('canvas-deck.js')}';
  applyCanvasDeck(document.getElementById('deck'), { ink: '#1A1A1A', background: '#FFFFFF', font: 'Lora' });
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  window.ready = true;
</script>`;

const fontsUnder = `(rootId) => {
  const fonts = {};
  const add = (tag, el) => (fonts[tag] ||= new Set()).add(getComputedStyle(el).fontFamily.split(',')[0].replace(/"/g, ''));
  const walk = (root, host) => {
    for (const node of root.querySelectorAll('*')) {
      const own = node.tagName.toLowerCase();
      if (node.shadowRoot) walk(node.shadowRoot, own);
      if (own === 'style' || own === 'script') continue;
      if (host && own === 'input') add(host, node);
      for (const child of node.childNodes) {
        if (child.nodeType !== 3 || !child.textContent.trim()) continue;
        if (child.assignedSlot) add(own, child.assignedSlot);
        else if (host) add(host, node);
      }
    }
  };
  walk(document.getElementById(rootId), '');
  return Object.fromEntries(Object.entries(fonts).map(([tag, set]) => [tag, [...set]]));
}`;

test('every text an element lib/canvas.js registers draws takes --aha-deck-font from applyCanvasDeck, and the product font without it', { skip }, async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'canvas-deck-font-')), 'page.html');
  writeFileSync(file, page);
  const r = await evaluateInPage(pathToFileURL(file).href, `((fontsUnder) => ({ deck: fontsUnder('deck'), product: fontsUnder('product') }))(${fontsUnder})`, { readyExpr: '!!window.ready' });
  const drawn = ['aha-segmented', 'aha-button', 'aha-tooltip', 'aha-canvas-count', 'aha-canvas-status', 'aha-stepper', 'aha-chart', 'aha-autocomplete', 'aha-leaderboard'];
  assert.deepEqual(Object.keys(r.deck).sort(), [...drawn].sort());
  for (const tag of drawn) assert.deepEqual(r.deck[tag], ['Lora'], `${tag} on the deck`);
  for (const tag of drawn.filter((t) => t !== 'aha-leaderboard')) assert.deepEqual(r.product[tag], ['Plus Jakarta Sans'], `${tag} with no deck font`);
  assert.deepEqual(r.product['aha-leaderboard'], ['Georgia'], 'the leaderboard inherits the page font when no deck font is set');
});
