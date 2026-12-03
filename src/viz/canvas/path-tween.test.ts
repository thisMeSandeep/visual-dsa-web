import { describe, expect, it } from 'vitest';

import { mixPath, sameShape, splitPath } from './path-tween';

describe('path tween', () => {
  it('blends the numbers of two paths with the same commands', () => {
    const a = splitPath('M 0 81 H 168');
    const b = splitPath('M 0 201 H 168');
    expect(sameShape(a, b)).toBe(true);
    expect(mixPath(a, b, 0.5)).toBe('M 0 141 H 168');
    expect(mixPath(a, b, 1)).toBe('M 0 201 H 168');
  });

  it('keeps negative and decimal numbers', () => {
    const a = splitPath('M -2.5 0 L 10 1e1');
    const b = splitPath('M 2.5 0 L 20 20');
    expect(mixPath(a, b, 0.5)).toBe('M 0 0 L 15 15');
  });

  it('refuses paths whose commands differ', () => {
    expect(sameShape(splitPath('M 0 0 H 10'), splitPath('M 0 0 V 10'))).toBe(false);
    expect(sameShape(splitPath('M 0 0 H 10'), splitPath('M 0 0 H 10 V 4'))).toBe(false);
  });
});
