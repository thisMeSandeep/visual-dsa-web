import type { LessonRecipe } from '../../schema';

/**
 * The Top K Elements lesson (docs/patterns.md PT-9), in the pattern shape (§2.1): the clues, why
 * a min-heap of size k keeps the largest, the k-th largest, k most frequent (counts, then the
 * heap), merging k sorted lists, then the template.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'top-k-elements',
  segments: [
    { kind: 'chapter', chapterId: 'spot-it' },
    {
      kind: 'setup',
      structure: 'top-k',
      input: { values: ['5', '2', '8', '1', '9', '3'], k: 3 },
    },
    {
      kind: 'say',
      caption:
        'Listen for “the **k largest**”, “the k-th smallest”, “the **k most frequent**”, “the k closest”, or “merge **k sorted** lists”. Any “best k of many” is this pattern.',
    },
    {
      kind: 'say',
      caption:
        'The slow way sorts all n items and takes the first k: **O(n log n)** time, with every item held at once. But you only need k of them.',
    },
    {
      kind: 'say',
      caption:
        'A heap that never holds more than k items keeps just the best k so far. Each item then costs O(log k), so **O(n log k)** in all.',
    },

    { kind: 'chapter', chapterId: 'heap-of-k' },
    {
      kind: 'say',
      caption:
        'Find the **3 largest** of these six numbers, looking at each one only once, and never holding more than 3.',
    },
    { kind: 'trace', operation: 'top-k.kLargest' },
    {
      kind: 'say',
      caption:
        'Why a min-heap for the largest? A max-heap would put the best on top, where it’s no help: to decide what to throw out, you need the weakest.',
    },

    { kind: 'chapter', chapterId: 'largest' },
    {
      kind: 'setup',
      structure: 'top-k',
      input: { values: ['3', '2', '1', '5', '6', '4'], k: 2 },
    },
    {
      kind: 'say',
      caption:
        'A classic: the **k-th largest**, here with k = 2. There’s no need to sort: the same heap answers it.',
    },
    { kind: 'trace', operation: 'top-k.kthLargest' },
    {
      kind: 'say',
      caption:
        'For the k **smallest**, flip it: a max-heap of size k, whose root is the largest kept, and a new number must be smaller to get in.',
    },

    { kind: 'chapter', chapterId: 'frequent' },
    {
      kind: 'setup',
      structure: 'top-k',
      input: { values: ['4', '1', '4', '2', '1', '4', '3', '1', '4'], k: 2 },
    },
    {
      kind: 'say',
      caption:
        'Which 2 numbers come up most often? “Most” is about counts, so count first, then run the same heap of size k on the counts.',
    },
    { kind: 'trace', operation: 'top-k.kFrequent' },
    {
      kind: 'say',
      caption:
        'The numbers just ride along: the heap only compares counts. Ordered by the numbers, it would keep the 2 largest numbers instead.',
    },

    { kind: 'chapter', chapterId: 'merge' },
    {
      kind: 'setup',
      structure: 'merge-k-lists',
      input: {
        lists: [
          ['1', '5', '9'],
          ['2', '3', '8'],
          ['4', '6'],
        ],
      },
    },
    {
      kind: 'say',
      caption:
        'Three sorted lists, to merge into one. The next item out is the smallest of the three fronts, so a min-heap holds one item per list.',
    },
    { kind: 'trace', operation: 'merge-k-lists.merge' },
    {
      kind: 'say',
      caption:
        'The heap never holds more than k items, one per list. So each of the n items costs O(log k): **O(n log k)**, not O(n log n) for sorting them all.',
    },

    { kind: 'chapter', chapterId: 'template' },
    {
      kind: 'say',
      caption:
        'The template: a heap of at most k. For each item, push while there’s room; after that, push only if it beats the root, and the root leaves.',
    },
    {
      kind: 'say',
      caption:
        'For the largest, a **min**-heap; for the smallest, a **max**-heap. Whatever “best” means, the root is the worst of the best: the one to beat.',
    },
    {
      kind: 'say',
      caption:
        'Pitfalls: the wrong kind of heap, letting it grow past k, and ranking by the wrong thing, such as the number instead of its count.',
    },
    {
      kind: 'say',
      caption:
        'The heap’s order is not sorted order. To list the k in order, pop them one by one: O(k log k) more.',
    },
    { kind: 'say', caption: 'Try your own numbers and k in the **Sandbox**.' },
  ],
};
