import type { SandboxConfig } from '../../schema';

/**
 * Modified Binary Search Play mode (docs/patterns.md PT-8): one tool per problem. Rotated sorts
 * the typed numbers (each once), rotates them and searches; Peak takes numbers as typed; Capacity
 * takes weights and days, and its candidate capacities must fit in an array.
 */
export const sandbox = [
  {
    topicId: 'modified-binary-search',
    id: 'rotated',
    label: 'Rotated',
    structure: 'rotated-search',
    operations: [{ id: 'search', label: 'Search', input: 'values-rotation-value' }],
    presets: [
      {
        id: 'three',
        label: 'Rotated by 3',
        input: { values: ['0', '1', '2', '4', '5', '6', '7'], rotation: 3, target: 0 },
        hint: 'Sorted, then rotated 3 places. **Search** for 0, then for something that isn’t there.',
      },
      {
        id: 'one',
        label: 'Rotated by 1',
        input: { values: ['3', '8', '12', '17', '23', '31', '42', '56'], rotation: 1, target: 3 },
        hint: 'Only the smallest number has moved, to the end. **Search** for it.',
      },
      {
        id: 'none',
        label: 'Not rotated',
        input: { values: ['2', '5', '8', '12', '16', '23', '38'], rotation: 0, target: 23 },
        hint: 'Rotated by 0: the left half is always sorted, so this is plain binary search.',
      },
    ],
    stats: [
      { label: 'Size', key: 'size' },
      { label: 'In range', key: 'range' },
    ],
  },
  {
    topicId: 'modified-binary-search',
    id: 'peak',
    label: 'Peak',
    structure: 'find-peak',
    operations: [{ id: 'findPeak', label: 'Find a peak', input: 'values' }],
    presets: [
      {
        id: 'hills',
        label: 'Two hills',
        input: { values: ['1', '3', '5', '4', '2', '6', '1'] },
        hint: 'Two peaks, 5 and 6. **Find a peak**: binary search finds one of them.',
      },
      {
        id: 'rising',
        label: 'Rising',
        input: { values: ['2', '4', '7', '9', '12', '15'] },
        hint: 'Always uphill: the peak is the last item.',
      },
      {
        id: 'falling',
        label: 'Falling',
        input: { values: ['15', '12', '9', '7', '4', '2'] },
        hint: 'Always downhill: the peak is the first item.',
      },
    ],
    stats: [
      { label: 'Size', key: 'size' },
      { label: 'In range', key: 'range' },
    ],
  },
  {
    topicId: 'modified-binary-search',
    id: 'capacity',
    label: 'Capacity',
    structure: 'ship-capacity',
    operations: [{ id: 'shipCapacity', label: 'Smallest capacity', input: 'weights-days' }],
    presets: [
      {
        id: 'three-days',
        label: '3 days',
        input: { weights: ['2', '3', '1', '2', '4'], days: 3 },
        hint: 'Capacities 4 to 12. Run **Smallest capacity**, and watch the days row under them.',
      },
      {
        id: 'one-day',
        label: '1 day',
        input: { weights: ['5', '1', '1'], days: 1 },
        hint: 'Everything in one day: only the total works, and it’s never checked.',
      },
      {
        id: 'many-days',
        label: 'A day each',
        input: { weights: ['3', '1', '4', '1', '2'], days: 5 },
        hint: 'A day for each weight: the heaviest weight is enough.',
      },
    ],
    stats: [
      { label: 'Days', key: 'days' },
      { label: 'In range', key: 'range' },
    ],
  },
] satisfies SandboxConfig[];
