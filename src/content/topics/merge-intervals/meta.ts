import type { TopicMeta } from '../../schema';

/** docs/patterns.md PT-13 */
export const meta = {
  id: 'merge-intervals',
  title: 'Merge Intervals',
  summary: 'Sort by start or by end, and most interval problems take one pass.',
  category: 'patterns',
  priority: 'P2',
  renderer: 'timeline',
  glyph: 'merge-intervals',
  chapters: [
    { id: 'spot-it', title: 'Spotting intervals' },
    { id: 'sort-first', title: 'Sort by start' },
    { id: 'merging', title: 'Merge overlapping' },
    { id: 'inserting', title: 'Insert an interval' },
    { id: 'rooms', title: 'Fewest meeting rooms' },
    { id: 'most', title: 'Most non-overlapping' },
    { id: 'template', title: 'Template and pitfalls' },
  ],
  complexity: [
    { label: 'Time', value: 'O(n log n)' },
    { label: 'Already sorted', value: 'O(n)' },
    { label: 'Space', value: 'O(n)' },
  ],
} satisfies TopicMeta;
