import type { SandboxConfig } from '../../schema';

/**
 * Binary Tree Play mode (ALGORITHM-CATALOG T1 "Sandbox"). The catalog's "build a tree by
 * tapping" needs taps hit-tested on the canvas (Step 13.1), so for now Add fills the first free
 * spot, level by level, and presets give other shapes.
 */
export const sandbox = [
  {
    topicId: 'binary-tree',
    id: 'traversals',
    label: 'Traversals',
    structure: 'binary-tree',
    operations: [
      { id: 'add', label: 'Add', input: 'value' },
      { id: 'preorder', label: 'Pre-order' },
      { id: 'inorder', label: 'In-order' },
      { id: 'postorder', label: 'Post-order' },
      { id: 'levelOrder', label: 'Level order' },
    ],
    presets: [
      {
        id: 'full',
        label: 'Full',
        input: { values: ['8', '3', '10', '1', '6', '9', '14'] },
        hint: 'Run each traversal and compare the visit orders. **Add** fills the next free spot.',
      },
      {
        id: 'lopsided',
        label: 'Lopsided',
        input: { values: ['5', '3', '7', '2', null, null, null, '1'] },
        hint: 'A tree that leans left. Compare **Pre-order** with **Post-order** here.',
      },
      {
        id: 'single',
        label: 'One node',
        input: { values: ['42'] },
        hint: 'One node: every traversal visits just it. **Add** some children.',
      },
      {
        id: 'empty',
        label: 'Empty',
        input: {},
        hint: 'An empty tree: the root is null. **Add** a value to make the root.',
      },
    ],
    stats: [
      { label: 'Size', key: 'size' },
      { label: 'Height', key: 'height' },
      { label: 'Root', key: 'root' },
    ],
  },
] satisfies SandboxConfig[];
