import type { LessonRecipe } from '../../schema';

/**
 * The Two Pointers lesson (ALGORITHM-CATALOG A9), in the pattern shape (docs/patterns.md §2.1):
 * the clues that point to it, three classics, then the template and its pitfalls.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'two-pointers',
  segments: [
    { kind: 'chapter', chapterId: 'spot-it' },
    {
      kind: 'setup',
      structure: 'two-pointers',
      input: { values: ['1', '3', '4', '6', '8', '11'] },
    },
    {
      kind: 'say',
      caption:
        'Interview questions rarely name the pattern they need. The clues are in the wording, so learn to **spot** them first.',
    },
    {
      kind: 'say',
      caption:
        'Think **two pointers** when the input is **sorted**, when you need a **pair** that meets a target, when the work must happen **in place**, or when you compare items **from both ends**.',
    },
    {
      kind: 'say',
      caption:
        'The slow way checks every pair with two nested loops. These 6 items make 15 pairs, and n items make about n² ÷ 2, which is **O(n²)** time.',
    },
    {
      kind: 'say',
      caption:
        'Two pointers do the same job in one pass, **O(n)**, because each step rules out at least one item for good. The next chapters show how.',
    },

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
        'Every two-pointer solution has the same shape: **place** the pointers, **loop** while they haven’t crossed, **check** the items they point at, then **move** at least one pointer.',
    },
    {
      kind: 'say',
      caption:
        'Only the check and the move change from problem to problem. For pair sum: too small moves left in, too big moves right in, a match stops.',
    },
    {
      kind: 'say',
      caption:
        'Watch for two mistakes in pair sum. It needs **sorted** input, so sort first if it isn’t, which adds O(n log n). And loop while left < right, or an item pairs with itself.',
    },
    {
      kind: 'say',
      caption:
        'In every version, each pass of the loop must move at least one pointer. If it doesn’t, the loop never ends.',
    },
    { kind: 'say', caption: 'Try your own arrays and targets in the **Sandbox**.' },
  ],
};
