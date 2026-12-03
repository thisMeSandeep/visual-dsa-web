import type { TopicMeta } from '../../schema';

/** ALGORITHM-CATALOG T4 */
export const meta = {
  id: 'avl-tree',
  title: 'AVL Tree',
  summary: 'A binary search tree that rotates to stay balanced, so it never becomes a line.',
  category: 'trees',
  priority: 'P1',
  renderer: 'tree',
  glyph: 'avl-tree',
  chapters: [
    { id: 'balance-factor', title: 'Balance factor' },
    { id: 'why-rebalance', title: 'Why we rebalance' },
    { id: 'll-rr', title: 'LL and RR rotations' },
    { id: 'lr-rl', title: 'LR and RL rotations' },
    { id: 'insert', title: 'Insert with rebalancing' },
    { id: 'delete', title: 'Delete with rebalancing' },
  ],
  complexity: [
    { label: 'Search', value: 'O(log n)' },
    { label: 'Insert', value: 'O(log n)' },
    { label: 'Delete', value: 'O(log n)' },
  ],
} satisfies TopicMeta;
