import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';

const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const lib = pathToFileURL(fileURLToPath(new URL('../lib/aha-segmented.js', import.meta.url))).href;
const attr = (value) => JSON.stringify(value).replace(/"/g, '&quot;');
const rankBy = attr([
  { value: 'whole', label: 'Whole quiz', shortcut: '1', ariaLabel: 'Whole quiz (1)' },
  { value: 'round', label: 'This round', shortcut: '2', ariaLabel: 'This round (2)' },
  { value: 'all', label: 'All time' },
]);

const page = `<!doctype html><body>
<aha-segmented id="canvas" size="canvas" options="${rankBy}" value="whole"></aha-segmented>
<aha-segmented id="medium" options="${rankBy}" value="round"></aha-segmented>
<aha-segmented id="plain" options="Day|Week"></aha-segmented>
<script type="module">import '${lib}'; window.ready = true;</script>`;

test('an option shortcut draws an aria-hidden chip inside its own segment, sized to the control; no shortcut, no chip', { skip }, async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'segmented-shortcut-')), 'page.html');
  writeFileSync(file, page);
  const r = await evaluateInPage(pathToFileURL(file).href, `(() => {
    const read = (id) => [...document.getElementById(id).shadowRoot.querySelectorAll('.seg')].map((seg) => {
      const chip = [...seg.querySelectorAll('.shortcut')].find((c) => !c.hidden);
      if (!chip) return { name: seg.getAttribute('aria-label') || seg.textContent.trim(), chip: null };
      const s = seg.getBoundingClientRect(), c = chip.getBoundingClientRect(), t = seg.querySelector('.txt').getBoundingClientRect();
      return { name: seg.getAttribute('aria-label'), keys: seg.getAttribute('aria-keyshortcuts'), chip: chip.textContent,
        hidden: chip.getAttribute('aria-hidden'), height: Math.round(c.height),
        inside: c.left >= s.left && c.right <= s.right && c.top >= s.top && c.bottom <= s.bottom, afterLabel: c.left >= t.right };
    });
    return { canvas: read('canvas'), medium: read('medium'), plain: read('plain') };
  })()`, { readyExpr: '!!window.ready' });
  const chip = (name, key, height) => ({ name, keys: key, chip: key, hidden: 'true', height, inside: true, afterLabel: true });
  assert.deepEqual(r.canvas, [chip('Whole quiz (1)', '1', 24), chip('This round (2)', '2', 24), { name: 'All time', chip: null }]);
  assert.deepEqual(r.medium, [chip('Whole quiz (1)', '1', 18), chip('This round (2)', '2', 18), { name: 'All time', chip: null }]);
  assert.deepEqual(r.plain, [{ name: 'Day', chip: null }, { name: 'Week', chip: null }]);
});

test('changing options updates the existing segment nodes instead of rebuilding them', { skip }, async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'segmented-shortcut-')), 'page.html');
  writeFileSync(file, page);
  const r = await evaluateInPage(pathToFileURL(file).href, `(() => {
    const el = document.getElementById('plain'), sr = el.shadowRoot;
    const before = [...sr.querySelectorAll('.seg')], thumb = sr.querySelector('.thumb');
    el.setAttribute('options', JSON.stringify([{ value: 'day', label: 'Day', shortcut: 'D' }, { value: 'week', label: 'Week' }]));
    const after = [...sr.querySelectorAll('.seg')];
    return { same: after.every((seg, i) => seg === before[i]), thumb: sr.querySelector('.thumb') === thumb,
      chips: after.map((seg) => { const c = seg.querySelector('.shortcut'); return c.hidden ? null : c.textContent; }) };
  })()`, { readyExpr: '!!window.ready' });
  assert.deepEqual(r, { same: true, thumb: true, chips: ['D', null] });
});

test('adding a leading icon to an option with an icon-glyph shortcut keeps both icons', { skip }, async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'segmented-shortcut-')), 'page.html');
  writeFileSync(file, page);
  const r = await evaluateInPage(pathToFileURL(file).href, `(() => {
    const el = document.getElementById('plain'), sr = el.shadowRoot;
    el.setAttribute('options', JSON.stringify([{ value: 'go', label: 'Go', shortcut: 'Enter' }, { value: 'week', label: 'Week' }]));
    const chipIcons = sr.querySelector('.seg .shortcut').querySelectorAll('aha-icon').length;
    el.setAttribute('options', JSON.stringify([{ value: 'go', label: 'Go', shortcut: 'Enter', icon: 'system-calendar-dot' }, { value: 'week', label: 'Week' }]));
    const seg = sr.querySelector('.seg');
    return { chipIcons, lead: seg.querySelector(':scope > aha-icon')?.getAttribute('name') ?? null,
      chipIconsAfter: seg.querySelector('.shortcut').querySelectorAll('aha-icon').length };
  })()`, { readyExpr: '!!window.ready' });
  assert.ok(r.chipIcons > 0, 'Enter draws an icon glyph inside the chip');
  assert.deepEqual(r, { chipIcons: r.chipIcons, lead: 'system-calendar-dot', chipIconsAfter: r.chipIcons });
});
