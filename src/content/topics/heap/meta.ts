import type { TopicMeta } from '../../schema';

/** ALGORITHM-CATALOG T3 */
export const meta = {
  id: 'heap',
  title: 'Heap & Priority Queue',
  summary: 'A complete tree in an array that always keeps the smallest (or largest) on top.',
  category: 'trees',
  priority: 'P1',
  renderer: 'tree',
  glyph: 'heap',
  chapters: [
    { id: 'complete-tree', title: 'A complete binary tree' },
    { id: 'array', title: 'Stored in an array' },
    { id: 'insert', title: 'Insert and sift up' },
    { id: 'extract', title: 'Extract and sift down' },
    { id: 'build', title: 'Build a heap in O(n)' },
    { id: 'priority-queue', title: 'Priority queues' },
    { id: 'min-max', title: 'Min-heap vs max-heap' },
  ],
  complexity: [
    { label: 'Peek', value: 'O(1)' },
    { label: 'Insert', value: 'O(log n)' },
    { label: 'Extract', value: 'O(log n)' },
  ],
} satisfies TopicMeta;
