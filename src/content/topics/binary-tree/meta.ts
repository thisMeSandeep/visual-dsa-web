import type { TopicMeta } from '../../schema';

/** ALGORITHM-CATALOG T1 */
export const meta = {
  id: 'binary-tree',
  title: 'Binary Tree & Traversals',
  summary: 'Nodes with up to two children, and the orders you can visit them in.',
  category: 'trees',
  priority: 'P1',
  renderer: 'tree',
  glyph: 'binary-tree',
  chapters: [
    { id: 'parts', title: 'Root, leaves and height' },
    { id: 'preorder', title: 'Pre-order' },
    { id: 'inorder', title: 'In-order' },
    { id: 'postorder', title: 'Post-order' },
    { id: 'level-order', title: 'Level order' },
    { id: 'iterative', title: 'Recursive vs iterative' },
  ],
  complexity: [
    { label: 'Traverse', value: 'O(n)' },
    { label: 'Depth-first space', value: 'O(h)' },
    { label: 'Level-order space', value: 'O(w)' },
  ],
} satisfies TopicMeta;
