import { describe, it, expect } from 'vitest';

import { config } from '@/config';

import { parseDays, parseRotation } from './count-input';

const { dayRange } = config.patterns.modifiedBinarySearch;

describe('count fields', () => {
  it('reads a whole number in range', () => {
    expect(parseDays(' 3 ')).toEqual({ ok: true, count: 3 });
    expect(parseRotation('0')).toEqual({ ok: true, count: 0 });
  });

  it('explains an empty field, a non-number and one out of range', () => {
    expect(parseDays('')).toMatchObject({ ok: false });
    expect(parseDays('2.5')).toMatchObject({
      ok: false,
      problem: expect.stringContaining('whole'),
    });
    expect(parseDays(String(dayRange.max + 1))).toMatchObject({
      ok: false,
      problem: `Use a number from ${dayRange.min} to ${dayRange.max}.`,
    });
    expect(parseRotation(String(config.engine.maxItems))).toMatchObject({ ok: false });
  });
});
