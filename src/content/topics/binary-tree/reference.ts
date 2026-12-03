import type { Reference } from '../../schema';

/** Binary Tree & Traversals cheat sheet (F-801 – F-803). */
export const reference = {
  topicId: 'binary-tree',
  tabs: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'text',
          text: 'A **binary tree** is a root node whose children, left and right, are binary trees themselves (or null).',
        },
        { kind: 'heading', text: 'Words to know' },
        {
          kind: 'bullets',
          items: [
            '**Root**: the top node. **Leaf**: a node with no children.',
            '**Parent** and **child**: the two ends of an edge.',
            '**Subtree**: a node and everything below it.',
            '**Depth** of a node: edges up to the root. **Height** of a tree: edges on its longest path down.',
          ],
        },
        { kind: 'heading', text: 'Use it for' },
        {
          kind: 'bullets',
          items: [
            'Anything nested: folders, page layouts, expressions such as (2 + 3) × 4.',
            'Binary search trees and heaps, which add rules about where values go.',
          ],
        },
      ],
    },
    {
      id: 'traversals',
      title: 'Traversals',
      blocks: [
        {
          kind: 'table',
          columns: ['Order', 'Visits', 'Good for'],
          rows: [
            ['Pre-order', 'Node, left, right', 'Copying, printing outlines'],
            ['In-order', 'Left, node, right', 'Sorted output from a BST'],
            ['Post-order', 'Left, right, node', 'Deleting, totals from children'],
            ['Level order', 'Level by level', 'Nearest first, printing by row'],
          ],
        },
        {
          kind: 'text',
          text: 'The first three go **deep** first and use a stack (the call stack, or your own). Level order goes **wide** and uses a queue.',
        },
      ],
    },
    {
      id: 'complexity',
      title: 'Complexity',
      blocks: [
        {
          kind: 'table',
          columns: ['Traversal', 'Time', 'Extra space'],
          rows: [
            ['Pre-, in- or post-order', 'O(n)', 'O(h)'],
            ['Level order', 'O(n)', 'O(w)'],
          ],
        },
        {
          kind: 'text',
          text: 'h is the height and w the widest level. A balanced tree has h ≈ log₂ n; a tree shaped like a line has h = n − 1.',
        },
      ],
    },
    {
      id: 'pitfalls',
      title: 'Pitfalls',
      blocks: [
        {
          kind: 'bullets',
          items: [
            'Check for **null** first: every recursive traversal stops at a missing child.',
            'Height is often counted in edges (a leaf is 0), sometimes in nodes (a leaf is 1). Check which.',
            'A very deep tree can overflow the call stack. An explicit stack avoids that.',
            'In-order is only sorted for a binary search tree.',
          ],
        },
      ],
    },
  ],
} satisfies Reference;
