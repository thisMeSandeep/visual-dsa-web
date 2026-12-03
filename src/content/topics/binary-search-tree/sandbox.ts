import type { SandboxConfig } from '../../schema';

/** Binary Search Tree Play mode (ALGORITHM-CATALOG T2 "Sandbox"). */
export const sandbox = [
  {
    topicId: 'binary-search-tree',
    id: 'bst',
    label: 'BST',
    structure: 'bst',
    operations: [
      { id: 'insert', label: 'Insert', input: 'value' },
      { id: 'search', label: 'Search', input: 'value' },
      { id: 'delete', label: 'Delete', input: 'value' },
      { id: 'min', label: 'Min' },
      { id: 'max', label: 'Max' },
      { id: 'inorder', label: 'In-order' },
    ],
    presets: [
      {
        id: 'balanced',
        label: 'Balanced',
        input: { values: ['8', '3', '10', '1', '6', '14', '4', '7', '13'] },
        hint: 'Try **Delete** on 1 (a leaf), 10 (one child) and 3 (two children).',
      },
      {
        id: 'sorted',
        label: 'Sorted',
        input: { values: ['1', '2', '3', '4', '5', '6'] },
        hint: 'Inserted in sorted order, the tree is a line. **Search** for 6 and count the steps.',
      },
      {
        id: 'single',
        label: 'One node',
        input: { values: ['50'] },
        hint: '**Insert** a few values and watch where each one lands.',
      },
      {
        id: 'empty',
        label: 'Empty',
        input: {},
        hint: 'An empty tree: the root is null. **Insert** a value to make the root.',
      },
    ],
    stats: [
      { label: 'Size', key: 'size' },
      { label: 'Height', key: 'height' },
      { label: 'Root', key: 'root' },
    ],
  },
] satisfies SandboxConfig[];
