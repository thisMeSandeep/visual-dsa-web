import type { Reference } from '../../schema';

/** In-place List Reversal cheat sheet (F-801 – F-803), with the pattern tabs (docs/patterns.md §2.2). */
export const reference = {
  topicId: 'list-reversal',
  tabs: [
    {
      id: 'spot-it',
      title: 'Spot it',
      blocks: [
        {
          kind: 'text',
          text: 'Turn part of a linked list round by re-aiming its next pointers, where they are.',
        },
        {
          kind: 'table',
          columns: ['Clue in the question', 'What to reverse'],
          rows: [
            ['Reverse nodes from **left** to **right**', 'One part; join both ends back on'],
            ['Reverse in **groups of k**', 'Each run of k; leave a short tail'],
            ['Is the list a **palindrome**?', 'The second half, then compare'],
            ['**Reorder** L0 → Ln → L1 → Ln−1 …', 'The second half, then weave'],
            ['**Swap** nodes in pairs', 'Groups of k = 2'],
          ],
        },
        { kind: 'heading', text: 'What it replaces' },
        {
          kind: 'text',
          text: 'Copying values into an array and back: **O(n)** extra space. In place: **O(n)** time and **O(1)** space.',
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
            '**Find** before (the node just before the part) and after (the node just past it).',
            '**Reverse** the part with prev, cur and next, prev starting at after.',
            '**Join** before → the part’s new front, or move head if before is null.',
            '**Groups:** the part’s old first node is the next group’s before.',
            '**Palindrome:** middle by fast and slow, reverse from there, walk both halves.',
          ],
        },
        { kind: 'heading', text: 'Pitfalls' },
        {
          kind: 'bullets',
          items: [
            'Save **next** before flipping cur.next.',
            'Keep the part’s **first node**: it becomes the last, where the rest joins on.',
            'A part starting at the **head** moves head (or use a dummy node before it).',
            'In groups, count k nodes **before** reversing: a short last group stays as it is.',
            'A palindrome check changes the list: reverse the half back if it’s still needed.',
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
            ['Reverse linked list II', 'One part, from left to right', 'O(n)', 'O(1)'],
            ['Reverse nodes in k-group', 'Count k first; short tail stays', 'O(n)', 'O(1)'],
            ['Swap nodes in pairs', 'Groups of two', 'O(n)', 'O(1)'],
            ['Palindrome linked list', 'Middle, reverse half, compare', 'O(n)', 'O(1)'],
            ['Reorder list', 'Middle, reverse half, weave', 'O(n)', 'O(1)'],
            ['Rotate list', 'Join into a ring, cut at the new end', 'O(n)', 'O(1)'],
          ],
        },
      ],
    },
  ],
} satisfies Reference;
