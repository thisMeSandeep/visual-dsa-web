import type { Reference } from '../../schema';

/** Dynamic Programming cheat sheet (F-801 – F-803). */
export const reference = {
  topicId: 'dynamic-programming',
  tabs: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'text',
          text: 'Dynamic programming solves a problem from answers to **smaller problems of the same kind**, working each one out once and writing it in a table.',
        },
        { kind: 'heading', text: 'The recipe' },
        {
          kind: 'bullets',
          items: [
            '**State**: what one cell means, e.g. the best value with the first i items and capacity c.',
            '**Recurrence**: how a cell is built from smaller cells.',
            '**Base cases**: the cells that need no others.',
            '**Order**: fill every source before the cells that read it; the answer is usually the last cell.',
          ],
        },
        { kind: 'heading', text: 'Use it when' },
        {
          kind: 'bullets',
          items: [
            'The same subproblems come up again and again (**overlapping subproblems**).',
            'The best answer is built from best answers to smaller problems (**optimal substructure**).',
            'Counting ways, finding a best value, or comparing two sequences.',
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
          columns: ['Problem', 'Time', 'Space'],
          rows: [
            ['Climbing stairs, plain recursion', 'O(1.6ⁿ)', 'O(n)'],
            ['Climbing stairs, memo or table', 'O(n)', 'O(n)'],
            ['0/1 knapsack (n items, capacity W)', 'O(n · W)', 'O(n · W)'],
            ['Longest common subsequence', 'O(m · n)', 'O(m · n)'],
          ],
        },
        {
          kind: 'text',
          text: 'Time is the number of cells times the work per cell. When a row reads only the row before, keep two rows: the space drops to one row.',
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
            'Forgetting a base case, or filling a cell before one it reads.',
            'Off by one: the table has an extra row and column for “nothing yet”.',
            'Knapsack is **O(n · W)**: fast for small capacities, slow when W is huge.',
            'A one-row knapsack must go from high capacity to low, or an item is taken twice.',
            'Greedy choices (best value per weight) can miss the best answer; DP tries both.',
          ],
        },
      ],
    },
  ],
} satisfies Reference;
