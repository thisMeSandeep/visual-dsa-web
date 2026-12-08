import type { TopicMeta } from '../../schema';

/** docs/patterns.md PT-6 */
export const meta = {
  id: 'fast-slow-pointers',
  title: 'Fast & Slow Pointers',
  summary: 'Walk a list at two speeds to find its middle, or catch it looping, in O(1) space.',
  category: 'patterns',
  priority: 'P2',
  renderer: 'linked-list',
  glyph: 'fast-slow-pointers',
  chapters: [
    { id: 'spot-it', title: 'Spotting a fast and slow problem' },
    { id: 'two-speeds', title: 'Two speeds' },
    { id: 'middle', title: 'Middle of a list' },
    { id: 'cycle', title: 'Detect a cycle' },
    { id: 'cycle-start', title: 'Where the cycle starts' },
    { id: 'template', title: 'Template and pitfalls' },
  ],
  complexity: [
    { label: 'Time', value: 'O(n)' },
    { label: 'Space', value: 'O(1)' },
    { label: 'With a set', value: 'O(n) space' },
  ],
} satisfies TopicMeta;
