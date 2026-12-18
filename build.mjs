/**
 * Build the two generated halves of the bundle from `src/`.
 *
 *   client.js  the browser module, with every image inlined as a data URI — the
 *              client module system serves plugin bundles as JavaScript at
 *              `/plugins/<package>/client.js` and reaches no other file in the
 *              package, so artwork has to travel inside the module.
 *   boot.css   the stylesheet the Host half reads and injects into the served
 *              index, for the boot screen that exists before any plugin can run.
 *   boot.js    the splash dwell script, injected the same way. Both stay plain
 *              data on purpose: the Host process caches loaded modules, so
 *              anything compiled into JavaScript would need a process restart
 *              for every artwork, layout or timing tweak, while a file read per
 *              index render only needs a page refresh.
 *
 *   node build.mjs
 */
import { Script } from 'node:vm';
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

/**
 * @typedef {object} Asset
 * @property {string} placeholder token the source writes
 * @property {string} file path under the bundle
 * @property {string} mime media type for the data URI
 */

/** @type {ReadonlyArray<Asset>} */
const ASSETS = [
  { placeholder: '__BACKDROP_URI__', file: 'assets/backdrop.webp', mime: 'image/webp' },
  { placeholder: '__AVATAR_URI__', file: 'assets/avatar.webp', mime: 'image/webp' },
  { placeholder: '__FAVICON_URI__', file: 'assets/favicon.png', mime: 'image/png' },
  { placeholder: '__FOLDER_URI__', file: 'assets/folder.webp', mime: 'image/webp' },
  { placeholder: '__FOLDER_DARK_URI__', file: 'assets/folder-dark.webp', mime: 'image/webp' },
  { placeholder: '__PANEL_ART_URI__', file: 'assets/panel-art.webp', mime: 'image/webp' },
  { placeholder: '__MASCOT_URI__', file: 'assets/mascot.webp', mime: 'image/webp' },
  { placeholder: '__BOOT_HERO_URI__', file: 'assets/boot-hero.webp', mime: 'image/webp' },
];

/**
 * Replace every placeholder in `text` with its asset's data URI.
 * @param text - source text carrying placeholders.
 * @param only - restrict substitution to these placeholders.
 * @returns the substituted text.
 */
function inline(text, only) {
  let out = text;
  for (const asset of ASSETS) {
    if (only !== undefined && !only.includes(asset.placeholder)) continue;
    const path = join(here, asset.file);
    const bytes = readFileSync(path);
    const uri = `data:${asset.mime};base64,${bytes.toString('base64')}`;
    if (!out.includes(asset.placeholder)) throw new Error(`build: ${asset.placeholder} is absent from the source`);
    out = out.split(asset.placeholder).join(uri);
    const kib = (statSync(path).size / 1024).toFixed(1);
    process.stdout.write(`  ${asset.file.padEnd(24)} ${kib.padStart(7)} KiB → ${uri.length} chars\n`);
  }
  return out;
}

/** Refuse to ship a file that still carries an unsubstituted placeholder. */
function assertSubstituted(text, name) {
  const left = text.match(/__[A-Z_]+_URI__/gu);
  if (left !== null) throw new Error(`build: ${name} still has ${left.join(', ')}`);
}

/** Placeholders the browser module carries. */
const CLIENT_PLACEHOLDERS = [
  '__BACKDROP_URI__',
  '__AVATAR_URI__',
  '__FAVICON_URI__',
  '__FOLDER_URI__',
  '__FOLDER_DARK_URI__',
  '__PANEL_ART_URI__',
  '__MASCOT_URI__',
];
/** Placeholder the Host-injected boot stylesheet carries. */
const BOOT_PLACEHOLDERS = ['__BOOT_HERO_URI__'];

// ── client.js ──────────────────────────────────────────────────────────────
const client = inline(readFileSync(join(here, 'src/client.js'), 'utf8'), CLIENT_PLACEHOLDERS);
assertSubstituted(client, 'client.js');
writeFileSync(join(here, 'client.js'), client);
// The stylesheet lives inside a template literal, so a stray backtick there ends
// it and turns the rest of the CSS into JavaScript. Compiling the output turns
// that into a build failure instead of a plugin that silently stops activating.
try {
  new Script(client, { filename: 'client.js' });
} catch (error) {
  throw new Error(`build: client.js does not parse: ${error.message}`);
}
process.stdout.write(`  ${'client.js'.padEnd(24)} ${(Buffer.byteLength(client) / 1024).toFixed(1).padStart(7)} KiB\n`);

// ── boot.css ───────────────────────────────────────────────────────────────
const boot = inline(readFileSync(join(here, 'src/boot.css'), 'utf8'), BOOT_PLACEHOLDERS);
assertSubstituted(boot, 'boot.css');
// The index renderer pastes a style row's text in verbatim without escaping it,
// so a literal closing style tag inside the sheet would end the element early
// and spill the rest of the CSS into the document as text.
if (/<\/style/iu.test(boot)) throw new Error('build: boot.css contains a literal </style');
writeFileSync(join(here, 'boot.css'), boot);
process.stdout.write(`  ${'boot.css'.padEnd(24)} ${(Buffer.byteLength(boot) / 1024).toFixed(1).padStart(7)} KiB\n`);

// ── boot.js ────────────────────────────────────────────────────────────────
// No placeholders: it is copied so that the same closing-tag guard covers it,
// and so the shipped layout stays "root is generated, src is authored".
const dwell = readFileSync(join(here, 'src/boot.js'), 'utf8');
if (/<\/script/iu.test(dwell)) throw new Error('build: boot.js contains a literal </script');
writeFileSync(join(here, 'boot.js'), dwell);
process.stdout.write(`  ${'boot.js'.padEnd(24)} ${(Buffer.byteLength(dwell) / 1024).toFixed(1).padStart(7)} KiB\n`);
