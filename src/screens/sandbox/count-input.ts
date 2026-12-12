import { config } from '@/config';

/**
 * Checks a typed whole number within limits, such as days allowed or how far to rotate. What it
 * means for the structure is the engine's job.
 */
export type ParsedCount = { ok: true; count: number } | { ok: false; problem: string };

type Rules = { min: number; max: number; empty: string };

export function countParser({ min, max, empty }: Rules): (text: string) => ParsedCount {
  return (text) => {
    const trimmed = text.trim();
    if (trimmed === '') return { ok: false, problem: empty };
    if (!/^\d+$/.test(trimmed)) return { ok: false, problem: `Use a whole number, like ${min}.` };
    const count = Number(trimmed);
    if (count < min || count > max) {
      return { ok: false, problem: `Use a number from ${min} to ${max}.` };
    }
    return { ok: true, count };
  };
}

const { dayRange } = config.patterns.modifiedBinarySearch;

/** Days allowed to ship everything (modified binary search). */
export const parseDays = countParser({
  ...dayRange,
  empty: `Type how many days, like ${dayRange.min + 1}.`,
});

const { targetRange } = config.patterns.treeDfs;

/** The sum a path from the root to a leaf should add up to (path sum). */
export const parseTargetSum = countParser({
  ...targetRange,
  empty: 'Type a target sum first, like 12.',
});

/** How many places to rotate a sorted array left: 0 up to one less than the longest array. */
export const parseRotation = countParser({
  min: 0,
  max: config.engine.maxItems - 1,
  empty: 'Type how far to rotate, like 3, or 0 for none.',
});
