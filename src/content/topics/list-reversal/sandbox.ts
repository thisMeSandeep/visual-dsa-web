import { config } from '@/config';

import type { SandboxConfig } from '../../schema';

/**
 * In-place List Reversal Play mode (docs/patterns.md PT-7): a list from the numbers field.
 * Reverse the part between two indices, check for a palindrome, or drag k to reverse it in
 * groups of k (limits in config/patterns.ts).
 */
const { groupSize } = config.patterns.listReversal;

export const sandbox = [
  {
    topicId: 'list-reversal',
    id: 'list',
    label: 'List',
    structure: 'list-reversal',
    operations: [
      { id: 'reverseBetween', label: 'Reverse part', input: 'values-range' },
      { id: 'palindrome', label: 'Palindrome?', input: 'values' },
      {
        id: 'reverseGroups',
        label: 'k',
        input: 'slider',
        fields: 'values',
        range: { param: 'k', min: groupSize.min, max: groupSize.max, scale: 'linear' },
      },
    ],
    presets: [
      {
        id: 'part',
        label: 'Part',
        input: { values: ['1', '2', '3', '4', '5', '6'], left: 1, right: 4 },
        hint: 'Run **Reverse part** to turn indices 1 to 4 round, or drag **k** to reverse in groups.',
      },
      {
        id: 'from-head',
        label: 'From the head',
        input: { values: ['1', '2', '3', '4', '5'], left: 0, right: 2 },
        hint: 'The part starts at the head, so **head** moves when it is joined back on.',
      },
      {
        id: 'groups',
        label: 'Groups',
        input: { values: ['1', '2', '3', '4', '5', '6', '7', '8'], left: 0, right: 7 },
        hint: 'Drag **k**: with 8 nodes, k = 3 leaves two at the end as they are.',
      },
      {
        id: 'palindrome',
        label: 'Palindrome',
        input: { values: ['3', '7', '9', '7', '3'], left: 1, right: 3 },
        hint: 'Run **Palindrome?**: the second half is reversed, then both halves walked together.',
      },
      {
        id: 'almost',
        label: 'Almost',
        input: { values: ['4', '8', '8', '5'], left: 1, right: 2 },
        hint: 'Close to a palindrome, but not quite. Run **Palindrome?** to find where it fails.',
      },
    ],
    stats: [{ label: 'Size', key: 'size' }],
  },
] satisfies SandboxConfig[];
