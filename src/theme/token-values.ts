/**
 * A colour token's value, read from tokens.css at build time, for the few places that need a
 * literal colour rather than var(--…): the web app manifest and the browser's theme colour.
 * Server-only (it reads the file); route files call it while the static export is built.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { ColorToken } from '.';

const DARK_BLOCK = ":root[data-theme='dark']";

let css: string | undefined;
const source = () =>
  (css ??= readFileSync(join(process.cwd(), 'src', 'theme', 'tokens.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  ));

/** The body of the block that starts at `start`, braces matched. */
function blockAt(text: string, start: number): string {
  const open = text.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '{') depth++;
    if (text[i] === '}' && --depth === 0) return text.slice(open + 1, i);
  }
  throw new Error('Unclosed block in tokens.css');
}

/** `--color-<token>` in the light theme (the first definition) or the dark block. */
export function colorValue(token: ColorToken, theme: 'light' | 'dark'): string {
  const text = source();
  const scope = theme === 'dark' ? blockAt(text, text.indexOf(DARK_BLOCK)) : text;
  const match = new RegExp(`--color-${token}:\\s*([^;]+);`).exec(scope);
  if (!match?.[1]) throw new Error(`No --color-${token} for the ${theme} theme in tokens.css`);
  return match[1].trim();
}
