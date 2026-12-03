import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { config } from '@/config';

import { ACCENT_ROLES, COLOR_TOKENS, VIZ_SIZE_VARS } from '.';

const css = readFileSync(join(import.meta.dirname, 'tokens.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

/** The body of the first block whose header contains `header`, braces matched. */
function block(header: string): string {
  const start = css.indexOf(header);
  if (start < 0) throw new Error(`No block "${header}" in tokens.css`);
  const open = css.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++;
    if (css[i] === '}' && --depth === 0) return css.slice(open + 1, i);
  }
  throw new Error(`Unclosed block "${header}"`);
}

/** Custom properties declared in a block, with their values. */
function declared(body: string, prefix: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const [, name, value] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    if (name.startsWith(prefix)) found.set(name, value.trim());
  }
  return found;
}

const light = block('@theme static');
const dark = block(":root[data-theme='dark']");
const lightColors = declared(light, '--color-');
const darkColors = declared(dark, '--color-');
const PRIMARY_GROUP = ACCENT_ROLES.map((role) => `--color-${role}`);

describe('tokens.css colours', () => {
  it('match COLOR_TOKENS in both directions', () => {
    const inFile = [...lightColors.keys()].filter((name) => name !== '--color-*');
    expect(inFile.sort()).toEqual(COLOR_TOKENS.map((token) => `--color-${token}`).sort());
  });

  it('give every colour a dark value, except the accent-driven primary group', () => {
    const expected = [...lightColors.keys()].filter(
      (name) => name !== '--color-*' && !PRIMARY_GROUP.includes(name),
    );
    expect([...darkColors.keys()].sort()).toEqual(expected.sort());
  });

  it('take the primary group from the default accent', () => {
    for (const role of ACCENT_ROLES) {
      expect(lightColors.get(`--color-${role}`)).toBe(
        `var(--accent-${config.settings.defaults.accent}-${role})`,
      );
    }
  });
});

describe('tokens.css accents', () => {
  const lightAccents = declared(light, '--accent-');
  const darkAccents = declared(dark, '--accent-');

  it('define exactly the accents in config, every role, in both themes', () => {
    const expected = config.settings.accents
      .flatMap((accent) => ACCENT_ROLES.map((role) => `--accent-${accent}-${role}`))
      .sort();
    expect([...lightAccents.keys()].sort()).toEqual(expected);
    expect([...darkAccents.keys()].sort()).toEqual(expected);
  });

  it('point the primary group at each accent other than the default', () => {
    for (const accent of config.settings.accents) {
      if (accent === config.settings.defaults.accent) continue;
      const rule = declared(block(`:root[data-accent='${accent}']`), '--color-');
      for (const role of ACCENT_ROLES) {
        expect(rule.get(`--color-${role}`)).toBe(`var(--accent-${accent}-${role})`);
      }
    }
  });
});

describe('tokens.css sizes', () => {
  it('define every canvas size useVizSizes reads', () => {
    const sizes = declared(css, '--viz-');
    for (const name of Object.values(VIZ_SIZE_VARS)) expect(sizes.has(name), name).toBe(true);
  });
});
