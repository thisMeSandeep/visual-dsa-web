import type { Reference } from '../../schema';

/** Union-Find cheat sheet (F-801 – F-803), with the pattern tabs (docs/patterns.md §2.2). */
export const reference = {
  topicId: 'union-find',
  tabs: [
    {
      id: 'spot-it',
      title: 'Spot it',
      blocks: [
        {
          kind: 'text',
          text: 'Use it when things get **joined into groups** as you go, and you keep asking about the groups in between.',
        },
        {
          kind: 'table',
          columns: ['Clue in the question', 'What to do'],
          rows: [
            ['Are these two **connected**?', 'Compare their leaders'],
            ['How many **groups** are left?', 'Start at n, take 1 off per real join'],
            ['Which link is **extra**?', 'The first whose ends share a leader'],
            ['When is **everyone** connected?', 'When the count gets to 1'],
            ['**Merge** accounts that share an email', 'Join them, then collect by leader'],
            ['Land **appears** cell by cell', 'Add 1, then join it to its neighbours'],
          ],
        },
        { kind: 'heading', text: 'What it replaces' },
        {
          kind: 'text',
          text: 'A new search after every link: **O(V + E)** each time. Union-find answers in nearly **O(1)**.',
        },
        {
          kind: 'text',
          text: 'If the whole graph is there from the start and you ask only **once**, a depth-first search is just as good. If links get **removed**, or you need the **path**, union-find can’t help.',
        },
      ],
    },
    {
      id: 'template',
      title: 'Template',
      blocks: [
        { kind: 'heading', text: 'Union' },
        {
          kind: 'bullets',
          items: [
            'Start with **parent[x] = x** for every item.',
            '**Find** both leaders: go up until an item is its own parent.',
            '**The same?** Already in one group. Return false.',
            '**Different?** Point one leader at the other. Return true.',
          ],
        },
        { kind: 'heading', text: 'Keep the trees short' },
        {
          kind: 'bullets',
          items: [
            '**Path compression:** after a find, point everything on the way at the leader.',
            '**Union by rank:** the lower rank goes under the higher. Equal? Either, and add 1 to the one that stays.',
            '**Union by size:** the smaller group goes under the larger. Just as good, and you get the sizes.',
          ],
        },
        { kind: 'heading', text: 'Pitfalls' },
        {
          kind: 'bullets',
          items: [
            'Joining the **items** and not their leaders splits a group.',
            'Comparing **parents**: two items can have different parents and one leader.',
            'Taking 1 off the count when union returned **false**.',
            'Names for items? Give each one a **number** first, with a hash map.',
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
            ['Count connected groups', 'One fewer per real join', 'O(V + E · α)', 'O(V)'],
            ['Find the extra edge', 'Stop at the first false', 'O(E · α)', 'O(V)'],
            ['Is it a valid tree?', 'n − 1 edges, and no false', 'O(V · α)', 'O(V)'],
            ['When everyone knows everyone', 'Sort by time, stop at 1 group', 'O(E log E)', 'O(V)'],
            ['Merge accounts', 'Join by shared email', 'O(N log N)', 'O(N)'],
            [
              'Islands as land appears',
              'Number the cells, join neighbours',
              'O(r · c + k · α)',
              'O(r · c)',
            ],
            ['Cheapest network (Kruskal)', 'Sort edges, skip the false ones', 'O(E log E)', 'O(V)'],
          ],
        },
        {
          kind: 'text',
          text: '**α** is the inverse Ackermann function, at most 4 in practice. **N** is the number of emails in all, with each account’s sorted at the end. The grid is **r** by **c**, with **k** cells of land added.',
        },
      ],
    },
  ],
} satisfies Reference;
