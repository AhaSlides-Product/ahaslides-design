import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateInPage, resolveChrome, withPage } from '../cdp.mjs';

const fixture = pathToFileURL(fileURLToPath(new URL('./aha-chat-message.html', import.meta.url))).href;
const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';

const scenarios = String.raw`(async () => {
  const el = (id) => document.getElementById(id);
  const part = (id, sel) => el(id).shadowRoot.querySelector(sel);
  const out = {};

  out.retryOnPlain = !!part('plain', '.retry');
  const retry = part('failed', '.retry');
  out.retryTag = retry.tagName;
  out.retryType = retry.type;
  out.retryName = retry.getAttribute('aria-label');
  const seen = [];
  el('list').addEventListener('retry', (e) => seen.push(e.target.id));
  retry.click();
  out.retryEvents = seen;
  el('failed').removeAttribute('state');
  out.retryAfterSent = !!part('failed', '.retry');

  out.unnamedRetry = [part('unnamed', '.retry').getAttribute('aria-label'), part('unnamed', '.retry').textContent];

  const focused = (id) => el(id).shadowRoot.activeElement;
  part('kept', '.retry').focus();
  el('kept').removeAttribute('state');
  out.keptOnLine = focused('kept') === part('kept', '.row');
  el('elsewhere').focus();
  out.keptTabindexAfterBlur = part('kept', '.row').getAttribute('tabindex');
  el('left').removeAttribute('state');
  out.unfocusedKeeps = [document.activeElement.id, part('left', '.row').getAttribute('tabindex')];

  out.statusTextInk = getComputedStyle(part('status', '.text')).color;
  out.messageTextInk = getComputedStyle(part('plain', '.text')).color;
  out.statusNameInk = getComputedStyle(part('status', '.name')).color;

  out.emoji = part('plain', '.avatar').textContent;
  out.hostInitials = part('host', '.avatar').textContent;
  out.hostLabel = part('host', '.host').textContent;
  out.picture = part('pic', '.avatar img') ? part('pic', '.avatar img').getAttribute('src').slice(0, 10) : null;
  out.noneText = part('none', '.avatar').textContent;
  out.noneSlotWidth = part('none', '.avatar').getBoundingClientRect().width;
  out.emojiSlotWidth = part('plain', '.avatar').getBoundingClientRect().width;
  el('plain').removeAttribute('avatar');
  out.emojiTurnedOff = part('plain', '.avatar').textContent;

  out.rtlDirs = [part('ar', '.name bdi').dir, part('ar', '.text bdi').dir];
  const ar = (s) => part('ar', s).getBoundingClientRect();
  out.rtlAvatarRightOfName = ar('.avatar').left > ar('.name').left;
  const mix = (s) => part('armix', s).getBoundingClientRect();
  out.rtlMixedNameGap = Math.round(mix('.name').left - mix('.text').right);
  out.hiddenTimeWidth = part('plain', '.time').getBoundingClientRect().width;

  const textNode = part('other', '.text');
  el('other').setAttribute('text', 'Edited');
  out.sameNodeAfterEdit = part('other', '.text') === textNode && textNode.textContent === 'Edited';
  const sheets = [...document.querySelectorAll('aha-chat-message')].map((m) => m.shadowRoot.adoptedStyleSheets[0]);
  out.oneSharedSheet = sheets.every((s) => s && s === sheets[0]);
  return out;
})()`;

test('aha-chat-message draws each chat state and fires one retry event', { skip }, async () => {
  const r = await evaluateInPage(fixture, scenarios, { readyExpr: 'window.chatFixtureReady === true' });
  assert.equal(r.retryOnPlain, false);
  assert.equal(r.retryTag, 'BUTTON');
  assert.equal(r.retryType, 'button');
  assert.equal(r.retryName, 'Your message failed to deliver. Click to retry.');
  assert.deepEqual(r.retryEvents, ['failed']);
  assert.equal(r.retryAfterSent, false);

  assert.deepEqual(r.unnamedRetry, [null, '']);
  assert.equal(r.keptOnLine, true);
  assert.equal(r.keptTabindexAfterBlur, null);
  assert.deepEqual(r.unfocusedKeeps, ['elsewhere', null]);

  assert.notEqual(r.statusTextInk, r.messageTextInk);
  assert.equal(r.statusNameInk, 'rgb(1, 2, 3)');

  assert.equal(r.emoji, '🦊');
  assert.equal(r.hostInitials, 'CT');
  assert.equal(r.hostLabel, '\u00a0Presenter');
  assert.equal(r.picture, 'data:image');
  assert.equal(r.noneText, '');
  assert.equal(r.noneSlotWidth, r.emojiSlotWidth);
  assert.equal(r.emojiTurnedOff, '');

  assert.deepEqual(r.rtlDirs, ['auto', 'auto']);
  assert.equal(r.rtlAvatarRightOfName, true);
  assert.ok(r.rtlMixedNameGap >= 4, `gap between an English name and Arabic text in a right-to-left row: ${r.rtlMixedNameGap}px`);
  assert.ok(r.hiddenTimeWidth <= 1, `a hidden time must take no space: ${r.hiddenTimeWidth}px`);

  assert.equal(r.sameNodeAfterEdit, true);
  assert.equal(r.oneSharedSheet, true);
});

test('a screen reader reads the name apart from the message', { skip }, async () => {
  await withPage(fixture, async (command) => {
    const { nodes } = await command('Accessibility.getFullAXTree');
    const byId = new Map(nodes.map((node) => [node.nodeId, node]));
    const read = (node) => node.role?.value === 'StaticText' ? node.name.value
      : (node.childIds || []).map((id) => read(byId.get(id))).join('');
    const lines = nodes.filter((node) => node.role?.value === 'paragraph').map((node) => read(node).replaceAll('\u00a0', ' '));
    for (const line of ['Mai (You): Hello 10:42 AM', 'Chau Tran Presenter: Welcome', 'Bao (Team Lions) has joined']) {
      assert.ok(lines.some((text) => text.startsWith(line)), `${line} not in ${JSON.stringify(lines)}`);
    }
  }, { readyExpr: 'window.chatFixtureReady === true' });
});
