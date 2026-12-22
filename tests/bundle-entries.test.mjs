import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { buildCdnLib, ENTRIES, unbundledName } from '../bundle-entries.mjs';

// Slide types import these directly too and each holds module-level state, so a bundle must load them, never carry a copy.
const SHARED_STATE = [
  './audience-deck.js', './canvas-deck.js', './deck.js', './icons-registry.js', './illustrations-registry.js', './illustrations.js', './illustrations-empty.js',
  './aha-audience-modal.js', './aha-toast.js', './aha-notification.js',
];

const libDir = fileURLToPath(new URL('../lib/', import.meta.url));
const source = (dir, file) => readFileSync(join(dir, file), 'utf8');
const relativeImports = (text) => [...text.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.\/[\w./-]+\.js)['"]/g)].map((match) => match[1]);
const closure = (file, seen = new Set()) => {
  if (seen.has(file) || SHARED_STATE.includes(file)) return seen;
  seen.add(file);
  relativeImports(source(libDir, file)).forEach((next) => closure(next, seen));
  return seen;
};
const listFiles = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => relative(dir, join(entry.parentPath, entry.name)))
  .sort();

async function exportNames(file) {
  const { metafile } = await build({ entryPoints: [file], bundle: false, write: false, metafile: true, format: 'esm', outdir: 'x', logLevel: 'silent' });
  return Object.values(metafile.outputs)[0].exports.sort();
}

let outDir;
let metafiles;
before(async () => {
  outDir = mkdtempSync(join(tmpdir(), 'ds-cdn-lib-'));
  metafiles = await buildCdnLib(outDir);
});
after(() => rmSync(outDir, { recursive: true, force: true }));

test('the CDN tree keeps every lib/ file and adds only the unbundled entries', () => {
  const expected = [...listFiles(libDir), ...ENTRIES.map(unbundledName)].sort();
  assert.deepEqual(listFiles(outDir), expected);
  for (const entry of ENTRIES) assert.equal(source(outDir, unbundledName(entry)), source(libDir, `${entry}.js`));
});

for (const entry of ENTRIES) {
  test(`${entry}.js bundle exports the same names as the unbundled entry`, async () => {
    assert.deepEqual(await exportNames(join(outDir, `${entry}.js`)), await exportNames(join(libDir, `${entry}.js`)));
  });

  test(`${entry}.js bundle carries every module of the unbundled entry`, () => {
    const output = Object.values(metafiles[entry].outputs)[0];
    const emptied = [...closure(`./${entry}.js`)]
      .map((file) => `lib/${file.slice(2)}`)
      .filter((input) => !(output.inputs[input]?.bytesInOutput > 0) && input !== `lib/${entry}.js`);
    assert.deepEqual(emptied, []);
  });

  test(`${entry}.js bundle imports the shared-state modules instead of inlining them`, () => {
    const bundled = source(outDir, `${entry}.js`);
    const reached = new Set([...closure(`./${entry}.js`)].flatMap((file) => relativeImports(source(libDir, file))));
    const externalsReached = SHARED_STATE.filter((file) => reached.has(file));
    assert.ok(externalsReached.length > 0);
    assert.deepEqual(relativeImports(bundled).filter((file) => !SHARED_STATE.includes(file)), []);
    assert.deepEqual(externalsReached.filter((file) => !relativeImports(bundled).includes(file)), []);
    assert.deepEqual(Object.keys(metafiles[entry].inputs).filter((input) => SHARED_STATE.includes(`./${input.replace(/^lib\//, '')}`)), []);
  });
}
