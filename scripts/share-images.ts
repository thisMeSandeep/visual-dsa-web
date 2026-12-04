/**
 * bun run share-images
 *
 * Draws every share image (Open Graph and X cards, W-102) from the /dev/share page and saves
 * them as PNGs in public/og/: one for the site and one per topic. The cards are real pages, so
 * they use the site's own fonts, colours and topic drawings. Static export has no server to draw
 * them on request, so they're made here and committed. Run it again after adding a topic or
 * changing a title or summary; `bun run validate:content` fails while any is missing.
 *
 * Starts its own `next dev` on config.site.shareImage.capturePort and stops it when done. Next.js
 * allows one dev server per folder, so if one is already running, the cards are drawn there.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { chromium } from '@playwright/test';

import { config } from '@/config';

import { pngSize } from './lib/png-size';

const { width, height, scale, folder, capturePort } = config.site.shareImage;
const ROOT = join(import.meta.dirname, '..');
const OUTPUT = join(ROOT, 'public', folder);
const SHARE_PATH = '/dev/share';
/** How long the first compile of the dev page may take. */
const READY_TIMEOUT_MS = 120_000;
const POLL_MS = 500;

/** The server's address: our own, or the one Next.js names when another is already running. */
let origin = `http://localhost:${capturePort}`;
let output = '';
const server = spawn('bunx', ['next', 'dev', '--port', String(capturePort)], { cwd: ROOT });
const listen = (chunk: Buffer) => {
  output += chunk.toString();
  const running = /Another next dev server is already running[\s\S]*?Local:\s+(\S+)/.exec(output);
  if (running?.[1]) origin = running[1];
};
server.stdout.on('data', listen);
server.stderr.on('data', listen);

async function waitForPage() {
  const deadline = Date.now() + READY_TIMEOUT_MS;
  while (Date.now() < deadline) {
    try {
      if ((await fetch(origin + SHARE_PATH)).ok) return;
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
  throw new Error(`${origin}${SHARE_PATH} didn't load within ${READY_TIMEOUT_MS / 1000}s`);
}

try {
  await waitForPage();
  mkdirSync(OUTPUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: scale, colorScheme: 'light' });
  await page.goto(origin + SHARE_PATH, { waitUntil: 'networkidle' });
  // The dev server's own badge floats over the page; it isn't part of any card.
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
  await page.evaluate(() => document.fonts.ready);

  const cards = page.locator('[data-share-id]');
  const ids = await cards.evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute('data-share-id') ?? ''),
  );
  const wrong: string[] = [];
  for (const [index, id] of ids.entries()) {
    const file = join(OUTPUT, `${id}.png`);
    await cards.nth(index).screenshot({ path: file });
    const size = pngSize(readFileSync(file));
    if (size.width !== width || size.height !== height) {
      wrong.push(`${id}: ${size.width} × ${size.height}`);
    }
  }
  await browser.close();

  if (wrong.length > 0) {
    console.error(`✗ Expected ${width} × ${height}:\n  ${wrong.join('\n  ')}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ ${ids.length} share images → public/${folder}/`);
  }
} finally {
  server.kill();
}
