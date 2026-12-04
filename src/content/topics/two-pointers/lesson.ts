import type { LessonRecipe } from '../../schema';

/** The Two Pointers lesson (ALGORITHM-CATALOG A9): three classics, then when to use it. */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'two-pointers',
  segments: [
    { kind: 'chapter', chapterId: 'both-ends' },
    {
      kind: 'setup',
      structure: 'two-pointers',
      input: { values: ['1', '2', '3', '4', '5', '6'] },
    },
    {
      kind: 'say',
      caption:
        'The **two pointers** pattern moves through an array using two indices at the same time. This lets one pass through the array do more work.',
    },
    {
      kind: 'say',
      caption:
        'One common way is to start one pointer at each end and move them towards each other. Reversing an array is the simplest example.',
    },
    { kind: 'trace', operation: 'two-pointers.reverse' },
    {
      kind: 'say',
      caption:
        'Each swap moved both pointers one step inwards. Reversing takes n ÷ 2 swaps, which is **O(n)** time. It needs no second array, so it uses **O(1)** space.',
    },

    { kind: 'chapter', chapterId: 'pair-sum' },
    {
      kind: 'setup',
      structure: 'two-pointers',
      input: { values: ['1', '3', '4', '6', '8', '11'] },
    },
    {
      kind: 'say',
      caption:
        'Which two items add up to **10**? Trying every possible pair takes **O(n²)** time. If the array is sorted, there is a quicker way.',
    },
    { kind: 'trace', operation: 'two-pointers.pairSum', input: { value: '10' } },
    {
      kind: 'say',
      caption:
        'Each step ruled out one item for good. So the search takes at most n − 1 checks, which is **O(n)** time.',
    },
    {
      kind: 'say',
      caption:
        'This works because the array is **sorted**. Moving the left pointer to the right can only make the sum bigger, and moving the right pointer to the left can only make it smaller.',
    },

    { kind: 'chapter', chapterId: 'remove-duplicates' },
    {
      kind: 'setup',
      structure: 'two-pointers',
      input: { values: ['1', '1', '2', '3', '3', '3', '4', '5', '5'] },
    },
    {
      kind: 'say',
      caption:
        'The two pointers can also move at different speeds. Here, **read** checks every item, but **write** only moves forward when an item should be kept.',
    },
    { kind: 'trace', operation: 'two-pointers.removeDuplicates' },
    {
      kind: 'say',
      caption:
        'In one pass, the unique values were packed together at the front of the array. No second array was needed, so this takes **O(n)** time and **O(1)** space.',
    },

    { kind: 'chapter', chapterId: 'when-it-applies' },
    {
      kind: 'say',
      caption:
        'Use two pointers when the data is **sorted**, or when the work naturally moves from both ends towards the middle.',
    },
    {
      kind: 'say',
      caption:
        'Common uses include finding pairs with a given sum, reversing an array, removing repeats, merging sorted lists and checking whether a word is a palindrome.',
    },
    {
      kind: 'say',
      caption:
        'If the simple solution checks every pair, it takes O(n²) time. With sorted data and two pointers, you can often reduce this to **O(n)**.',
    },
    { kind: 'say', caption: 'Try your own arrays and targets in the **Sandbox**.' },
  ],
};
