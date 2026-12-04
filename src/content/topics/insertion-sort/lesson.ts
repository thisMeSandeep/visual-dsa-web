import type { LessonRecipe } from '../../schema';

/**
 * The Insertion Sort lesson (ALGORITHM-CATALOG A4). The first three chapters sort one array a
 * key at a time: the key lifts out above the row, bigger items shift right under it, and it
 * drops into the gap.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'insertion-sort',
  segments: [
    { kind: 'chapter', chapterId: 'playing-cards' },
    {
      kind: 'setup',
      structure: 'insertion-sort',
      input: { values: ['7', '3', '5', '2', '9', '4'] },
    },
    {
      kind: 'say',
      caption:
        'Think about how you sort a hand of playing cards. You pick up the next card and slide it into the right place among the cards you are already holding.',
    },
    {
      kind: 'say',
      caption:
        '**Insertion sort** works the same way. The left part of the array is the sorted part. At the start, it holds only the first item, and a single item is always sorted.',
    },
    { kind: 'trace', operation: 'insertion-sort.pass' },
    {
      kind: 'say',
      caption:
        'The sorted part now holds 3 and 7. Each round adds one more item to it. That item is called the **key**.',
    },

    { kind: 'chapter', chapterId: 'shift-right' },
    {
      kind: 'say',
      caption:
        'The next key is 5. Every item in the sorted part that is **bigger** than 5 shifts one place to the right.',
    },
    { kind: 'trace', operation: 'insertion-sort.pass', input: { from: 1 } },
    {
      kind: 'say',
      caption:
        'Each shift moves the gap one place further to the left. The key waits above the array until the gap is in the right place.',
    },

    { kind: 'chapter', chapterId: 'insert-key' },
    {
      kind: 'say',
      caption: 'The key 2 is smaller than every item so far. Watch it go all the way to the front.',
    },
    { kind: 'trace', operation: 'insertion-sort.pass', input: { from: 2 } },
    {
      kind: 'say',
      caption:
        'The key stops at the first item that is not bigger than it, or at the front of the array. Each shift is a single write, not a full swap.',
    },
    { kind: 'trace', operation: 'insertion-sort.sort', input: { from: 3 } },
    {
      kind: 'say',
      caption:
        '9 stayed where it was, because nothing before it was bigger. 4 had to shift three items. Insertion sort is also **stable**, because equal items never pass each other.',
    },

    { kind: 'chapter', chapterId: 'nearly-sorted' },
    {
      kind: 'setup',
      structure: 'insertion-sort',
      input: { values: ['1', '2', '4', '3', '5', '6', '8', '7'] },
    },
    {
      kind: 'say',
      caption:
        'When the input is **nearly sorted**, most keys are already in the right place. Each of them needs only one comparison, and then it stays where it is.',
    },
    { kind: 'trace', operation: 'insertion-sort.sort' },
    {
      kind: 'say',
      caption:
        'Sorting these 8 items took 9 comparisons and 2 shifts. On input that is already sorted, it takes only n − 1 comparisons, so the best case is **O(n)**.',
    },
    {
      kind: 'say',
      caption:
        'Reversed input is the worst case. Every key has to shift all the way to the front, which makes n(n − 1) ÷ 2 shifts in total. So the worst case is **O(n²)**.',
    },

    { kind: 'chapter', chapterId: 'hybrid-sorts' },
    {
      kind: 'say',
      caption:
        'On small arrays, insertion sort is often faster than more advanced sorts. Its loop is very simple, while the advanced sorts do more extra work for each item.',
    },
    {
      kind: 'say',
      caption:
        'Because of this, fast sorting algorithms such as **Timsort** (used in Python) and **introsort** (used in C++) use insertion sort for short sections of the array.',
    },
    {
      kind: 'say',
      caption:
        'Insertion sort is stable and sorts in place, using only **O(1)** extra space. It can also sort items one by one as they arrive.',
    },
    {
      kind: 'say',
      caption: 'Try reversed, sorted and nearly sorted numbers in the **Sandbox**.',
    },
  ],
};
