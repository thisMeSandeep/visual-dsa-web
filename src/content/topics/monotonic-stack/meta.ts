import type { TopicMeta } from '../../schema';

/** docs/patterns.md PT-5 */
export const meta = {
  id: 'monotonic-stack',
  title: 'Monotonic Stack',
  summary: 'Keep a stack in order, so every item finds its next bigger neighbour in one pass.',
  category: 'patterns',
  priority: 'P2',
  renderer: 'array',
  glyph: 'monotonic-stack',
  chapters: [
    { id: 'spot-it', title: 'Spotting a monotonic stack problem' },
    { id: 'in-order', title: 'Keep the stack in order' },
    { id: 'next-greater', title: 'Next greater element' },
    { id: 'warmer', title: 'Days until warmer' },
    { id: 'rectangle', title: 'Largest rectangle' },
    { id: 'template', title: 'Template and pitfalls' },
  ],
  complexity: [
    { label: 'Time', value: 'O(n)' },
    { label: 'Space', value: 'O(n)' },
    { label: 'Brute force', value: 'O(n²)' },
  ],
} satisfies TopicMeta;
