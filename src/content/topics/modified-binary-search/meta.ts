import type { TopicMeta } from '../../schema';

/** docs/patterns.md PT-8 */
export const meta = {
  id: 'modified-binary-search',
  title: 'Modified Binary Search',
  summary:
    'Halve the range on arrays that aren’t simply sorted, or on the answers themselves, in O(log n).',
  category: 'patterns',
  priority: 'P2',
  renderer: 'array',
  glyph: 'modified-binary-search',
  chapters: [
    { id: 'spot-it', title: 'Spotting a modified binary search' },
    { id: 'which-half', title: 'Which half is sorted?' },
    { id: 'rotated', title: 'Search a rotated array' },
    { id: 'peak', title: 'Find a peak' },
    { id: 'answer', title: 'Search on the answer' },
    { id: 'template', title: 'Template and pitfalls' },
  ],
  complexity: [
    { label: 'Rotated, peak', value: 'O(log n)' },
    { label: 'On the answer', value: 'O(n log range)' },
    { label: 'Space', value: 'O(1)' },
  ],
} satisfies TopicMeta;
