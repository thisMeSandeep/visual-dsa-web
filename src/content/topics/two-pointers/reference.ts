import type { Reference } from '../../schema';

/** Two Pointers cheat sheet (F-801 – F-803), with the pattern tabs (docs/patterns.md §2.2). */
export const reference = {
  topicId: 'two-pointers',
  tabs: [
    {
      id: 'spot-it',
      title: 'Spot it',
      blocks: [
        {
          kind: 'text',
          text: 'Two pointers walk one array at the same time, so a single pass replaces nested loops.',
        },
        {
          kind: 'table',
          columns: ['Clue in the question', 'Try'],
          rows: [
            ['A **sorted** array and a **pair** or triplet with a target sum', 'From both ends'],
            ['Reverse, or read the same **backwards** (palindrome)', 'From both ends'],
            ['Remove or filter **in place**, with no extra array', 'Fast and slow (read, write)'],
            ['**Merge** two sorted lists', 'One pointer per list'],
          ],
        },
        { kind: 'heading', text: 'What it replaces' },
        {
          kind: 'text',
          text: 'Checking every pair with two nested loops: **O(n²)** time. Two pointers rule out an item on every step: **O(n)**.',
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
            '**Place**: left = 0, right = n − 1 (or read = write = 0 for fast and slow).',
            '**Loop** while left < right.',
            '**Check** the items the pointers are on.',
            '**Move** at least one pointer, based on the check.',
          ],
        },
        {
          kind: 'text',
          text: 'Per problem, change only the check and the move. Pair sum: too small moves left in, too big moves right in.',
        },
        { kind: 'heading', text: 'Pitfalls' },
        {
          kind: 'bullets',
          items: [
            'Pair sum needs **sorted** input: on unsorted data it can miss pairs.',
            'Loop while left < right, not <=, or an item pairs with itself.',
            'Removing duplicates in place only works when equal values sit together, as in a sorted array.',
            'Each step must move at least one pointer, or the loop never ends.',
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
            ['Pair with a target sum (sorted)', 'Move the side that fixes the sum', 'O(n)', 'O(1)'],
            ['Reverse an array', 'Swap, then step both in', 'O(n)', 'O(1)'],
            ['Remove duplicates (sorted)', 'write moves only on a new value', 'O(n)', 'O(1)'],
            ['Palindrome check', 'Compare, then step both in', 'O(n)', 'O(1)'],
            ['Three items with a target sum', 'Fix one, pair sum on the rest', 'O(n²)', 'O(1)'],
            ['Merge two sorted arrays', 'Take the smaller front', 'O(n + m)', 'O(n + m)'],
          ],
        },
        {
          kind: 'text',
          text: 'Unsorted input? Sorting first adds **O(n log n)**. For pair sum, a hash map avoids the sort.',
        },
      ],
    },
  ],
} satisfies Reference;
