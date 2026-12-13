import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';

const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const lib = (name) => pathToFileURL(fileURLToPath(new URL(`../lib/${name}.js`, import.meta.url))).href;

const page = `<!doctype html><body>
<aha-checkbox id="ck">Tick me</aha-checkbox>
<aha-checkbox id="off" disabled>Disabled</aha-checkbox>
<aha-popover id="plain" title="Share"><button id="plain-btn" slot="trigger">Share</button><p>Body</p></aha-popover>
<aha-popover id="wrapped" title="Share"><aha-tooltip slot="trigger" text="Share"><aha-button id="wrapped-btn" icon-only aria-label="Share">S</aha-button></aha-tooltip><p>Body</p></aha-popover>
<aha-popover id="linked" title="Help"><aha-button id="linked-btn" slot="trigger" href="/help">Help</aha-button><p>Body</p></aha-popover>
<script type="module">
import '${lib('aha-checkbox')}'; import '${lib('aha-popover')}'; import '${lib('aha-tooltip')}'; import '${lib('aha-button')}';
window.ready = true;
</script>`;

test('checkbox has no focusable node inside its role=checkbox host and still toggles; popover state sits on the real trigger control', { skip }, async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'nested-control-')), 'page.html');
  writeFileSync(file, page);
  const result = await evaluateInPage(pathToFileURL(file).href, `(async () => {
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await frame();
    const $ = (id) => document.getElementById(id);
    const ck = $('ck'), off = $('off');
    const out = {};
    out.checkboxInner = ck.shadowRoot.querySelectorAll('input, button, a[href], [tabindex]').length;
    ck.shadowRoot.querySelector('label').click();
    out.labelClick = ck.getAttribute('aria-checked');
    ck.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    out.space = ck.getAttribute('aria-checked');
    off.shadowRoot.querySelector('label').click();
    out.disabledClick = off.checked;

    const plain = $('plain'), wrapped = $('wrapped');
    const inner = $('wrapped-btn').shadowRoot.querySelector('button');
    out.plain = { haspopup: $('plain-btn').getAttribute('aria-haspopup'), expanded: $('plain-btn').getAttribute('aria-expanded'),
      wrapper: plain.shadowRoot.querySelector('.trigger').hasAttribute('aria-expanded') };
    out.wrapped = { haspopup: inner.getAttribute('aria-haspopup'), expanded: inner.getAttribute('aria-expanded'),
      host: $('wrapped-btn').hasAttribute('aria-expanded'), wrapper: wrapped.shadowRoot.querySelector('.trigger').hasAttribute('aria-expanded') };
    inner.click();
    await frame();
    out.wrappedOpen = { open: wrapped.open, expanded: inner.getAttribute('aria-expanded') };
    $('wrapped-btn').setAttribute('aria-current', 'true');
    await frame();
    out.keptAfterForward = inner.getAttribute('aria-expanded');
    const linked = $('linked-btn');
    linked.setAttribute('disabled', ''); await frame();
    linked.removeAttribute('disabled'); await frame();
    const anchor = linked.shadowRoot.querySelector('a, button');
    out.afterReplace = { haspopup: anchor.getAttribute('aria-haspopup'), expanded: anchor.getAttribute('aria-expanded') };
    return out;
  })()`, { readyExpr: '!!window.ready && !!customElements.get("aha-popover") && !!customElements.get("aha-button")' });

  assert.equal(result.checkboxInner, 0);
  assert.equal(result.labelClick, 'true');
  assert.equal(result.space, 'false');
  assert.equal(result.disabledClick, false);
  assert.deepEqual(result.plain, { haspopup: 'dialog', expanded: 'false', wrapper: false });
  assert.deepEqual(result.wrapped, { haspopup: 'dialog', expanded: 'false', host: false, wrapper: false });
  assert.deepEqual(result.wrappedOpen, { open: true, expanded: 'true' });
  assert.equal(result.keptAfterForward, 'true');
  assert.deepEqual(result.afterReplace, { haspopup: 'dialog', expanded: 'false' });
});
