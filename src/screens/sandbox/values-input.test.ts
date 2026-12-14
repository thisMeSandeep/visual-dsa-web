import { describe, it, expect } from 'vitest';
import { config } from '@/config';
import { createRng } from '@/engine/core/rng';

import {
  parseSignedValues,
  parseValues,
  parseChoiceNumbers,
  parseWeights,
  randomChoiceNumbers,
  randomRepeatedValues,
  randomSignedValues,
  randomValues,
  randomWeights,
} from './values-input';

describe('parseValues', () => {
  it('accepts numbers separated by spaces or commas', () => {
    expect(parseValues(' 5 3, 8,1 ')).toEqual({ ok: true, values: ['5', '3', '8', '1'] });
    expect(parseValues('07 10')).toEqual({ ok: true, values: ['7', '10'] });
  });

  it('explains an empty, short, long or out-of-range list', () => {
    expect(parseValues('  ')).toEqual({
      ok: false,
      problem: 'Type some numbers first, like 5 3 8 1, or use Random.',
    });
    expect(parseValues('4')).toMatchObject({
      ok: false,
      problem: expect.stringMatching(/at least 2/),
    });
    const long = Array.from({ length: config.engine.maxItems + 1 }, () => '1').join(' ');
    expect(parseValues(long)).toMatchObject({
      ok: false,
      problem: expect.stringMatching(/too many/),
    });
    expect(parseValues('5 x 1')).toMatchObject({
      ok: false,
      problem: expect.stringMatching(/numbers only/),
    });
    expect(parseValues('5 120')).toEqual({
      ok: false,
      problem: '120 is outside the range 0 to 99.',
    });
    expect(parseValues('5 2.5')).toMatchObject({
      ok: false,
      problem: expect.stringMatching(/whole number/),
    });
  });
});

describe('randomValues', () => {
  it('makes a list that parses', () => {
    const text = randomValues(createRng(3));
    expect(parseValues(text)).toMatchObject({ ok: true });
    expect(text.split(' ')).toHaveLength(config.structures.sorting.randomCount);
  });
});

describe('parseSignedValues', () => {
  const { valueRange, maxItems, randomRange } = config.patterns.prefixSums;

  it('accepts negative numbers and a single number', () => {
    expect(parseSignedValues('3 -1, 4')).toEqual({ ok: true, values: ['3', '-1', '4'] });
    expect(parseSignedValues('7')).toEqual({ ok: true, values: ['7'] });
  });

  it('keeps to the topic’s range and count, so every total fits a cell', () => {
    expect(parseSignedValues(String(valueRange.min - 1))).toMatchObject({ ok: false });
    expect(parseSignedValues(String(valueRange.max + 1))).toMatchObject({ ok: false });
    expect(
      parseSignedValues(
        Array(maxItems + 1)
          .fill('1')
          .join(' '),
      ),
    ).toEqual({
      ok: false,
      problem: `That’s too many to draw: at most ${maxItems} numbers.`,
    });
    const widest = Math.max(maxItems * valueRange.max, -maxItems * valueRange.min);
    expect(String(widest).length).toBeLessThanOrEqual(3);
    expect(String(maxItems * valueRange.min).length).toBeLessThanOrEqual(3);
  });

  it('makes random numbers it accepts', () => {
    const text = randomSignedValues(createRng(7));
    const parsed = parseSignedValues(text);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      for (const value of parsed.values) {
        expect(Number(value)).toBeGreaterThanOrEqual(randomRange.min);
        expect(Number(value)).toBeLessThanOrEqual(randomRange.max);
      }
    }
  });
});

describe('weights to ship', () => {
  const { maxWeights, weightRange } = config.patterns.modifiedBinarySearch;

  it('reads a few small whole numbers', () => {
    expect(parseWeights('2 3 1')).toEqual({ ok: true, values: ['2', '3', '1'] });
    expect(parseWeights(String(weightRange.max + 1))).toMatchObject({ ok: false });
    expect(
      parseWeights(
        Array(maxWeights + 1)
          .fill('1')
          .join(' '),
      ),
    ).toMatchObject({ ok: false });
  });

  it('draws random weights whose candidate capacities all fit in an array', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const weights = randomWeights(createRng(seed)).split(' ').map(Number);
      const total = weights.reduce((sum, w) => sum + w, 0);
      expect(total - Math.max(...weights) + 1).toBeLessThanOrEqual(config.engine.maxItems);
      expect(Math.min(...weights)).toBeGreaterThanOrEqual(weightRange.min);
    }
  });
});

describe('randomRepeatedValues', () => {
  it('makes numbers the numbers field accepts, with some repeated', () => {
    const text = randomRepeatedValues(createRng(5));
    const parsed = parseValues(text);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(new Set(parsed.values).size).toBeLessThan(parsed.values.length);
    }
  });
});

describe('parseChoiceNumbers', () => {
  const { numbers } = config.patterns.backtracking;

  it('reads a few different numbers', () => {
    expect(parseChoiceNumbers('6 2, 5 3')).toEqual({ ok: true, values: ['6', '2', '5', '3'] });
  });

  it('refuses a repeat, none, too many, or one out of range', () => {
    expect(parseChoiceNumbers('2 3 2')).toEqual({
      ok: false,
      problem: 'Use each number once, like 2 3 5 6.',
    });
    expect(parseChoiceNumbers('')).toMatchObject({ ok: false });
    expect(parseChoiceNumbers('1 2 3 4 5')).toMatchObject({ ok: false });
    expect(parseChoiceNumbers('0')).toMatchObject({ ok: false });
    expect(parseChoiceNumbers(String(numbers.range.max + 1))).toMatchObject({ ok: false });
  });

  it('accepts its own random numbers', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const parsed = parseChoiceNumbers(randomChoiceNumbers(createRng(seed)));
      expect(parsed.ok && parsed.values.length).toBe(numbers.max);
    }
  });
});
