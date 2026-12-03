import type { Reference } from '../../schema';

/** Binary Search Tree cheat sheet (F-801 – F-803). */
export const reference = {
  topicId: 'binary-search-tree',
  tabs: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'text',
          text: 'A **binary search tree** keeps one rule at every node: everything in its left subtree is smaller, everything in its right subtree larger.',
        },
        { kind: 'heading', text: 'Key ideas' },
        {
          kind: 'bullets',
          items: [
            'Search goes down one path, ruling out a subtree at each step.',
            'Insert searches, then hangs the value where the search fell off: always a new **leaf**.',
            'In-order traversal gives the values **sorted**.',
            'The cost of everything is the **height**, which depends on the insert order.',
          ],
        },
        { kind: 'heading', text: 'Use it for' },
        {
          kind: 'bullets',
          items: [
            'A set or map that stays sorted, with fast lookups and range queries.',
            'The base of balanced trees (AVL, red-black) used by libraries.',
          ],
        },
      ],
    },
    {
      id: 'complexity',
      title: 'Complexity',
      blocks: [
        {
          kind: 'table',
          columns: ['Operation', 'Balanced', 'Worst'],
          rows: [
            ['Search', 'O(log n)', 'O(n)'],
            ['Insert', 'O(log n)', 'O(n)'],
            ['Delete', 'O(log n)', 'O(n)'],
            ['Min / max', 'O(log n)', 'O(n)'],
            ['In-order traversal', 'O(n)', 'O(n)'],
          ],
        },
        {
          kind: 'text',
          text: 'Every operation is **O(h)**. Balanced, h ≈ log₂ n; inserted in sorted order, h = n − 1. Space: **O(n)**.',
        },
      ],
    },
    {
      id: 'delete',
      title: 'Delete',
      blocks: [
        {
          kind: 'table',
          columns: ['Node has', 'What happens'],
          rows: [
            ['No children', 'Remove it'],
            ['One child', 'The child takes its place'],
            ['Two children', 'Copy in the in-order successor, then delete that'],
          ],
        },
        {
          kind: 'text',
          text: 'The **in-order successor** is the smallest value in the right subtree: go right once, then left as far as you can.',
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
            'Check the rule against the **whole** subtree, not just a node’s children.',
            'Sorted (or nearly sorted) input makes a line and O(n) operations.',
            'Decide what to do with **duplicates**: ignore them, count them, or always send them one way.',
            'Deleting the root: remember to update the root pointer.',
          ],
        },
      ],
    },
  ],
} satisfies Reference;
