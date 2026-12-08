import type { TopicMeta } from '../../schema';

/** docs/patterns.md PT-9 */
export const meta = {
  id: 'top-k-elements',
  title: 'Top K Elements',
  summary: 'Keep the best k in a small heap, so finding them costs O(n log k), not a full sort.',
  category: 'patterns',
  priority: 'P2',
  renderer: 'tree',
  glyph: 'top-k-elements',
  chapters: [
    { id: 'spot-it', title: 'Spotting top k' },
    { id: 'heap-of-k', title: 'A heap of size k' },
    { id: 'largest', title: 'k largest' },
    { id: 'frequent', title: 'k most frequent' },
    { id: 'merge', title: 'Merge k sorted lists' },
    { id: 'template', title: 'Template and pitfalls' },
  ],
  complexity: [
    { label: 'Top k', value: 'O(n log k)' },
    { label: 'Merge', value: 'O(n log k)' },
    { label: 'Space', value: 'O(k)' },
  ],
} satisfies TopicMeta;
