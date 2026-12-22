#!/usr/bin/env node
// Builds the lib/ tree the public CDN serves (publish-cdn.yml): a copy of lib/ in which the four
// surface entries are single esbuild ESM bundles at their usual names, and each original entry
// stays reachable as <entry>.unbundled.js next to it. Git lib/ and the npm package are never touched.
//
//   node bundle-entries.mjs [outDir]      default dist/cdn/lib
import { build } from 'esbuild';
import { cpSync, copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const LIB = join(ROOT, 'lib');

export const ENTRIES = ['canvas', 'audience', 'settings', 'all'];

// Kept as separate files because slide types also import them directly, and an inlined second copy would
// split state other files share: deck tokens, the submission lock, the icon and illustration registries,
// the open-modal stack and page scroll lock, and the toast classes other files extend and test with instanceof.
// The illustration sets are lazy dynamic imports and too large to inline.
export const EXTERNALS = [
  './audience-deck.js',
  './canvas-deck.js',
  './deck.js',
  './icons-registry.js',
  './illustrations-registry.js',
  './illustrations.js',
  './illustrations-empty.js',
  './aha-audience-modal.js',
  './aha-toast.js',
  './aha-notification.js',
];

export const unbundledName = (entry) => `${entry}.unbundled.js`;

export async function bundleEntry(entry, { outfile, minify = false, write = true } = {}) {
  return build({
    entryPoints: [join(LIB, `${entry}.js`)],
    outfile,
    write,
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    external: EXTERNALS,
    // package.json `sideEffects` describes the npm package for consumer bundlers; honoured here it would
    // drop the bare `import './aha-x.js'` registrations of any element file the list does not name.
    ignoreAnnotations: true,
    minify,
    legalComments: 'none',
    metafile: true,
    logLevel: 'warning',
  });
}

export async function buildCdnLib(outDir, { minify = false } = {}) {
  mkdirSync(outDir, { recursive: true });
  cpSync(LIB, outDir, { recursive: true });
  const metafiles = {};
  for (const entry of ENTRIES) {
    copyFileSync(join(LIB, `${entry}.js`), join(outDir, unbundledName(entry)));
    const result = await bundleEntry(entry, { outfile: join(outDir, `${entry}.js`), minify });
    metafiles[entry] = result.metafile;
  }
  return metafiles;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const outDir = resolve(process.argv[2] || join(ROOT, 'dist', 'cdn', 'lib'));
  const metafiles = await buildCdnLib(outDir);
  for (const [entry, meta] of Object.entries(metafiles)) {
    const [, out] = Object.entries(meta.outputs)[0];
    console.log(`${entry}.js  ${Object.keys(meta.inputs).length} modules  ${(out.bytes / 1024).toFixed(1)} KB`);
  }
  console.log(`CDN lib written to ${outDir}`);
}
