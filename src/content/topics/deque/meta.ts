import type { TopicMeta } from '../../schema';

/** ALGORITHM-CATALOG L7 */
export const meta = {
  id: 'deque',
  title: 'Deque',
  summary: 'A double-ended queue: add and remove at the front or the back.',
  category: 'linear',
  priority: 'P1',
  renderer: 'queue',
  glyph: 'deque',
  chapters: [
    { id: 'both-ends', title: 'Both ends open' },
    { id: 'push-pop', title: 'Push and pop at either end' },
    { id: 'circular-buffer', title: 'Circular-buffer implementation' },
    { id: 'window-max', title: 'Use case: sliding-window maximum' },
  ],
  complexity: [
    { label: 'Push either end', value: 'O(1)' },
    { label: 'Pop either end', value: 'O(1)' },
    { label: 'Peek', value: 'O(1)' },
  ],
} satisfies TopicMeta;
