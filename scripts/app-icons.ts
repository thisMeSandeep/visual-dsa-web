/**
 * bun run app-icons
 *
 * Draws the site's icons from the logo (`SiteMark` in src/components/site-nav.tsx): an orange
 * root over three hollow nodes, in light lines on a charcoal tile (the footer's colours). Writes
 * src/app/favicon.ico (config.pwa.appIcons.favicon sizes), src/app/icon.png, src/app/apple-icon.png
 * and the web app manifest's icons in public/icons/ (config.pwa.icons). The files are committed;
 * run this again after changing the logo or its colours.
 *
 * Small sizes get heavier lines and larger nodes, so the tree still reads at 16 pixels; the large
 * icons keep the logo's light strokes. Maskable icons fill their square and keep the tree inside
 * the safe zone (the middle 80% circle). Each SVG is rendered by Chromium at its exact pixel size.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { chromium } from '@playwright/test';

import { config } from '@/config';
import { colorValue } from '@/theme/token-values';

const ROOT = join(import.meta.dirname, '..');
const { icons, appIcons } = config.pwa;

const TILE = colorValue('footer', 'light');
const LINE = colorValue('footer-ink', 'light');
const ROOT_FILL = colorValue('signal', 'light');

/** The logo's nodes on SiteMark's 28-unit grid: the root, then the three it links to. */
const ROOT_NODE = { x: 9, y: 5 };
const CHILDREN = [
  { x: 6, y: 22 },
  { x: 14, y: 22 },
  { x: 22, y: 10 },
] as const;
/** The tree's middle and height on that grid (node edges included), for centring and scaling. */
const MARK_CENTRE = { x: 14, y: 13.5 };
const MARK_HEIGHT = 23;

type Style = {
  /** The tree's height as a share of the icon. */
  fill: number;
  /** Line width and node radius, in grid units. */
  stroke: number;
  radius: number;
  /** Corner radius as a share of the icon; 0 for a full square. */
  corner: number;
  /** Filled nodes: at 16 pixels a hollow node's hole is under a pixel and neighbours run together. */
  solid?: boolean;
};

/** Heavier lines and bigger nodes as the icon shrinks; the largest keep the logo's own weight. */
function styleFor(size: number, shape: 'rounded' | 'square' | 'maskable'): Style {
  const corner = shape === 'rounded' ? 0.225 : 0;
  if (shape === 'maskable') return { fill: 0.46, stroke: 1.7, radius: 3.1, corner };
  if (size <= 16) return { fill: 0.82, stroke: 2.6, radius: 2.8, corner: 0.18, solid: true };
  if (size <= 32) return { fill: 0.72, stroke: 2.6, radius: 3.4, corner };
  if (size <= 48) return { fill: 0.66, stroke: 2.2, radius: 3.2, corner };
  return { fill: 0.55, stroke: 1.6, radius: 3.1, corner };
}

/** One icon as an SVG document of `size` pixels. */
function iconSvg(size: number, shape: 'rounded' | 'square' | 'maskable'): string {
  const { fill, stroke, radius, corner, solid = false } = styleFor(size, shape);
  const scale = (size * fill) / MARK_HEIGHT;
  const offsetX = size / 2 - MARK_CENTRE.x * scale;
  const offsetY = size / 2 - MARK_CENTRE.y * scale;
  // Each line runs from the root's edge to the child's edge, like SiteMark's.
  const lines = CHILDREN.map((child) => {
    const dx = child.x - ROOT_NODE.x;
    const dy = child.y - ROOT_NODE.y;
    const length = Math.hypot(dx, dy);
    const ux = (dx / length) * radius;
    const uy = (dy / length) * radius;
    return `M${ROOT_NODE.x + ux} ${ROOT_NODE.y + uy}L${child.x - ux} ${child.y - uy}`;
  }).join('');
  const nodes = CHILDREN.map(
    (child) =>
      `<circle cx="${child.x}" cy="${child.y}" r="${radius}"${solid ? ` fill="${LINE}" stroke="none"` : ''}/>`,
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${size * corner}" fill="${TILE}"/>
  <g transform="translate(${offsetX} ${offsetY}) scale(${scale})">
    <g fill="none" stroke="${LINE}" stroke-width="${stroke}" stroke-linecap="round">
      <path d="${lines}"/>
      ${nodes.join('')}
    </g>
    <circle cx="${ROOT_NODE.x}" cy="${ROOT_NODE.y}" r="${radius}" fill="${ROOT_FILL}"/>
  </g>
</svg>`;
}

/** Bytes in an ICO header and in each of its directory entries. */
const ICO_HEADER = 6;
const ICO_ENTRY = 16;
const ICO_TYPE_ICON = 1;
const ICO_BITS = 32;
/** ICO stores 256 as 0 in its one-byte width and height. */
const ICO_FULL = 256;

/** An .ico holding PNG images (every current browser reads PNG entries). */
function ico(images: { size: number; png: Buffer }[]): Buffer {
  const header = Buffer.alloc(ICO_HEADER + ICO_ENTRY * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(ICO_TYPE_ICON, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, index) => {
    const at = ICO_HEADER + ICO_ENTRY * index;
    header.writeUInt8(size >= ICO_FULL ? 0 : size, at);
    header.writeUInt8(size >= ICO_FULL ? 0 : size, at + 1);
    header.writeUInt8(0, at + 2); // no palette
    header.writeUInt8(0, at + 3); // reserved
    header.writeUInt16LE(1, at + 4); // colour planes
    header.writeUInt16LE(ICO_BITS, at + 6);
    header.writeUInt32LE(png.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map(({ png }) => png)]);
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  /** Renders one icon at its exact size, with transparent corners where it's rounded. */
  const render = async (size: number, shape: 'rounded' | 'square' | 'maskable') => {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(
      `<html><body style="margin:0;background:transparent">${iconSvg(size, shape)}</body></html>`,
    );
    return page.screenshot({
      omitBackground: true,
      clip: { x: 0, y: 0, width: size, height: size },
    });
  };
  const write = (path: string, bytes: Buffer) => {
    writeFileSync(join(ROOT, path), bytes);
    console.log(`${path} (${bytes.length} bytes)`);
  };

  const favicons = [];
  for (const size of appIcons.favicon) favicons.push({ size, png: await render(size, 'rounded') });
  write('src/app/favicon.ico', ico(favicons));
  write('src/app/icon.png', await render(appIcons.icon, 'rounded'));
  write('src/app/apple-icon.png', await render(appIcons.apple, 'square'));
  for (const { src, size, purpose } of icons) {
    write(join('public', src), await render(size, purpose === 'maskable' ? 'maskable' : 'rounded'));
  }
} finally {
  await browser.close();
}
