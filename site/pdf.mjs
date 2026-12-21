// Prints PDF copies of the rules and the player guide into _site/, with
// headless Chrome (cards#86):
//
//   node build.mjs && node pdf.mjs
//
//   _site/games/<game>.pdf               one game's rules
//   _site/games/folding-table-rules.pdf  every game (games/all.html)
//   _site/guide/player-guide.pdf         the player guide (guide/all.html)
//
// Chrome comes from $CHROME, or the first of google-chrome, chromium or
// chromium-browser on the PATH (GitHub's Ubuntu runners have Google Chrome).
// Uses no npm packages. Exits non-zero if any PDF could not be made.

import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const site = path.join(root, '_site');

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    try {
      return execFileSync('which', [name], { encoding: 'utf8' }).trim();
    } catch {
      // not this one
    }
  }
  throw new Error('No Chrome or Chromium found: set CHROME to its path.');
}

async function jobs() {
  const games = (await readdir(path.join(site, 'games')))
    .filter((f) => f.endsWith('.html') && f !== 'index.html' && f !== 'all.html')
    .map((f) => [`games/${f}`, `games/${f.replace(/\.html$/, '.pdf')}`]);
  return [
    ...games,
    ['games/all.html', 'games/folding-table-rules.pdf'],
    ['guide/all.html', 'guide/player-guide.pdf'],
  ];
}

const chrome = findChrome();
const list = await jobs();
let failed = 0;
for (const [page, pdf] of list) {
  const src = path.join(site, page);
  const dest = path.join(site, pdf);
  try {
    if (!existsSync(src)) throw new Error(`${page} is missing; run node build.mjs first`);
    execFileSync(chrome, [
      '--headless',
      '--disable-gpu',
      '--no-sandbox',
      '--no-first-run',
      '--no-pdf-header-footer',
      // Lets the web fonts load before printing.
      '--virtual-time-budget=10000',
      `--print-to-pdf=${dest}`,
      pathToFileURL(src).href,
    ], { stdio: ['ignore', 'ignore', 'pipe'], timeout: 120_000 });
    if (!existsSync(dest) || statSync(dest).size < 1000) throw new Error('Chrome wrote no PDF');
    console.log(`${pdf} (${Math.round(statSync(dest).size / 1024)} KB)`);
  } catch (e) {
    failed++;
    console.error(`Could not print ${page}: ${e.message}`);
  }
}
if (failed) {
  console.error(`${failed} of ${list.length} PDFs failed.`);
  process.exit(1);
}
console.log(`Printed ${list.length} PDFs.`);
