import type { TopicMeta } from '../../schema';

/** docs/patterns.md PT-7 */
export const meta = {
  id: 'list-reversal',
  title: 'In-place List Reversal',
  summary: 'Reverse part of a linked list by re-aiming its pointers, in one pass and O(1) space.',
  category: 'patterns',
  priority: 'P2',
  renderer: 'linked-list',
  glyph: 'list-reversal',
  chapters: [
    { id: 'spot-it', title: 'Spotting an in-place reversal' },
    { id: 'three-pointers', title: 'Three pointers' },
    { id: 'sublist', title: 'Reverse a sublist' },
    { id: 'groups', title: 'Reverse in groups of k' },
    { id: 'palindrome', title: 'Palindrome list' },
    { id: 'template', title: 'Template and pitfalls' },
  ],
  complexity: [
    { label: 'Time', value: 'O(n)' },
    { label: 'Space', value: 'O(1)' },
    { label: 'Copy to an array', value: 'O(n) space' },
  ],
} satisfies TopicMeta;
