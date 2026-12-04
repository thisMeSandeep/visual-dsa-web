import type { LessonRecipe } from '../../schema';

/**
 * The Merge Sort lesson (ALGORITHM-CATALOG A5), drawn as split levels: items move down a row
 * when their range splits and back up, smallest first, when two halves merge.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'merge-sort',
  segments: [
    { kind: 'chapter', chapterId: 'divide' },
    { kind: 'setup', structure: 'merge-sort', input: { values: ['5', '2'] } },
    {
      kind: 'say',
      caption:
        '**Merge sort** splits the array in half and sorts each half. Then it **merges** the two sorted halves into one sorted array.',
    },
    {
      kind: 'say',
      caption:
        'The faint rows under the array show where the halves are kept while they wait. Watch merge sort sort two items.',
    },
    { kind: 'trace', operation: 'merge-sort.sort' },
    {
      kind: 'say',
      caption:
        'The array was split, and then the halves were merged. The smaller of the two items went back up first.',
    },

    { kind: 'chapter', chapterId: 'recurse' },
    { kind: 'setup', structure: 'merge-sort', input: { values: ['6', '3', '8', '1'] } },
    {
      kind: 'say',
      caption:
        'Each half is split again and again, until every piece is a **single item**. A single item is always sorted.',
    },
    { kind: 'trace', operation: 'merge-sort.sort' },
    {
      kind: 'say',
      caption:
        'Single items were merged into pairs, and pairs were merged into groups of four. The actual sorting happens while merging, on the way back up.',
    },

    { kind: 'chapter', chapterId: 'merge-halves' },
    {
      kind: 'setup',
      structure: 'merge-sort',
      input: { values: ['3', '27', '38', '43', '9', '10', '15', '82'] },
    },
    {
      kind: 'say',
      caption:
        'Merging is the most important part of merge sort. These two halves are already sorted. One is 3 27 38 43, and the other is 9 10 15 82.',
    },
    {
      kind: 'trace',
      operation: 'merge-sort.sort',
      input: { depth: 1 },
      captions: {
        '0': 'We will merge sort these 8 items, but split them only once. The two halves are treated as already sorted.',
      },
    },
    {
      kind: 'say',
      caption:
        'Compare the front items of the two halves, and move the smaller one up. Each step places one item, so merging takes **O(n)** time.',
    },

    { kind: 'chapter', chapterId: 'levels' },
    {
      kind: 'setup',
      structure: 'merge-sort',
      input: { values: ['38', '27', '43', '3', '9', '82', '10', '15'] },
    },
    {
      kind: 'say',
      caption:
        'Now let’s sort the whole array. Count the rows. The pieces have 8 items, then 4, then 2, then 1.',
    },
    { kind: 'trace', operation: 'merge-sort.sort' },
    {
      kind: 'say',
      caption:
        'Halving 8 down to 1 takes 3 levels, which is **log₂ n**. Each level merges all n items once, so each level costs O(n) time.',
    },
    {
      kind: 'say',
      caption:
        'So merge sort takes **O(n log n)** time. This is true for every input, whether it is sorted, reversed or mixed, because the splits are always the same.',
    },

    { kind: 'chapter', chapterId: 'extra-space' },
    {
      kind: 'say',
      caption:
        'Those rows are real memory. A merge copies its two halves out, and then writes them back in sorted order.',
    },
    {
      kind: 'say',
      caption:
        'This extra memory is called a buffer, and it holds up to n items. So merge sort needs **O(n)** extra space, unlike the simpler sorts.',
    },
    {
      kind: 'say',
      caption:
        'Quick sort and heap sort do not need this extra space, because they sort in place. Linked lists can also be merged without a buffer.',
    },

    { kind: 'chapter', chapterId: 'stability' },
    { kind: 'setup', structure: 'merge-sort', input: { values: ['5a', '3', '5b', '1'] } },
    {
      kind: 'say',
      caption:
        'This array has two equal 5s, labelled **a** and **b**. Will a still come before b after sorting?',
    },
    { kind: 'trace', operation: 'merge-sort.sort' },
    {
      kind: 'say',
      caption:
        'When two items are equal, the merge takes the one from the **left** half first. So a stays before b, which means merge sort is **stable**.',
    },
    {
      kind: 'say',
      caption:
        'Merge sort is stable and always O(n log n), so it is widely used. Timsort, the sort used in Python and Java, is built on merging. You can try it yourself in the **Sandbox**.',
    },
  ],
};
