import { describe, expect, it } from 'vitest';

import { colorValue } from './token-values';

describe('colorValue', () => {
  it('reads a colour from the light theme and from the dark block', () => {
    expect(colorValue('background', 'light')).toMatch(/^#[0-9a-f]{6}$/i);
    expect(colorValue('background', 'dark')).toMatch(/^#[0-9a-f]{6}$/i);
    expect(colorValue('background', 'dark')).not.toBe(colorValue('background', 'light'));
  });
});
