import type { Reference } from '../../schema';

/** Top K Elements cheat sheet (F-801 – F-803), with the pattern tabs (docs/patterns.md §2.2). */
export const reference = {
  topicId: 'top-k-elements',
  tabs: [
    {
      id: 'spot-it',
      title: 'Spot it',
      blocks: [
        {
          kind: 'text',
          text: 'Whenever you need the best k of many, keep only k: a heap whose root is the worst of the best.',
        },
        {
          kind: 'table',
          columns: ['Clue in the question', 'Heap of size k'],
          rows: [
            ['The **k largest**, or the **k-th largest**', 'Min-heap of the numbers'],
            ['The **k smallest**, or the **k-th smallest**', 'Max-heap of the numbers'],
            ['The **k most frequent**', 'Count first, then a min-heap by count'],
            ['The **k closest** to a point', 'Max-heap by distance'],
            ['Merge **k sorted** lists', 'Min-heap of each list’s front item'],
            ['A running **median**', 'Two heaps: a max-heap below, a min-heap above'],
          ],
        },
        { kind: 'heading', text: 'What it replaces' },
        {
          kind: 'text',
          text: 'Sorting everything and taking k: **O(n log n)** time and all n items in memory. A heap of k: **O(n log k)** time and **O(k)** space.',
        },
      ],
    },
    {
      id: 'template',
      title: 'Template',
      blocks: [
        { kind: 'heading', text: 'Best k' },
        {
          kind: 'bullets',
          items: [
            '**Heap:** min-heap to keep the largest, max-heap to keep the smallest.',
            '**Room left?** Push the item.',
            '**Full?** If the item beats the root, replace the root and sift down. If not, skip it.',
            '**Answer:** the whole heap; the k-th best is the root.',
          ],
        },
        { kind: 'heading', text: 'Variants' },
        {
          kind: 'bullets',
          items: [
            '**Most frequent:** count in a hash map first, then rank by count.',
            '**Merge k lists:** push each front; pop the root to the output, push the next from its list.',
          ],
        },
        { kind: 'heading', text: 'Pitfalls' },
        {
          kind: 'bullets',
          items: [
            'The **wrong kind** of heap: a max-heap for the largest keeps the wrong root.',
            'Letting the heap grow **past k**, which loses the O(log k) cost.',
            'Ranking by the **wrong key**, such as the number instead of its count.',
            'Expecting the heap’s array to be **sorted**: pop k times to get sorted order.',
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
            ['Kth largest element', 'Min-heap of k, answer at the root', 'O(n log k)', 'O(k)'],
            ['Kth largest in a stream', 'Keep the heap between calls', 'O(log k) each', 'O(k)'],
            ['Top k frequent elements', 'Count, then a heap by count', 'O(n + d log k)', 'O(n)'],
            ['K closest points to origin', 'Max-heap by distance', 'O(n log k)', 'O(k)'],
            ['Merge k sorted lists', 'Heap of the k fronts', 'O(n log k)', 'O(k)'],
            ['Find median from data stream', 'Two heaps, balanced', 'O(log n) each', 'O(n)'],
          ],
        },
      ],
    },
  ],
} satisfies Reference;
