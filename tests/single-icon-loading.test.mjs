import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { evaluateInPage, resolveChrome } from '../cdp.mjs';
import { icons } from '../lib/icons-registry.js';
import { illustrations } from '../lib/illustrations-registry.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const skip = existsSync(resolveChrome()) ? false : 'needs headless Chrome (set CHROME_BIN)';
const namesIn = (dir) => readdirSync(join(root, 'lib', dir)).map((file) => file.replace(/\.js$/, '')).sort();

test('every icon but the retired spellings, and every illustration, has a module holding the registry drawing', () => {
  const canonical = Object.keys(icons).filter((name) => !icons[name].aliasOf).sort();
  assert.deepEqual(namesIn('icons'), canonical);
  assert.deepEqual(namesIn('illustrations'), Object.keys(illustrations).sort());
  for (const [dir, registry] of [['icons', icons], ['illustrations', illustrations]]) {
    for (const name of namesIn(dir)) {
      assert.ok(readFileSync(join(root, 'lib', dir, `${name}.js`), 'utf8').includes(JSON.stringify(registry[name].body)), `${dir}/${name} is out of date: run npm run generate`);
    }
  }
});

test('an app bundle importing one icon, one illustration and one logo by package name carries only those', async () => {
  const { metafile, outputFiles } = await build({
    stdin: {
      contents: `import '@ahaslides-product/design/icons/system-bell';
        import '@ahaslides-product/design/illustrations/empty-folder';
        import logo from '@ahaslides-product/design/logo/thesplash.svg';
        console.log(logo);`,
      resolveDir: root,
    },
    bundle: true, splitting: true, format: 'esm', write: false, metafile: true, outdir: join(tmpdir(), 'single-import'), loader: { '.svg': 'file' }, logLevel: 'silent',
  });
  const [, boot] = Object.entries(metafile.outputs).find(([, output]) => output.entryPoint === '<stdin>');
  const statics = boot.imports.filter((entry) => entry.kind === 'import-statement').map((entry) => entry.path);
  const bootFiles = Object.entries(metafile.outputs).filter(([path, output]) => output === boot || statics.includes(path));
  const inputs = bootFiles.flatMap(([, output]) => Object.keys(output.inputs));
  for (const needed of ['lib/icons/system-bell.js', 'lib/illustrations/empty-folder.js']) assert.ok(inputs.includes(needed), `${needed} was dropped`);
  assert.deepEqual(inputs.filter((input) => input.endsWith('-registry.js')), []);
  assert.ok(outputFiles.some((file) => /thesplash.*\.svg$/.test(file.path)));
});

async function open(query) {
  const requested = [];
  const server = createServer((request, response) => {
    const file = join(root, normalize(new URL(request.url, 'http://localhost').pathname));
    requested.push(file);
    if (!existsSync(file)) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'content-type': file.endsWith('.js') ? 'text/javascript' : 'text/html' }).end(readFileSync(file));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const url = `http://127.0.0.1:${server.address().port}/tests/single-icon-loading.html#${new URLSearchParams(query)}`;
    const page = await evaluateInPage(url, 'window.result', { readyExpr: '!!window.result', timeout: 45000 });
    return { ...page, catalogueFiles: requested.map((file) => file.split('/').pop()).filter((file) => file.endsWith('-registry.js')) };
  } finally {
    server.closeAllConnections();
    server.close();
  }
}

test('one icon and one illustration draw without the full sets, in the text colour and at the paired stroke', { skip }, async () => {
  const page = await open([['element', 'aha-icon:system-bell'], ['element', 'aha-illustration:empty-folder'], ['load', 'icons/system-bell'], ['load', 'illustrations/empty-folder']]);
  assert.deepEqual(page.errors, []);
  assert.deepEqual(page.states, { 'system-bell': 'drawn', 'empty-folder': 'drawn' });
  assert.deepEqual(page.catalogueFiles, []);
  assert.equal(page.stroke, 'rgb(1, 2, 3)');
  assert.equal(parseFloat(page.strokeWidth), 1.5 * parseFloat(icons['system-bell'].viewBox.split(' ')[2]) / 16);
});

test('a name nobody imported fetches the full set and draws, and only a wrong name gets the error box', { skip }, async () => {
  for (const [tag, dir, single, other] of [['aha-icon', 'icons', 'system-bell', 'system-gear'], ['aha-illustration', 'illustrations', 'empty-folder', 'empty-report']]) {
    const page = await open([single, other, 'no-such-name'].map((name) => ['element', `${tag}:${name}`]).concat([['load', `${dir}/${single}`], ['settled', 'error box']]));
    assert.deepEqual(page.errors, []);
    assert.deepEqual(page.states, { [single]: 'drawn', [other]: 'drawn', 'no-such-name': 'error box' });
    assert.deepEqual(page.catalogueFiles, [`${dir}-registry.js`]);
  }
});
