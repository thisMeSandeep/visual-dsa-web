import type { TopicMeta } from '../../schema';

/** ALGORITHM-CATALOG T2 */
export const meta = {
  id: 'binary-search-tree',
  title: 'Binary Search Tree',
  summary: 'A binary tree kept in order: smaller values to the left, larger to the right.',
  category: 'trees',
  priority: 'P1',
  renderer: 'tree',
  glyph: 'binary-search-tree',
  chapters: [
    { id: 'property', title: 'The BST property' },
    { id: 'search', title: 'Search' },
    { id: 'insert', title: 'Insert' },
    { id: 'min-max', title: 'Min and max' },
    { id: 'delete', title: 'Delete a leaf or one child' },
    { id: 'delete-two', title: 'Delete with two children' },
    { id: 'degenerate', title: 'Unbalanced trees' },
  ],
  complexity: [
    { label: 'Search', value: 'O(log n)' },
    { label: 'Insert', value: 'O(log n)' },
    { label: 'Worst case', value: 'O(n)' },
  ],
} satisfies TopicMeta;
