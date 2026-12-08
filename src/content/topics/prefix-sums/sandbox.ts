import type { SandboxConfig } from '../../schema';

/**
 * Prefix Sums Play mode (docs/patterns.md PT-4): one tool per traced problem, each on numbers
 * typed into the field (negatives allowed). Presets cover all the same, one number, a range of
 * one, and no answer.
 */
export const sandbox = [
  {
    topicId: 'prefix-sums',
    id: 'build',
    label: 'Running totals',
    structure: 'prefix-sums',
    operations: [{ id: 'build', label: 'Build', input: 'signed-values' }],
    presets: [
      {
        id: 'mixed',
        label: 'Mixed',
        input: { values: ['3', '1', '4', '2', '5'] },
        hint: 'Run **Build**: each cell is the one before it plus one number.',
      },
      {
        id: 'negatives',
        label: 'Negatives',
        input: { values: ['5', '-3', '2', '-4', '6'] },
        hint: 'With negative numbers, the totals go down as well as up.',
      },
      {
        id: 'same',
        label: 'All same',
        input: { values: ['2', '2', '2', '2', '2'] },
        hint: 'Every number is 2, so the totals count up in twos.',
      },
      {
        id: 'one',
        label: 'One number',
        input: { values: ['7'] },
        hint: 'One number still gives two cells: the leading 0, then 7.',
      },
    ],
    stats: [
      { label: 'Size', key: 'size' },
      { label: 'Total', key: 'total' },
    ],
  },
  {
    topicId: 'prefix-sums',
    id: 'range',
    label: 'Range sum',
    structure: 'prefix-sums',
    operations: [{ id: 'rangeSum', label: 'Sum range', input: 'signed-values-range' }],
    presets: [
      {
        id: 'middle',
        label: 'Middle',
        input: { values: ['3', '1', '4', '2', '5'], left: 1, right: 3 },
        hint: 'Run **Sum range** for indices 1 to 3: two reads and a subtraction.',
      },
      {
        id: 'from-start',
        label: 'From 0',
        input: { values: ['3', '1', '4', '2', '5'], left: 0, right: 2 },
        hint: 'A range from index 0 takes away prefix[0], the leading 0.',
      },
      {
        id: 'one',
        label: 'One index',
        input: { values: ['3', '1', '4', '2', '5'], left: 2, right: 2 },
        hint: 'From 2 to 2 is just the number at index 2.',
      },
      {
        id: 'negatives',
        label: 'Negatives',
        input: { values: ['5', '-3', '2', '-4', '6'], left: 1, right: 3 },
        hint: 'Negative numbers work the same way: still one subtraction.',
      },
    ],
    stats: [
      { label: 'Size', key: 'size' },
      { label: 'Sum', key: 'sum' },
    ],
  },
  {
    topicId: 'prefix-sums',
    id: 'count',
    label: 'Sum to k',
    structure: 'prefix-sums',
    operations: [{ id: 'countK', label: 'Count', input: 'signed-values-value' }],
    presets: [
      {
        id: 'mixed',
        label: 'Mixed',
        input: { values: ['1', '2', '-1', '2', '1'], target: 3 },
        hint: 'Run **Count** for k = 3. The −1 is why a sliding window won’t do.',
      },
      {
        id: 'ones',
        label: 'All ones',
        input: { values: ['1', '1', '1', '1'], target: 2 },
        hint: 'Every pair of neighbours sums to 2, so the subarrays overlap.',
      },
      {
        id: 'zero',
        label: 'Sum to 0',
        input: { values: ['1', '-1', '1', '-1'], target: 0 },
        hint: 'Totals repeat, and each repeat is a subarray that sums to 0.',
      },
      {
        id: 'none',
        label: 'None',
        input: { values: ['2', '4', '6', '8'], target: 5 },
        hint: 'Even numbers never add up to 5: every lookup misses.',
      },
    ],
    stats: [
      { label: 'Size', key: 'size' },
      { label: 'Count', key: 'count' },
    ],
  },
] satisfies SandboxConfig[];
