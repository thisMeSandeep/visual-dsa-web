import { config } from '@/config';

import type { SandboxConfig } from '../../schema';

/**
 * Top K Elements Play mode (docs/patterns.md PT-9): one tool per problem. Largest finds the k
 * largest or the k-th largest of the typed numbers; Frequent counts them and keeps the k most
 * frequent; dragging k runs the last one again. Merge works on sorted lists from its presets.
 */
const { kRange } = config.patterns.topK;
const kSlider = (fields: 'values' | 'repeated-values') =>
  ({
    id: 'k',
    label: 'k',
    input: 'slider',
    fields,
    range: { param: 'k', min: kRange.min, max: kRange.max, scale: 'linear' },
  }) as const;

export const sandbox = [
  {
    topicId: 'top-k-elements',
    id: 'largest',
    label: 'Largest',
    structure: 'top-k',
    operations: [
      { id: 'kLargest', label: 'k largest', input: 'values' },
      { id: 'kthLargest', label: 'k-th largest', input: 'values' },
      kSlider('values'),
    ],
    presets: [
      {
        id: 'some',
        label: 'A few',
        input: { values: ['5', '2', '8', '1', '9', '3', '7', '4'], k: 3 },
        hint: 'Run **k largest**, then drag **k** to keep more or fewer.',
      },
      {
        id: 'rising',
        label: 'Rising',
        input: { values: ['1', '2', '3', '4', '5', '6', '7'], k: 3 },
        hint: 'Every number beats the root, so each one replaces it: the most heap work there is.',
      },
      {
        id: 'equal',
        label: 'All equal',
        input: { values: ['5', '5', '5', '5', '5'], k: 2 },
        hint: 'Once the heap is full, nothing beats the root: every later 5 is skipped.',
      },
      {
        id: 'few',
        label: 'Fewer than k',
        input: { values: ['8', '3'], k: 3 },
        hint: 'Only 2 numbers and k = 3. Run **k-th largest**: there is no answer.',
      },
    ],
    stats: [
      { label: 'k', key: 'k' },
      { label: 'In heap', key: 'size' },
    ],
  },
  {
    topicId: 'top-k-elements',
    id: 'frequent',
    label: 'Frequent',
    structure: 'top-k',
    operations: [
      { id: 'kFrequent', label: 'k most frequent', input: 'repeated-values' },
      kSlider('repeated-values'),
    ],
    presets: [
      {
        id: 'some',
        label: 'A few',
        input: { values: ['4', '1', '4', '2', '1', '4', '3', '1', '4'], k: 2 },
        hint: 'Run **k most frequent**: it counts first, then keeps the top k counts.',
      },
      {
        id: 'distinct',
        label: 'All different',
        input: { values: ['7', '3', '9', '1', '5'], k: 2 },
        hint: 'Every count is 1, so any 2 are an answer. The first ones in stay.',
      },
      {
        id: 'same',
        label: 'All the same',
        input: { values: ['6', '6', '6', '6'], k: 2 },
        hint: 'One number only, fewer than k: it is the whole answer.',
      },
    ],
    stats: [
      { label: 'k', key: 'k' },
      { label: 'In heap', key: 'size' },
    ],
  },
  {
    topicId: 'top-k-elements',
    id: 'merge',
    label: 'Merge',
    structure: 'merge-k-lists',
    operations: [{ id: 'merge', label: 'Merge' }],
    presets: [
      {
        id: 'three',
        label: 'Three lists',
        input: {
          lists: [
            ['1', '5', '9'],
            ['2', '3', '8'],
            ['4', '6'],
          ],
        },
        hint: 'Run **Merge**: the heap holds one item per list, and the smallest goes out first.',
      },
      {
        id: 'uneven',
        label: 'Uneven',
        input: {
          lists: [['2', '4', '6', '8', '10', '12'], ['5'], ['1', '20']],
        },
        hint: 'One long list and two short ones. Watch the heap shrink as lists run out.',
      },
      {
        id: 'empty',
        label: 'An empty list',
        input: { lists: [['3', '7'], [], ['1', '4', '9']] },
        hint: 'L2 is empty, so it never puts anything in the heap.',
      },
      {
        id: 'equal',
        label: 'All equal',
        input: {
          lists: [['5', '5'], ['5', '5'], ['5']],
        },
        hint: 'Every item is the same. Ties are fine: any order of equal items is sorted.',
      },
    ],
    stats: [
      { label: 'Lists', key: 'lists' },
      { label: 'Merged', key: 'merged' },
    ],
  },
] satisfies SandboxConfig[];
