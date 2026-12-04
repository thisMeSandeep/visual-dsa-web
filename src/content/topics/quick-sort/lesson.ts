import type { LessonRecipe } from '../../schema';

/**
 * The Quick Sort lesson (ALGORITHM-CATALOG A6), with Lomuto partitioning. The first three
 * chapters sort one array: one partition, then the rest. Hoare's partition is mentioned as an
 * extension, not animated.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'quick-sort',
  segments: [
    { kind: 'chapter', chapterId: 'pivot' },
    {
      kind: 'setup',
      structure: 'quick-sort',
      input: { values: ['7', '2', '9', '4', '3', '8', '5'] },
    },
    {
      kind: 'say',
      caption:
        '**Quick sort** picks one item, called the **pivot**, and moves it straight to its final place.',
    },
    {
      kind: 'say',
      caption:
        'Smaller items end up to the left of the pivot, and bigger items end up to its right. Here, the pivot is the last item, 5.',
    },

    { kind: 'chapter', chapterId: 'partition' },
    {
      kind: 'say',
      caption:
        'This step is called **partitioning**. The pointer **j** moves through the range. Each item that is smaller than or equal to the pivot is swapped down to position **i**.',
    },
    { kind: 'trace', operation: 'quick-sort.pass' },
    {
      kind: 'say',
      caption:
        'Partitioning takes one walk over the range, which is **O(n)** time. Now 5 is in its final place, with 2 4 3 on its left and 9 8 7 on its right.',
    },

    { kind: 'chapter', chapterId: 'recurse' },
    {
      kind: 'say',
      caption:
        'Next, quick sort sorts each side separately. Items never move past the pivot again.',
    },
    // `from` replays the first partition out of sight, so it starts from the original array.
    {
      kind: 'setup',
      structure: 'quick-sort',
      input: { values: ['7', '2', '9', '4', '3', '8', '5'] },
    },
    { kind: 'trace', operation: 'quick-sort.sort', input: { from: 1 } },
    {
      kind: 'say',
      caption:
        'Each partition put one more pivot in its final place and split the rest into two parts. A part with only one item is already sorted.',
    },

    { kind: 'chapter', chapterId: 'worst-case' },
    {
      kind: 'setup',
      structure: 'quick-sort',
      input: { values: ['1', '2', '3', '4', '5', '6', '7'] },
    },
    {
      kind: 'say',
      caption:
        'On a sorted array, the last item is the **worst pivot**. It is the biggest item, so nothing goes to its right.',
    },
    { kind: 'trace', operation: 'quick-sort.sort' },
    {
      kind: 'say',
      caption:
        'Each partition removed just one item from the problem. That took 6 + 5 + 4 + 3 + 2 + 1 = 21 comparisons, which is **O(n²)**.',
    },
    {
      kind: 'say',
      caption:
        'A good pivot splits the range near the middle. Then there are about log n levels, and each level does O(n) work, so the total is **O(n log n)**.',
    },

    { kind: 'chapter', chapterId: 'random-pivot' },
    {
      kind: 'say',
      caption:
        'Choosing a **random pivot** makes many bad splits in a row very unlikely, whatever order the input is in.',
    },
    { kind: 'trace', operation: 'quick-sort.sortRandom' },
    {
      kind: 'say',
      caption:
        'This time, the same sorted array needed far fewer comparisons. With a random pivot, quick sort takes **O(n log n)** time on average, for any input.',
    },
    {
      kind: 'say',
      caption:
        'Quick sort sorts in place, and its recursion uses **O(log n)** stack space on average. However, it is not **stable**.',
    },
    {
      kind: 'say',
      caption:
        'In practice, quick sort is often the fastest sort. Another method, **Hoare’s** partition, works from both ends and makes fewer swaps. Try quick sort in the **Sandbox**.',
    },
  ],
};
