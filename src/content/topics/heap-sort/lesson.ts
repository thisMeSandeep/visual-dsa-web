import type { LessonRecipe } from '../../schema';

/**
 * The Heap Sort lesson (ALGORITHM-CATALOG A7). The array is drawn as the heap's tree with the
 * array under it, as in the Heap lesson. Sorted items stay where they are in both views, in green,
 * so the heap visibly shrinks inside the tree while the sorted part grows at the back.
 *
 *   start:          4 10 3 5 1 8 7
 *   max-heap:       10 5 8 4 1 3 7
 *   after round 1:  8 5 7 4 1 3 | 10
 *   after round 2:  7 5 3 4 1 | 8 10
 */
const ARRAY = { values: ['4', '10', '3', '5', '1', '8', '7'] };

// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'heap-sort',
  segments: [
    { kind: 'chapter', chapterId: 'build' },
    { kind: 'setup', structure: 'heap-sort', input: ARRAY },
    {
      kind: 'say',
      caption:
        'Heap sort uses a **heap** to sort an array, inside the array itself. The array is drawn twice: as a complete tree, and as the array under it.',
    },
    {
      kind: 'say',
      caption:
        'The first job is to turn the array into a **max-heap**, where every parent is larger than or equal to its children. Then the largest item is at the root.',
    },
    { kind: 'trace', operation: 'heap-sort.build' },
    {
      kind: 'say',
      caption:
        'The largest item, 10, is now at index 0. But in sorted order it belongs at the **end** of the array, at index 6.',
    },

    { kind: 'chapter', chapterId: 'swap-root' },
    {
      kind: 'say',
      caption:
        'So swap it there. The item at the end of the heap moves to the root, and the largest item takes its final place.',
    },
    { kind: 'trace', operation: 'heap-sort.round' },
    {
      kind: 'say',
      caption:
        '10 is done and never moves again. The heap is now the first 6 items, and the sorted part is the last one.',
    },

    { kind: 'chapter', chapterId: 'sift-down' },
    {
      kind: 'say',
      caption:
        'Each swap puts a small item at the root, so the heap is out of order there. **Sift it down**, the same way extract does, but stop at the end of the heap.',
    },
    { kind: 'trace', operation: 'heap-sort.round' },
    {
      kind: 'say',
      caption:
        'The sorted items are still drawn in the tree, but they are no longer part of the heap. Sifting down never looks at them.',
    },

    { kind: 'chapter', chapterId: 'repeat' },
    {
      kind: 'say',
      caption:
        'Keep going: swap the root to the end of the heap, shrink the heap by one, and sift down. Each round places the next largest item.',
    },
    { kind: 'trace', operation: 'heap-sort.sort' },
    {
      kind: 'say',
      caption:
        'There are n − 1 rounds, and each sift down takes at most log₂ n swaps. With the O(n) build, heap sort takes **O(n log n)** time.',
    },

    { kind: 'chapter', chapterId: 'compare' },
    {
      kind: 'say',
      caption:
        'Like merge sort, heap sort is **O(n log n)** even in the worst case. Unlike merge sort, it needs no second array: only **O(1)** extra space.',
    },
    {
      kind: 'say',
      caption:
        'It is **not stable**. Swapping the root to the end can jump an item past others with the same value, so equal items may change order.',
    },
    {
      kind: 'say',
      caption:
        'In practice, quick sort is usually faster, because it reads the array in order. Heap sort jumps around. Some libraries switch to heap sort only when quick sort is going badly.',
    },
  ],
};
