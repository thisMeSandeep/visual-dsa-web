import { describe, it, expect } from 'vitest';
import { config } from '@/config';
import { createRng } from '@/engine/core/rng';

import { intervalsText, parseInterval, parseIntervals, randomIntervals } from './intervals-input';

const { range, maxIntervals, random } = config.patterns.intervals;

describe('parseIntervals', () => {
  it('accepts intervals separated by commas or spaces, with any dash', () => {
    const expected = {
      ok: true,
      intervals: [
        [3, 5],
        [1, 4],
        [8, 10],
      ],
    };
    expect(parseIntervals('3-5, 1-4, 8-10')).toEqual(expected);
    expect(parseIntervals(' 3 - 5  1–4,8-10 ')).toEqual(expected);
  });

  it('reads an empty field as no intervals', () => {
    expect(parseIntervals('  ')).toEqual({ ok: true, intervals: [] });
  });

  it('explains what is wrong, naming the interval', () => {
    const problem = (text: string) => {
      const parsed = parseIntervals(text);
      return parsed.ok ? undefined : parsed.problem;
    };
    expect(problem('3-5, 7')).toBe('Type each one as start-end, like 3-5. “7” isn’t.');
    expect(problem('a-b')).toMatch(/“a-b” isn’t/);
    expect(problem('5-3')).toBe('An interval ends after it starts: 5-3 doesn’t.');
    expect(problem('4-4')).toMatch(/ends after it starts/);
    expect(problem(`1-${range.max + 1}`)).toMatch(/whole numbers from 0 to 20/);
    expect(
      problem(
        Array(maxIntervals + 1)
          .fill('1-2')
          .join(' '),
      ),
    ).toMatch(/too many/);
  });
});

describe('parseInterval', () => {
  it('takes exactly one', () => {
    expect(parseInterval('6-9')).toEqual({ ok: true, interval: [6, 9] });
    for (const text of ['', '1-2, 3-4']) {
      expect(parseInterval(text)).toEqual({
        ok: false,
        problem: 'Type one interval to insert, like 6-9.',
      });
    }
    expect(parseInterval('9-6')).toMatchObject({ ok: false });
  });
});

describe('randomIntervals', () => {
  it('makes intervals the field accepts, whatever the seed', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const text = randomIntervals(createRng(seed));
      const parsed = parseIntervals(text);
      expect(parsed.ok).toBe(true);
      if (!parsed.ok) continue;
      expect(parsed.intervals).toHaveLength(random.count);
      expect(intervalsText(parsed.intervals)).toBe(text);
    }
  });
});
