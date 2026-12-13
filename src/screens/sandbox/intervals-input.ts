import { config } from '@/config';
import { spanProblem, type Span } from '@/engine/algorithms/patterns';
import type { Rng } from '@/engine/core/rng';

const { range, maxIntervals, random } = config.patterns.intervals;

/** An interval as operation input: its start and its end. */
export type Pair = [start: number, end: number];

export type ParsedIntervals = { ok: true; intervals: Pair[] } | { ok: false; problem: string };
export type ParsedInterval = { ok: true; interval: Pair } | { ok: false; problem: string };

const pairText = ({ start, end }: Span) => `${start}-${end}`;

/**
 * Checks typed intervals (F-606), such as `3-5, 1-4, 8-10`: a start and an end joined by a dash,
 * separated by commas or spaces. An empty field is an empty list, which every problem can run on.
 */
export function parseIntervals(text: string): ParsedIntervals {
  const parts = text
    // "3 - 5" and "3–5" (the dash the canvas shows) are the same interval.
    .replace(/\s*[-–]\s*/g, '-')
    .split(/[\s,]+/)
    .filter(Boolean);
  if (parts.length > maxIntervals) {
    return { ok: false, problem: `That’s too many to draw: at most ${maxIntervals} intervals.` };
  }
  const intervals: Pair[] = [];
  for (const part of parts) {
    const match = /^(\d+)-(\d+)$/.exec(part);
    if (!match) {
      return { ok: false, problem: `Type each one as start-end, like 3-5. “${part}” isn’t.` };
    }
    const pair: Pair = [Number(match[1]), Number(match[2])];
    const problem = spanProblem({ start: pair[0], end: pair[1] });
    if (problem) return { ok: false, problem };
    intervals.push(pair);
  }
  return { ok: true, intervals };
}

/** Checks the one interval to insert, such as `6-9`. */
export function parseInterval(text: string): ParsedInterval {
  const parsed = parseIntervals(text);
  if (!parsed.ok) return parsed;
  const [interval, ...rest] = parsed.intervals;
  if (!interval || rest.length > 0) {
    return { ok: false, problem: 'Type one interval to insert, like 6-9.' };
  }
  return { ok: true, interval };
}

/** Intervals as the field shows them: "3-5, 1-4". */
export const intervalsText = (pairs: readonly Pair[]) =>
  pairs.map(([start, end]) => pairText({ start, end })).join(', ');

/** Random intervals of mixed lengths, short enough that some overlap and some don't. */
export function randomIntervals(rng: Rng): string {
  const { count, length } = random;
  return intervalsText(
    Array.from({ length: count }, (): Pair => {
      const long = rng.int(length.min, length.max);
      const start = rng.int(range.min, range.max - long);
      return [start, start + long];
    }),
  );
}
