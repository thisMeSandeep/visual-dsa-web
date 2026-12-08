import type { Reference } from '../../schema';

/** Sliding Window cheat sheet (F-801 – F-803), with the pattern tabs (docs/patterns.md §2.2). */
export const reference = {
  topicId: 'sliding-window',
  tabs: [
    {
      id: 'spot-it',
      title: 'Spot it',
      blocks: [
        {
          kind: 'text',
          text: 'A sliding window is a run of neighbours, left…right, that moves along the array. Update it as items enter and leave instead of recomputing it.',
        },
        {
          kind: 'table',
          columns: ['Clue in the question', 'Try'],
          rows: [
            ['Best sum or average of **k in a row**', 'Fixed window'],
            [
              '**Longest** or **shortest** subarray or substring that meets a rule',
              'Variable window',
            ],
            ['Maximum or minimum of **every window**', 'Window + monotonic deque'],
          ],
        },
        { kind: 'heading', text: 'What it replaces' },
        {
          kind: 'text',
          text: 'Working out every run from scratch: **O(n·k)** for a fixed size, **O(n²)** or worse when the size changes. The window is **O(n)**.',
        },
        {
          kind: 'text',
          text: 'Not a window: “any k items” that don’t have to be neighbours. Try sorting or a heap.',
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
            '**Grow**: move right one step and add its item.',
            '**Shrink**: while the window breaks the rule, remove the item at left and move left in.',
            '**Record** the answer for the current window.',
          ],
        },
        {
          kind: 'text',
          text: 'Per problem, change only the rule and what you keep: a sum, a set of letters, counts, or a deque.',
        },
        { kind: 'heading', text: 'Pitfalls' },
        {
          kind: 'bullets',
          items: [
            'Off by one: a window of k ending at right starts at **right − k + 1**.',
            'Record a fixed window’s answer only once it holds k items.',
            'Shrink with a **while**, not an if: one step left may not be enough.',
            'Windows need **neighbours**. For any k items, not just neighbours, it’s a different problem.',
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
            ['Best sum of k in a row', 'Add the new item, take away the old', 'O(n)', 'O(1)'],
            ['Longest run with no repeats', 'A set; shrink past the repeat', 'O(n)', 'O(k)'],
            ['Maximum of each window', 'A monotonic deque', 'O(n)', 'O(k)'],
            [
              'Shortest run with sum ≥ target',
              'Shrink while the sum is big enough',
              'O(n)',
              'O(1)',
            ],
            [
              'Smallest window holding every letter of a word',
              'Counts; shrink while all are covered',
              'O(n)',
              'O(k)',
            ],
          ],
        },
        {
          kind: 'text',
          text: 'k is the window size, or the number of different letters the set can hold.',
        },
      ],
    },
  ],
} satisfies Reference;
