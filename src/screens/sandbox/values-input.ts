import { z } from 'zod';

import { config } from '@/config';
import { captionText } from '@/content/captions';
import { checkValue } from '@/engine/core/limits';
import type { Rng } from '@/engine/core/rng';

const { minItems, randomCount } = config.structures.sorting;
const { maxItems, valueRange } = config.engine;
const prefixSums = config.patterns.prefixSums;
const ship = config.patterns.modifiedBinarySearch;
const { numbers: choices, randomRange: smallNumbers } = config.patterns.backtracking;
const repeats = config.patterns.topK.randomRepeats;

type Range = { readonly min: number; readonly max: number };

export type ParsedValues = { ok: true; values: string[] } | { ok: false; problem: string };

/** A parser for a typed list of numbers with these limits. */
function valuesParser(rules: {
  range: Range;
  minItems: number;
  maxItems: number;
  tooFew: string;
}): (text: string) => ParsedValues {
  const schema = z
    .string()
    .transform((text) => text.split(/[\s,]+/).filter((part) => part.length > 0))
    .pipe(
      z
        .array(z.string().regex(/^-?\d+(\.\d+)?$/, 'Use numbers only, like 5 3 8 1.'))
        .min(1, 'Type some numbers first, like 5 3 8 1, or use Random.')
        .min(rules.minItems, rules.tooFew)
        .max(rules.maxItems, `That’s too many to draw: at most ${rules.maxItems} numbers.`),
    );
  return (text) => {
    const parsed = schema.safeParse(text);
    if (!parsed.success) {
      return { ok: false, problem: parsed.error.issues[0]?.message ?? 'Check the numbers.' };
    }
    for (const part of parsed.data) {
      const problem = checkValue(Number(part), rules.range);
      if (problem) return { ok: false, problem: captionText(problem.message).replaceAll('**', '') };
    }
    return { ok: true, values: parsed.data.map((part) => String(Number(part))) };
  };
}

/**
 * Checks a typed list of numbers for a sort (F-601, F-606): separated by spaces or commas,
 * `minItems` to `maxItems` of them, each a whole number in the engine's range. Problems are
 * explained in words.
 */
export const parseValues = valuesParser({
  range: valueRange,
  minItems,
  maxItems,
  tooFew: `Type at least ${minItems} numbers, so there’s something to sort.`,
});

/**
 * Checks typed numbers for prefix sums: negatives allowed, within the topic's own range and
 * count, so every running total fits a cell.
 */
export const parseSignedValues = valuesParser({
  range: prefixSums.valueRange,
  minItems: 1,
  maxItems: prefixSums.maxItems,
  tooFew: 'Type some numbers first, like 3 -1 4.',
});

const randomIn = (rng: Rng, range: Range) =>
  Array.from({ length: randomCount }, () => rng.int(range.min, range.max)).join(' ');

/** A random list of numbers for the field, as text. */
export const randomValues = (rng: Rng): string => randomIn(rng, valueRange);

/** Random small numbers, some negative, so running totals repeat and subarrays sum to k. */
export const randomSignedValues = (rng: Rng): string => randomIn(rng, prefixSums.randomRange);

/** Random numbers from a few different ones, so they repeat (the k most frequent). */
export const randomRepeatedValues = (rng: Rng): string =>
  Array.from({ length: repeats.count }, () => rng.int(repeats.range.min, repeats.range.max)).join(
    ' ',
  );

/** Checks typed weights to ship (modified binary search): small whole numbers, a few of them. */
export const parseWeights = valuesParser({
  range: ship.weightRange,
  minItems: 1,
  maxItems: ship.maxWeights,
  tooFew: 'Type some weights first, like 2 3 1 2 4.',
});

/**
 * Random weights to ship whose candidate capacities (the heaviest to the total) all fit in an
 * array: while there are too many, the first weight that isn't the heaviest gets lighter.
 */
export function randomWeights(rng: Rng): string {
  const { count, range } = ship.randomWeights;
  const weights = Array.from({ length: count }, () => rng.int(range.min, range.max));
  const heaviest = weights.indexOf(Math.max(...weights));
  const candidates = () => weights.reduce((sum, w) => sum + w, 0) - weights[heaviest]! + 1;
  while (candidates() > maxItems) {
    const lighter = weights.findIndex((w, index) => index !== heaviest && w > range.min);
    weights[lighter]! -= 1;
  }
  return weights.join(' ');
}

const parseChoices = valuesParser({
  range: choices.range,
  minItems: 1,
  maxItems: choices.max,
  tooFew: 'Type some numbers first, like 2 3 5 6.',
});

/** Checks typed numbers to pick from for a target sum: a few whole numbers, each used once. */
export function parseChoiceNumbers(text: string): ParsedValues {
  const parsed = parseChoices(text);
  if (parsed.ok && new Set(parsed.values).size < parsed.values.length) {
    return { ok: false, problem: 'Use each number once, like 2 3 5 6.' };
  }
  return parsed;
}

/** Random small numbers to pick from, all different. */
export function randomChoiceNumbers(rng: Rng): string {
  const picked = new Set<number>();
  while (picked.size < choices.max) picked.add(rng.int(smallNumbers.min, smallNumbers.max));
  return [...picked].join(' ');
}
