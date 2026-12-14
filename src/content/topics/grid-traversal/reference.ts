import type { Reference } from '../../schema';

/** Grid Traversal cheat sheet (F-801 – F-803), with the pattern tabs (docs/patterns.md §2.2). */
export const reference = {
  topicId: 'grid-traversal',
  tabs: [
    {
      id: 'spot-it',
      title: 'Spot it',
      blocks: [
        {
          kind: 'text',
          text: 'Whenever you move between cells that sit **side by side**, the grid is a graph. Pick the search by what the question asks for.',
        },
        {
          kind: 'table',
          columns: ['Clue in the question', 'What to do'],
          rows: [
            ['Everything **connected** to a cell', 'Flood fill: DFS or BFS from it'],
            ['How many **islands**, regions or rooms', 'A new fill at each unseen cell, and count'],
            ['The **largest** area', 'The same, counting the cells in each fill'],
            ['The **fewest steps** to a cell', 'BFS, writing distances'],
            ['How long until it **spreads** everywhere', 'BFS from every start at once'],
            ['Distance to the **nearest** of many cells', 'BFS from all of those at once'],
          ],
        },
        { kind: 'heading', text: 'What it replaces' },
        {
          kind: 'text',
          text: 'Following every route, which can take **exponential** time. Marking each cell the first time you reach it means one visit per cell: **O(rows × columns)**.',
        },
        {
          kind: 'text',
          text: 'It’s the same cost as any graph search, O(V + E): there are rows × columns vertices, with at most four edges each.',
        },
      ],
    },
    {
      id: 'template',
      title: 'Template',
      blocks: [
        { kind: 'heading', text: 'Every step' },
        {
          kind: 'bullets',
          items: [
            'Keep the four **directions** in a list: (−1, 0), (0, 1), (1, 0), (0, −1).',
            '**Off the grid?** Skip it. Check this first.',
            '**Blocked or seen?** Skip it.',
            '**Otherwise:** mark it, then visit it or put it in the queue.',
          ],
        },
        { kind: 'heading', text: 'Variants' },
        {
          kind: 'bullets',
          items: [
            '**Fill an area:** DFS, by recursion or with a stack.',
            '**Count areas:** loop over every cell and start a fill at each unseen one.',
            '**Fewest steps:** BFS. A new cell’s distance is this cell’s plus 1.',
            '**Many starts:** put them all in the queue, at distance 0, before the loop.',
            '**Diagonals count?** Use eight directions.',
          ],
        },
        { kind: 'heading', text: 'Pitfalls' },
        {
          kind: 'bullets',
          items: [
            'Reading grid[row][col] **before** checking it’s on the grid.',
            'Swapping **rows and columns**: the row moves up and down, the column left and right.',
            'Marking a cell when it **leaves** the queue. It can join several times before that.',
            'Using **DFS** for the fewest steps. It finds a path, not always the shortest.',
            'Recursing on a **big grid**: one call per cell can overflow the call stack.',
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
            ['Flood fill', 'Only cells of the starting colour', 'O(r · c)', 'O(r · c)'],
            ['Count islands', 'A fill per unseen piece of land', 'O(r · c)', 'O(r · c)'],
            ['Largest island', 'Each fill returns its size', 'O(r · c)', 'O(r · c)'],
            [
              'Areas shut in by walls',
              'Fill from the border; what’s left is shut in',
              'O(r · c)',
              'O(r · c)',
            ],
            ['Shortest path in a maze', 'BFS with distances', 'O(r · c)', 'O(r · c)'],
            ['Time to spread everywhere', 'BFS from many starts', 'O(r · c)', 'O(r · c)'],
            ['Distance to the nearest exit', 'Start from all the exits', 'O(r · c)', 'O(r · c)'],
            [
              'Cheapest path, cells with costs',
              'Dijkstra’s, not BFS',
              'O(r · c · log(r · c))',
              'O(r · c)',
            ],
          ],
        },
        { kind: 'text', text: 'Here **r** is the number of rows and **c** the number of columns.' },
      ],
    },
  ],
} satisfies Reference;
