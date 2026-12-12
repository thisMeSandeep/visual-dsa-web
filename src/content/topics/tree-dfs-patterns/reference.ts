import type { Reference } from '../../schema';

/** Tree DFS Patterns cheat sheet (F-801 – F-803), with the pattern tabs (docs/patterns.md §2.2). */
export const reference = {
  topicId: 'tree-dfs-patterns',
  tabs: [
    {
      id: 'spot-it',
      title: 'Spot it',
      blocks: [
        {
          kind: 'text',
          text: 'Whenever a question is about whole branches or subtrees, walk the tree once, depth first. Pass what’s above down; return what’s below up.',
        },
        {
          kind: 'table',
          columns: ['Clue in the question', 'What each call does'],
          rows: [
            ['A path from the **root to a leaf**', 'Gets what the path still needs'],
            ['The **height** or depth', 'Returns 1 + the taller side'],
            ['Is it **balanced**?', 'Returns its height, or a “no” that passes up'],
            [
              'The **longest path** between any two nodes',
              'Records left + right, returns its height',
            ],
            ['The **lowest common ancestor**', 'Returns what it found below, or null'],
            ['Is it a valid **search tree**?', 'Gets the range its value must be in'],
          ],
        },
        { kind: 'heading', text: 'What it replaces' },
        {
          kind: 'text',
          text: 'Working out each node’s answer with a fresh walk of its subtree: up to **O(n²)** time. One walk that passes answers along: **O(n)** time and **O(h)** space.',
        },
        {
          kind: 'text',
          text: '“Level by level” and “nearest the root” are different clues: use breadth-first search.',
        },
      ],
    },
    {
      id: 'template',
      title: 'Template',
      blocks: [
        { kind: 'heading', text: 'One call' },
        {
          kind: 'bullets',
          items: [
            '**Empty node?** Return the answer for nothing: 0, false or null.',
            '**Work out** what the children need, and pass it down.',
            '**Ask** the left side, then the right.',
            '**Combine** the two answers with the node, and return.',
          ],
        },
        { kind: 'heading', text: 'Variants' },
        {
          kind: 'bullets',
          items: [
            '**Down:** add a parameter, and check it at the leaves.',
            '**Up:** return a value, and combine left and right.',
            '**Anywhere in the tree:** keep a best outside the recursion.',
            '**Stop early:** return as soon as one side has the answer.',
          ],
        },
        { kind: 'heading', text: 'Pitfalls' },
        {
          kind: 'bullets',
          items: [
            'Treating a node with **one child** as a leaf.',
            'Returning the **best** when the parent needs the height.',
            'Mixing up height in **levels** (a leaf is 1) and in **edges** (a leaf is 0).',
            'Calling height again **at every node**, which makes it O(n²).',
            'Forgetting that a very lopsided tree makes the call stack **O(n)** deep.',
          ],
        },
      ],
    },
    {
      id: 'problems',
      title: 'Problems',
      blocks: [
        {
          kind: 'table',
          columns: ['Problem', 'Twist', 'Time', 'Space'],
          rows: [
            ['Path sum', 'What’s left goes down, checked at leaves', 'O(n)', 'O(h)'],
            ['All paths with a sum', 'Keep the path, undo on the way up', 'O(n · h)', 'O(h)'],
            ['Maximum depth', '1 + the taller side', 'O(n)', 'O(h)'],
            ['Balanced binary tree', 'Height, or −1 once unbalanced', 'O(n)', 'O(h)'],
            ['Diameter of a binary tree', 'Record left + right', 'O(n)', 'O(h)'],
            ['Maximum path sum', 'As diameter, but drop negative sides', 'O(n)', 'O(h)'],
            ['Lowest common ancestor', 'Answers from both sides meet', 'O(n)', 'O(h)'],
            ['Validate a search tree', 'A low and high limit go down', 'O(n)', 'O(h)'],
          ],
        },
      ],
    },
  ],
} satisfies Reference;
