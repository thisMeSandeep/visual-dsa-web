import type { LessonRecipe } from '../../schema';

/**
 * The Binary Search lesson (ALGORITHM-CATALOG A1). Every chapter runs the real search on the
 * array renderer: mid points down at the item being checked, low and high mark the range from
 * below, and the half thrown away fades.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'binary-search',
  segments: [
    { kind: 'chapter', chapterId: 'sorted-input' },
    {
      kind: 'setup',
      structure: 'sorted-array',
      input: { values: ['3', '8', '12', '17', '23', '31', '42', '56'] },
    },
    {
      kind: 'say',
      caption:
        '**Binary search** finds a value in a **sorted** array. At each step, it rules out half of the items that are left.',
    },
    {
      kind: 'say',
      caption:
        'Sorted means the items go from smallest to largest. So if you pick any item, everything to its left is smaller, and everything to its right is bigger.',
    },
    {
      kind: 'setup',
      structure: 'sorted-array',
      input: { values: ['23', '8', '42', '17', '5', '31', '12', '3'] },
    },
    {
      kind: 'say',
      caption:
        'This array is not sorted. Watch what happens when binary search looks for **5** in it anyway.',
    },
    { kind: 'trace', operation: 'sorted-array.binarySearch', input: { value: '5' } },
    {
      kind: 'say',
      caption:
        '5 was at index 4 the whole time, but binary search missed it. When the array is not sorted, the half that gets ruled out might contain the answer.',
    },

    { kind: 'chapter', chapterId: 'pointers' },
    {
      kind: 'setup',
      structure: 'sorted-array',
      input: { values: ['3', '8', '12', '17', '23', '31', '42', '56'] },
    },
    {
      kind: 'say',
      caption:
        'Two pointers mark the part of the array that is still worth searching. **low** marks its start, and **high** marks its end.',
    },
    {
      kind: 'say',
      caption:
        'Each step checks the item in the middle, called **mid**. One comparison tells us which half could contain the target.',
    },
    { kind: 'trace', operation: 'sorted-array.binarySearch', input: { value: '42' } },
    {
      kind: 'say',
      caption:
        'It found the value in 3 checks. It never had to look at the five items it ruled out.',
    },

    { kind: 'chapter', chapterId: 'halving' },
    {
      kind: 'setup',
      structure: 'sorted-array',
      input: {
        values: ['2', '5', '8', '12', '16', '23', '38', '45', '56', '67', '72', '91'],
      },
    },
    {
      kind: 'say',
      caption:
        'Each check cuts the remaining items in half. 12 items become 6, then 3, then 1. Now let’s find **91**, the last item.',
    },
    { kind: 'trace', operation: 'sorted-array.binarySearch', input: { value: '91' } },
    {
      kind: 'say',
      caption:
        'It found 91 in 4 checks. A **linear search** would have checked all 12 items to reach it.',
    },
    {
      kind: 'say',
      caption:
        'Doubling the number of items adds only one more check. A million sorted items need only about 20 checks. This is **O(log n)** time.',
    },
    {
      kind: 'say',
      caption:
        'Binary search only stores low, mid and high, no matter how big the array is. So it uses only **O(1)** extra space.',
    },

    { kind: 'chapter', chapterId: 'not-found' },
    {
      kind: 'say',
      caption: 'What if the value isn’t there? Look for **50** in the same array.',
    },
    { kind: 'trace', operation: 'sorted-array.binarySearch', input: { value: '50' } },
    {
      kind: 'say',
      caption:
        'The range shrank until nothing was left, so 50 is not in the array. **low** stopped at index 8, which is where 50 would go to keep the array sorted.',
    },
    {
      kind: 'say',
      caption:
        'A search that fails takes about the same few checks as one that succeeds. It is still **O(log n)**.',
    },

    { kind: 'chapter', chapterId: 'variants' },
    {
      kind: 'setup',
      structure: 'sorted-array',
      input: { values: ['2', '5', '7', '7', '7', '7', '9', '12'] },
    },
    {
      kind: 'say',
      caption:
        'When the array has **duplicates**, plain binary search stops at whichever 7 it happens to land on first.',
    },
    { kind: 'trace', operation: 'sorted-array.binarySearch', input: { value: '7' } },
    {
      kind: 'say',
      caption:
        'To find the **first** 7, don’t stop when you find a match. Remember where it is, and keep searching to its left.',
    },
    { kind: 'trace', operation: 'sorted-array.findFirst', input: { value: '7' } },
    {
      kind: 'say',
      caption:
        'To find the **last** 7, remember each match and keep searching to its right instead.',
    },
    { kind: 'trace', operation: 'sorted-array.findLast', input: { value: '7' } },
    {
      kind: 'say',
      caption:
        'The first 7 is at index 2 and the last is at index 5. So there are 5 − 2 + 1 = 4 sevens, and we counted them in **O(log n)** time.',
    },
    {
      kind: 'say',
      caption:
        'To sum up, binary search needs sorted input. It checks the middle item and keeps only the half that could contain the target. You can try your own searches in the **Sandbox**.',
    },
  ],
};
