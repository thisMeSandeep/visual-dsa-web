import type { LessonRecipe } from '../../schema';

/**
 * The Selection Sort lesson (ALGORITHM-CATALOG A3). The first three chapters sort one array,
 * a round at a time; the last uses tagged equal values (5a, 5b) to show it isn't stable.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'selection-sort',
  segments: [
    { kind: 'chapter', chapterId: 'find-minimum' },
    {
      kind: 'setup',
      structure: 'selection-sort',
      input: { values: ['29', '10', '14', '37', '13'] },
    },
    {
      kind: 'say',
      caption:
        '**Selection sort** builds the sorted array from the front. It finds the smallest item first, then the next smallest, and so on.',
    },
    {
      kind: 'say',
      caption:
        'To fill index **i**, the pointer **j** checks each item after it, and **min** remembers the smallest item found so far.',
    },
    { kind: 'trace', operation: 'selection-sort.pass' },

    { kind: 'chapter', chapterId: 'swap-into-place' },
    {
      kind: 'say',
      caption:
        'One swap put 10, the smallest item, at index 0. This is its final place, and it never moves again.',
    },
    {
      kind: 'say',
      caption:
        'Now we repeat the same steps for the rest of the array, starting from index 1. Which item is the smallest there?',
    },
    { kind: 'trace', operation: 'selection-sort.pass', input: { from: 1 } },
    {
      kind: 'say',
      caption:
        'That swap moved 29 a long way. It jumped from index 1 to index 4, straight past the items in between.',
    },

    { kind: 'chapter', chapterId: 'sorted-prefix' },
    {
      kind: 'say',
      caption:
        'The sorted part at the front, called the **sorted prefix**, grows by one item each round. Let’s finish sorting the array.',
    },
    { kind: 'trace', operation: 'selection-sort.sort', input: { from: 2 } },
    {
      kind: 'say',
      caption:
        'Round 1 made 4 comparisons, and the next rounds made 3, 2 and 1. In total that is n(n − 1) ÷ 2 comparisons, so selection sort is **O(n²)**.',
    },
    {
      kind: 'say',
      caption:
        'It makes all of those comparisons even when the array is already sorted, because it has no way to stop early.',
    },
    {
      kind: 'say',
      caption:
        'However, it makes at most n − 1 swaps, which is **O(n)**. This is useful when moving items costs much more than comparing them.',
    },

    { kind: 'chapter', chapterId: 'not-stable' },
    {
      kind: 'setup',
      structure: 'selection-sort',
      input: { values: ['5a', '3', '5b', '1'] },
    },
    {
      kind: 'say',
      caption:
        'This array has two equal 5s, labelled **a** and **b**. A **stable** sort keeps equal values in their original order, so a should stay before b.',
    },
    { kind: 'trace', operation: 'selection-sort.sort' },
    {
      kind: 'say',
      caption:
        'The first swap moved 5a past 5b to the end. Now b comes before a, so selection sort is **not stable**.',
    },
    {
      kind: 'say',
      caption:
        'This matters when you sort by one thing and then by another, such as sorting people by name and then by age.',
    },
    {
      kind: 'say',
      caption:
        'Selection sort sorts in place, using only **O(1)** extra space. You can try your own numbers in the **Sandbox**.',
    },
  ],
};
