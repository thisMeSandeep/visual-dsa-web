import type { TopicMeta } from '../../schema';

/** docs/patterns.md PT-4 */
export const meta = {
  id: 'prefix-sums',
  title: 'Prefix Sums',
  summary: 'Add up running totals once, and the sum of any range is a single subtraction.',
  category: 'patterns',
  priority: 'P2',
  renderer: 'array',
  glyph: 'prefix-sums',
  chapters: [
    { id: 'spot-it', title: 'Spotting a prefix sums problem' },
    { id: 'running-totals', title: 'Running totals' },
    { id: 'range-sum', title: 'Any range sum in one step' },
    { id: 'subarray-k', title: 'Subarrays that sum to k' },
    { id: 'template', title: 'Template and pitfalls' },
  ],
  complexity: [
    { label: 'Build', value: 'O(n)' },
    { label: 'Range sum', value: 'O(1)' },
    { label: 'Space', value: 'O(n)' },
  ],
} satisfies TopicMeta;
