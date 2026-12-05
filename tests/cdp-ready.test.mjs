import test from 'node:test';
import assert from 'node:assert/strict';
import { pollUntilReady, retryOnReadyTimeout, READY_TIMEOUT_MESSAGE } from '../cdp.mjs';

test('a readyExpr that turns true late still passes', async () => {
  const start = Date.now();
  await pollUntilReady(async () => Date.now() - start > 500, 3000, 20);
});

test('a readyExpr that never turns true fails with the timeout message', async () => {
  await assert.rejects(pollUntilReady(async () => false, 150, 20), { message: READY_TIMEOUT_MESSAGE });
});

test('the retry runs once on a readiness timeout and prints a retry line', async () => {
  let calls = 0; const lines = []; const log = console.log; console.log = (m) => lines.push(m);
  try {
    const out = await retryOnReadyTimeout(async () => { if (++calls === 1) throw new Error(READY_TIMEOUT_MESSAGE); return 'ok'; }, 'x');
    assert.equal(out, 'ok');
  } finally { console.log = log; }
  assert.equal(calls, 2);
  assert.match(lines.join('\n'), /retry:/);
});

test('a real hang still fails on the second attempt, and other errors are not retried', async () => {
  let calls = 0; const log = console.log; console.log = () => {};
  try {
    await assert.rejects(retryOnReadyTimeout(async () => { calls++; throw new Error(READY_TIMEOUT_MESSAGE); }), { message: READY_TIMEOUT_MESSAGE });
    assert.equal(calls, 2);
    calls = 0;
    await assert.rejects(retryOnReadyTimeout(async () => { calls++; throw new Error('eval exception'); }), { message: 'eval exception' });
    assert.equal(calls, 1);
  } finally { console.log = log; }
});
