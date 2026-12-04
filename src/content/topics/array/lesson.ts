import type { LessonRecipe } from '../../schema';

/**
 * The Array lesson (ALGORITHM-CATALOG L1). Every chapter runs the real dynamic array: memory
 * addresses in the first two chapters, then search, shifting and growing. The 2D arrays chapter
 * (P1) comes later.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'array',
  segments: [
    { kind: 'chapter', chapterId: 'memory-and-indices' },
    {
      kind: 'setup',
      structure: 'array',
      input: { values: ['23', '8', '42', '17', '5'], addresses: { base: 1000, stride: 4 } },
    },
    {
      kind: 'say',
      caption:
        'An **array** keeps its items side by side in one block of memory, like seats in a row.',
    },
    {
      kind: 'say',
      caption: 'Each slot has an **index**, counting from **0**. The first item is at index 0.',
    },
    {
      kind: 'say',
      caption:
        'Under each index is the slot’s memory **address**, which is its location in memory. Each slot takes 4 bytes, so each address is 4 more than the one before it.',
    },

    { kind: 'chapter', chapterId: 'access' },
    {
      kind: 'say',
      caption:
        'To find the slot at index i, the computer calculates 1000 + 4 × i. It does not need to search for the slot, because one simple calculation gives the address.',
    },
    { kind: 'trace', operation: 'array.get', input: { index: 3 } },
    { kind: 'trace', operation: 'array.set', input: { index: 1, value: '99' } },
    {
      kind: 'say',
      caption:
        'Reading or writing any index takes **O(1)** time, no matter how long the array is. This is called **random access**.',
    },
    { kind: 'trace', operation: 'array.get', input: { index: 7 } },

    { kind: 'chapter', chapterId: 'traversal' },
    { kind: 'setup', structure: 'array', input: { values: ['4', '9', '2', '7'] } },
    {
      kind: 'say',
      caption: '**Traversal** means visiting every item once, from index 0 to the end.',
    },
    { kind: 'trace', operation: 'array.traverse' },

    { kind: 'chapter', chapterId: 'linear-search' },
    {
      kind: 'setup',
      structure: 'array',
      input: { values: ['23', '8', '42', '17', '5'], capacity: 5 },
    },
    {
      kind: 'say',
      caption:
        'Where is 42 in this array? Fast access only works when you already know the index. To find a **value** when you don’t know its index, you have to check the items one by one.',
    },
    { kind: 'trace', operation: 'array.search', input: { value: '42' } },
    { kind: 'trace', operation: 'array.search', input: { value: '50' } },
    {
      kind: 'say',
      caption:
        'This is called **linear search**, and it takes **O(n)** time. If the array is sorted, you can search much faster with binary search.',
    },

    { kind: 'chapter', chapterId: 'insert' },
    {
      kind: 'setup',
      structure: 'array',
      input: { values: ['3', '8', '12', '20'], capacity: 6 },
    },
    { kind: 'trace', operation: 'array.push', input: { value: '25' } },
    {
      kind: 'say',
      caption:
        'Adding an item at the end is easy. But what about adding one in the middle? The items must stay side by side, with no gaps between them.',
    },
    { kind: 'trace', operation: 'array.insert', input: { index: 1, value: '5' } },
    {
      kind: 'say',
      caption:
        'To insert at index 1, every item after it had to move one slot to the right. When you insert near the front, almost every item has to move.',
    },

    { kind: 'chapter', chapterId: 'delete' },
    {
      kind: 'say',
      caption:
        'Deleting works the other way round. The items after the gap shift left to close it.',
    },
    { kind: 'trace', operation: 'array.removeAt', input: { index: 1 } },
    { kind: 'trace', operation: 'array.removeAt', input: { index: 4 } },
    {
      kind: 'say',
      caption:
        'Deleting the last item moves nothing. Deleting the first item moves every other item, so deleting takes **O(n)** time in the worst case.',
    },

    { kind: 'chapter', chapterId: 'dynamic-arrays' },
    {
      kind: 'setup',
      structure: 'array',
      input: { values: ['1', '2', '3', '4'], capacity: 4 },
    },
    {
      kind: 'say',
      caption:
        'All 4 slots are full. A fixed-size array would not accept another item. A **dynamic array** solves this by growing when it is full.',
    },
    { kind: 'trace', operation: 'array.push', input: { value: '5' } },
    { kind: 'trace', operation: 'array.push', input: { value: '6' } },
    {
      kind: 'say',
      caption:
        'That push was quick, because there was already a free slot. The array doubles in size each time it grows, so copying happens less and less often as the array gets bigger.',
    },
    {
      kind: 'say',
      caption:
        'If you spread the cost of copying over all the pushes, each push costs **O(1)** on average. This is called **amortised O(1)** time.',
    },
  ],
};
