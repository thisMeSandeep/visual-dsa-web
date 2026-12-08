import type { Reference } from '../../schema';

/** Prefix Sums cheat sheet (F-801 – F-803), with the pattern tabs (docs/patterns.md §2.2). */
export const reference = {
  topicId: 'prefix-sums',
  tabs: [
    {
      id: 'spot-it',
      title: 'Spot it',
      blocks: [
        {
          kind: 'text',
          text: 'Build running totals once, so the sum of any range is one subtraction.',
        },
        {
          kind: 'table',
          columns: ['Clue in the question', 'Use'],
          rows: [
            ['**Sum of a range**, asked many times', 'Prefix row, then subtract'],
            [
              'Subarrays that **sum to k**, numbers may be **negative**',
              'Running total + map of totals',
            ],
            ['Subarray sums **divisible by k**', 'Map of total mod k'],
            ['**Equal** numbers of two kinds (0s and 1s)', 'Count one as −1, find a sum of 0'],
            ['Sums in a **grid** rectangle', '2D prefix table'],
          ],
        },
        { kind: 'heading', text: 'What it replaces' },
        {
          kind: 'text',
          text: 'Walking each range: **O(n)** per question. With prefix sums: **O(n)** once, then **O(1)** per question, using **O(n)** space.',
        },
      ],
    },
    {
      id: 'template',
      title: 'Template',
      blocks: [
        {
          kind: 'bullets',
          items: [
            '**Start** the row with 0.',
            '**Add** one number at a time: prefix[i + 1] = prefix[i] + a[i].',
            '**Range** l to r: prefix[r + 1] − prefix[l].',
            '**Count** sums of k: seed a map with 0 → 1. For each total, add seen[total − k], then store the total.',
          ],
        },
        { kind: 'heading', text: 'Pitfalls' },
        {
          kind: 'bullets',
          items: [
            'Forgetting the **leading 0**: ranges from index 0 break.',
            'Off by one: use **prefix[r + 1]**, not prefix[r].',
            'Not seeding the map with **0 → 1**: subarrays from index 0 are missed.',
            'Look up **before** you store, or a total can pair with itself when k is 0.',
            'If numbers change often, each change means rebuilding the totals after it.',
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
            ['Range sum, many queries', 'Build once, subtract per query', 'O(n + q)', 'O(n)'],
            ['Subarrays that sum to k', 'Map of totals, seeded with 0 → 1', 'O(n)', 'O(n)'],
            ['Subarray sums divisible by k', 'Map of total mod k', 'O(n)', 'O(k)'],
            [
              'Longest run with equal 0s and 1s',
              '0 counts as −1; first index of each total',
              'O(n)',
              'O(n)',
            ],
            [
              'Product of the array except itself',
              'Products from the left and from the right',
              'O(n)',
              'O(1) extra',
            ],
            [
              'Range sums in a grid',
              '2D table; add two corners, take away two',
              'O(rows·cols)',
              'O(rows·cols)',
            ],
          ],
        },
        { kind: 'text', text: 'q is the number of questions.' },
      ],
    },
  ],
} satisfies Reference;
