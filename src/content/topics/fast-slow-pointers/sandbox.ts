import type { SandboxConfig } from '../../schema';

/**
 * Fast & Slow Pointers Play mode (docs/patterns.md PT-6): a list from the numbers field, and an
 * index its last node loops back to (empty for no cycle). Presets cover odd and even lengths, a
 * loop part-way, the whole list looping, and a node looping to itself.
 */
export const sandbox = [
  {
    topicId: 'fast-slow-pointers',
    id: 'list',
    label: 'List',
    structure: 'fast-slow-pointers',
    operations: [
      { id: 'middle', label: 'Middle', input: 'values-loop' },
      { id: 'hasCycle', label: 'Has cycle', input: 'values-loop' },
      { id: 'cycleStart', label: 'Cycle start', input: 'values-loop' },
    ],
    presets: [
      {
        id: 'odd',
        label: 'Odd',
        input: { values: ['1', '2', '3', '4', '5'] },
        hint: 'No loop. Run **Middle**: fast lands on the last node as slow reaches 3.',
      },
      {
        id: 'even',
        label: 'Even',
        input: { values: ['1', '2', '3', '4', '5', '6'] },
        hint: 'Six nodes: fast runs off the end, and slow stops on the second middle.',
      },
      {
        id: 'loop',
        label: 'Loop',
        input: { values: ['1', '2', '3', '4', '5', '6', '7'], loop: 2 },
        hint: 'The end loops back to 3. Run **Has cycle**, then **Cycle start**.',
      },
      {
        id: 'whole',
        label: 'Whole loop',
        input: { values: ['1', '2', '3', '4', '5'], loop: 0 },
        hint: 'The end loops back to the head, so the cycle starts there.',
      },
      {
        id: 'self',
        label: 'Self loop',
        input: { values: ['1', '2', '3', '4'], loop: 3 },
        hint: 'The last node points to itself: the smallest loop there is.',
      },
    ],
    stats: [{ label: 'Size', key: 'size' }],
  },
] satisfies SandboxConfig[];
