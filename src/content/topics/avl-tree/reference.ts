import type { Reference } from '../../schema';

/** AVL Tree cheat sheet (F-801 – F-803). */
export const reference = {
  topicId: 'avl-tree',
  tabs: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'text',
          text: 'An **AVL tree** is a binary search tree where every node’s **balance factor** (left height − right height) is −1, 0 or +1.',
        },
        { kind: 'heading', text: 'Key ideas' },
        {
          kind: 'bullets',
          items: [
            'Insert and delete as in a BST, then walk back up checking balance factors.',
            'At ±2, one or two **rotations** fix the node. They never change the in-order sequence.',
            'The height stays below about 1.44 log₂ n, so every operation is O(log n).',
          ],
        },
        { kind: 'heading', text: 'Use it for' },
        {
          kind: 'bullets',
          items: [
            'Sorted sets and maps where lookups outnumber changes.',
            'Any BST whose input might arrive sorted.',
          ],
        },
      ],
    },
    {
      id: 'rotations',
      title: 'Rotations',
      blocks: [
        {
          kind: 'table',
          columns: ['Case', 'Node leans', 'Child leans', 'Fix'],
          rows: [
            ['LL', 'Left (+2)', 'Left or even', 'Rotate right at the node'],
            ['RR', 'Right (−2)', 'Right or even', 'Rotate left at the node'],
            ['LR', 'Left (+2)', 'Right', 'Rotate the child left, then the node right'],
            ['RL', 'Right (−2)', 'Left', 'Rotate the child right, then the node left'],
          ],
        },
        {
          kind: 'text',
          text: '**Rotate right** at z: its left child y takes its place, z becomes y’s right child, and y’s old right subtree becomes z’s left.',
        },
      ],
    },
    {
      id: 'complexity',
      title: 'Complexity',
      blocks: [
        {
          kind: 'table',
          columns: ['Operation', 'Time', 'Rotations'],
          rows: [
            ['Search', 'O(log n)', 'None'],
            ['Insert', 'O(log n)', 'At most one fix (1 or 2 rotations)'],
            ['Delete', 'O(log n)', 'Up to one fix per level'],
          ],
        },
        { kind: 'text', text: 'Space: **O(n)**, plus a height (or balance) stored in each node.' },
      ],
    },
    {
      id: 'pitfalls',
      title: 'Pitfalls',
      blocks: [
        {
          kind: 'bullets',
          items: [
            'Update heights **bottom up**: a rotated node first, then its new parent.',
            'Pick the case from the **child’s** lean too: LR and RL need two rotations.',
            'After a rotation, link the new subtree root back to the old parent (or the root).',
            'Don’t stop after one fix on delete: keep checking up to the root.',
          ],
        },
      ],
    },
  ],
} satisfies Reference;
