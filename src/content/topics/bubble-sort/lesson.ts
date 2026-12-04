import type { LessonRecipe } from '../../schema';

/**
 * The Bubble Sort lesson (ALGORITHM-CATALOG A2). Chapters 2 and 3 share one array: one pass
 * first, then the passes after it.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'bubble-sort',
  segments: [
    { kind: 'chapter', chapterId: 'compare-and-swap' },
    { kind: 'setup', structure: 'bubble-sort', input: { values: ['8', '3'] } },
    {
      kind: 'say',
      caption:
        '**Bubble sort** puts an array in order by comparing just two neighbouring items at a time.',
    },
    {
      kind: 'say',
      caption:
        'If the left one is bigger, the pair is in the wrong order, so they **swap** places.',
    },
    { kind: 'trace', operation: 'bubble-sort.sort' },
    {
      kind: 'say',
      caption:
        'For a longer array, do this for every pair, from left to right. Going through the whole array once like this is called a **pass**.',
    },

    { kind: 'chapter', chapterId: 'one-pass' },
    { kind: 'setup', structure: 'bubble-sort', input: { values: ['5', '2', '6', '3', '8', '1'] } },
    {
      kind: 'say',
      caption: 'Watch one pass. **j** marks the left item of the pair being compared.',
    },
    { kind: 'trace', operation: 'bubble-sort.pass' },
    {
      kind: 'say',
      caption:
        'Each swap moved the bigger of the two values one step to the right. Once the pass reached 8, 8 kept moving. By the end of a pass, the biggest value always reaches the end.',
    },
    {
      kind: 'say',
      caption:
        'The biggest value rises to the end like a bubble rising to the top of water. That is where the name comes from.',
    },

    { kind: 'chapter', chapterId: 'sorted-tail' },
    {
      kind: 'say',
      caption:
        '8 is now in its final place. The sorted part at the end, called the **sorted tail**, never needs to be checked again.',
    },
    { kind: 'trace', operation: 'bubble-sort.sort', input: { from: 1 } },
    {
      kind: 'say',
      caption:
        'Each pass put one more value in its final place, and checked one fewer pair than the pass before. 6 items took 5 passes, which is n − 1.',
    },
    {
      kind: 'say',
      caption:
        '1 started at the end, and it could only move one place to the left in each pass. That is why the sort needed every pass.',
    },

    { kind: 'chapter', chapterId: 'early-exit' },
    {
      kind: 'setup',
      structure: 'bubble-sort',
      input: { values: ['1', '2', '4', '3', '5', '6'] },
    },
    {
      kind: 'say',
      caption:
        'If a whole pass makes **no swaps**, every pair is already in order. This means the array is sorted, so we can stop early.',
    },
    { kind: 'trace', operation: 'bubble-sort.sort' },
    {
      kind: 'say',
      caption:
        'This array was nearly sorted, so the sort stopped after 2 passes instead of 5. A **swapped** flag records whether a pass made any swaps.',
    },
    {
      kind: 'say',
      caption:
        'If the input is already sorted, one pass of n − 1 comparisons is enough. So the **best case** is **O(n)**.',
    },

    { kind: 'chapter', chapterId: 'complexity' },
    {
      kind: 'setup',
      structure: 'bubble-sort',
      input: { values: ['6', '5', '4', '3', '2', '1'] },
    },
    {
      kind: 'say',
      caption: 'The worst case is reversed input. Here, every single comparison ends in a swap.',
    },
    { kind: 'trace', operation: 'bubble-sort.sort' },
    {
      kind: 'say',
      caption:
        'The passes made 5, 4, 3, 2 and 1 comparisons, which is 15 in total. For n items, the total is n(n − 1) ÷ 2, which is about n²/2.',
    },
    {
      kind: 'say',
      caption:
        'So bubble sort is **O(n²)**. If you double the number of items, the work goes up about four times.',
    },
    {
      kind: 'say',
      caption:
        'Bubble sort sorts in place, using only **O(1)** extra space. Equal neighbours are never swapped, so it is also **stable**, which means equal values keep their original order.',
    },
    {
      kind: 'say',
      caption:
        'Bubble sort is simple, but it is slow on big arrays. You can try your own numbers in the **Sandbox**.',
    },
  ],
};
