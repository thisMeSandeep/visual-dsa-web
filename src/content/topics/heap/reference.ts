import type { Reference } from '../../schema';

/** Heap & Priority Queue cheat sheet (F-801 – F-803). */
export const reference = {
  topicId: 'heap',
  tabs: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'text',
          text: 'A **heap** is a **complete** binary tree where every parent beats its children: ≤ in a **min-heap**, ≥ in a **max-heap**. The best item is always the root.',
        },
        { kind: 'heading', text: 'In an array' },
        {
          kind: 'table',
          columns: ['For index i', 'Is at'],
          rows: [
            ['Left child', '2i + 1'],
            ['Right child', '2i + 2'],
            ['Parent', '(i − 1) ÷ 2, rounded down'],
          ],
        },
        { kind: 'heading', text: 'Use it for' },
        {
          kind: 'bullets',
          items: [
            'Priority queues: task schedulers, emergency rooms, event queues.',
            'The k smallest or largest items, and merging sorted lists.',
            'Dijkstra’s shortest paths and heap sort.',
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
          columns: ['Operation', 'Time'],
          rows: [
            ['Peek', 'O(1)'],
            ['Insert (sift up)', 'O(log n)'],
            ['Extract (sift down)', 'O(log n)'],
            ['Build from an array', 'O(n)'],
            ['Search for any value', 'O(n)'],
          ],
        },
        {
          kind: 'text',
          text: 'Space: **O(n)**, and no pointers: the tree is the array.',
        },
      ],
    },
    {
      id: 'operations',
      title: 'Operations',
      blocks: [
        {
          kind: 'table',
          columns: ['Operation', 'Steps'],
          rows: [
            ['Insert', 'Add at the end, sift up while it beats its parent'],
            ['Extract', 'Take the root, move the last item up, sift it down'],
            ['Sift down', 'Swap with the better child while that child beats it'],
            ['Build', 'Sift down every parent, from the last one back to the root'],
          ],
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
            'A heap is **not sorted**: only the root is known to be best. Siblings can be in any order.',
            'Sifting down, swap with the **better** child, not just any child that beats the parent.',
            'Off-by-one: with arrays from 1, children are 2i and 2i + 1. Use one convention.',
            'Finding or removing an arbitrary value is O(n) unless you also keep an index of positions.',
          ],
        },
      ],
    },
  ],
} satisfies Reference;
