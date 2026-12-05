import type { Reference } from '../../schema';

/** Heap Sort cheat sheet (F-801 – F-803). */
export const reference = {
  topicId: 'heap-sort',
  tabs: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'text',
          text: 'Heap sort builds a **max-heap** in the array, then swaps the root to the end of the heap, shrinks the heap by one and sifts down, until the heap is empty.',
        },
        { kind: 'heading', text: 'Key ideas' },
        {
          kind: 'bullets',
          items: [
            'Build the max-heap bottom up: **O(n)**.',
            'Each round puts the largest item left in its **final place** at the back.',
            'Sift down only inside the heap: the sorted part is never touched again.',
            'n − 1 rounds of at most log₂ n swaps: **O(n log n)** in every case.',
          ],
        },
        { kind: 'heading', text: 'Use it for' },
        {
          kind: 'bullets',
          items: [
            'A guaranteed O(n log n) with no extra memory.',
            'A fallback when quick sort recurses too deep (introsort).',
            'The k largest items: stop after k rounds.',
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
          columns: ['Case', 'Time', 'Space'],
          rows: [
            ['Best', 'O(n log n)', 'O(1)'],
            ['Average', 'O(n log n)', 'O(1)'],
            ['Worst', 'O(n log n)', 'O(1)'],
          ],
        },
        {
          kind: 'text',
          text: 'Building the heap is O(n); the rounds are O(n log n). **Stable**: no.',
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
            'Use a **max-heap** for ascending order. A min-heap puts the smallest at the end.',
            'Pass the heap’s size to sift down, or it pulls sorted items back into the heap.',
            'Children of i are 2i + 1 and 2i + 2 with 0-based indices; off-by-one here breaks the heap.',
            'It jumps around the array, so it is often slower than quick sort in practice.',
          ],
        },
      ],
    },
  ],
} satisfies Reference;
