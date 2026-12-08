import type { TopicMeta } from '../../schema';

/** docs/patterns.md PT-3 */
export const meta = {
  id: 'hash-map-lookups',
  title: 'Hash Map Lookups',
  summary: 'Remember what you’ve seen in a map, so “have I seen this?” takes one step, not a scan.',
  category: 'patterns',
  priority: 'P2',
  renderer: 'array',
  glyph: 'hash-map-lookups',
  chapters: [
    { id: 'spot-it', title: 'Spotting a hash map problem' },
    { id: 'remember', title: 'Remember what you’ve seen' },
    { id: 'pair-sum', title: 'Pair with a target sum' },
    { id: 'counting', title: 'Counting with a map' },
    { id: 'template', title: 'Template and pitfalls' },
  ],
  complexity: [
    { label: 'Time', value: 'O(n)' },
    { label: 'Space', value: 'O(n)' },
    { label: 'Brute force', value: 'O(n²)' },
  ],
} satisfies TopicMeta;
