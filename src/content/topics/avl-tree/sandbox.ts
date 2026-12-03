import type { SandboxConfig } from '../../schema';

/** AVL Tree Play mode (ALGORITHM-CATALOG T4): a BST that rebalances after every change. */
export const sandbox = [
  {
    topicId: 'avl-tree',
    id: 'avl',
    label: 'AVL tree',
    structure: 'avl',
    operations: [
      { id: 'insert', label: 'Insert', input: 'value' },
      { id: 'delete', label: 'Delete', input: 'value' },
      { id: 'search', label: 'Search', input: 'value' },
    ],
    presets: [
      {
        id: 'balanced',
        label: 'Balanced',
        input: { values: ['20', '10', '30', '5', '15', '25', '40'] },
        hint: '**Insert** 1, then 3: watch the balance factors and which rotation each needs.',
      },
      {
        id: 'sorted',
        label: 'Sorted',
        input: { values: ['1', '2', '3', '4', '5', '6', '7'] },
        hint: 'Built from 1–7 in order, yet balanced. **Insert** 8, 9 and 10 to see more rotations.',
      },
      {
        id: 'single',
        label: 'One node',
        input: { values: ['50'] },
        hint: '**Insert** values in increasing order: a plain BST would make a line.',
      },
      {
        id: 'empty',
        label: 'Empty',
        input: {},
        hint: 'An empty AVL tree. **Insert** a value to make the root.',
      },
    ],
    stats: [
      { label: 'Size', key: 'size' },
      { label: 'Height', key: 'height' },
      { label: 'Root', key: 'root' },
    ],
  },
] satisfies SandboxConfig[];
