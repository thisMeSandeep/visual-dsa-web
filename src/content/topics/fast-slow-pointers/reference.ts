import type { Reference } from '../../schema';

/** Fast & Slow Pointers cheat sheet (F-801 – F-803), with the pattern tabs (docs/patterns.md §2.2). */
export const reference = {
  topicId: 'fast-slow-pointers',
  tabs: [
    {
      id: 'spot-it',
      title: 'Spot it',
      blocks: [
        {
          kind: 'text',
          text: 'Two pointers walk a list at different speeds: slow one node at a time, fast two.',
        },
        {
          kind: 'table',
          columns: ['Clue in the question', 'What the speeds give you'],
          rows: [
            ['**Middle** of a linked list, one pass', 'fast at the end ⇒ slow halfway'],
            ['Does the list **loop**? O(1) space', 'fast meets slow, or reaches null'],
            ['**Where** does the cycle start?', 'Meet, then reset slow to the head'],
            ['**Repeated number** in 1…n, O(1) space', 'Values as next pointers; find the loop'],
            ['Is a number “**happy**”?', 'Repeat the digit-square sum; spot a loop'],
          ],
        },
        { kind: 'heading', text: 'What it replaces' },
        {
          kind: 'text',
          text: 'A hash set of nodes seen: **O(n)** time and **O(n)** space. Two speeds: **O(n)** time and **O(1)** space.',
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
            '**Start** slow and fast at the head.',
            '**While** fast and fast.next exist: slow one node, fast two.',
            '**Middle:** when the loop ends, slow is on it.',
            '**Cycle:** if slow is fast, there is one; if fast runs out, there isn’t.',
            '**Start of the cycle:** after they meet, slow back to the head; both move one node until they meet.',
          ],
        },
        { kind: 'heading', text: 'Pitfalls' },
        {
          kind: 'bullets',
          items: [
            'Check **fast and fast.next** before jumping two.',
            'Compare **nodes**, not values.',
            'Even lengths have two middles: this gives the second; start fast at head.next for the first.',
            'Moving both before the first check is fine; checking slow == fast at the start is not (they start equal).',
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
            ['Middle of a linked list', 'Stop when fast runs out', 'O(n)', 'O(1)'],
            ['Linked list cycle', 'Meet, or reach null', 'O(n)', 'O(1)'],
            [
              'Where the cycle starts',
              'Reset slow to the head, then one step each',
              'O(n)',
              'O(1)',
            ],
            ['Find the duplicate number', 'Index i points to a[i]', 'O(n)', 'O(1)'],
            ['Palindrome linked list', 'Middle, reverse the second half, compare', 'O(n)', 'O(1)'],
            ['Happy number', 'The sums form a list; detect its loop', 'O(log n) per step', 'O(1)'],
          ],
        },
      ],
    },
  ],
} satisfies Reference;
