import type { LessonRecipe } from '../../schema';

/**
 * The Singly Linked List lesson (ALGORITHM-CATALOG L2). Every chapter runs the real list: the
 * tail chapter runs the same insert with and without a tail pointer so the walk shows, and the
 * last chapter reverses a list with prev, cur and next.
 */
// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'singly-linked-list',
  segments: [
    { kind: 'chapter', chapterId: 'nodes-and-pointers' },
    { kind: 'setup', structure: 'linked-list', input: { values: ['12', '7', '30'] } },
    {
      kind: 'say',
      caption:
        'A **linked list** is a chain of **nodes**. Each node holds a value and a **next** pointer, which points to the node after it.',
    },
    {
      kind: 'say',
      caption:
        'Unlike the slots of an array, the nodes can be anywhere in memory. Only the pointers keep them in order.',
    },
    {
      kind: 'say',
      caption: 'The last node’s next pointer is **null**, which means nothing comes after it.',
    },

    { kind: 'chapter', chapterId: 'head-and-tail' },
    {
      kind: 'say',
      caption:
        'The list itself only remembers where it starts, using the **head** pointer. If you lose the head pointer, you can no longer reach any of the nodes.',
    },
    {
      kind: 'setup',
      structure: 'linked-list',
      input: { values: ['12', '7', '30'], tail: true },
    },
    {
      kind: 'say',
      caption:
        'Many lists also keep a **tail** pointer to the last node, so they can reach the end at once.',
    },

    { kind: 'chapter', chapterId: 'traversal' },
    { kind: 'setup', structure: 'linked-list', input: { values: ['12', '7', '30', '5'] } },
    {
      kind: 'say',
      caption:
        'A linked list has no indices. To visit every node, start a pointer called **cur** at the head, and keep following **next** until it becomes null.',
    },
    { kind: 'trace', operation: 'linked-list.traverse' },
    {
      kind: 'say',
      caption:
        'To reach the 4th node, you must go through the first 3 nodes. So getting to position i takes **O(n)** time, not O(1) time as it does in an array.',
    },

    { kind: 'chapter', chapterId: 'insert-head' },
    { kind: 'trace', operation: 'linked-list.insertHead', input: { value: '4' } },
    {
      kind: 'say',
      caption:
        'Adding a node at the head never touches the rest of the list, no matter how long the list is.',
    },

    { kind: 'chapter', chapterId: 'insert-tail' },
    {
      kind: 'say',
      caption:
        'Adding at the tail is different. This list does not keep a tail pointer, so it must walk to the end first.',
    },
    { kind: 'trace', operation: 'linked-list.insertTail', input: { value: '9' } },
    {
      kind: 'setup',
      structure: 'linked-list',
      input: { values: ['4', '12', '7', '30', '5'], tail: true },
    },
    {
      kind: 'say',
      caption:
        'This list does keep a **tail** pointer. Watch how much quicker adding at the tail is now.',
    },
    { kind: 'trace', operation: 'linked-list.insertTail', input: { value: '9' } },
    {
      kind: 'say',
      caption:
        'To insert a node in the middle, first find the node it should go after. Then link the new node in after it.',
    },
    {
      kind: 'trace',
      operation: 'linked-list.insertAfter',
      input: { target: '7', value: '21' },
    },
    {
      kind: 'say',
      caption:
        'Only two pointers changed, and no items had to shift, as they would in an array. The slow part was finding the node 7.',
    },

    { kind: 'chapter', chapterId: 'delete' },
    {
      kind: 'setup',
      structure: 'linked-list',
      input: { values: ['4', '12', '7', '30'], tail: true },
    },
    {
      kind: 'say',
      caption:
        'To delete a node, you need to find it and also the node **before** it. That earlier node’s next pointer is the one that changes.',
    },
    { kind: 'trace', operation: 'linked-list.delete', input: { value: '7' } },
    { kind: 'trace', operation: 'linked-list.delete', input: { value: '4' } },
    {
      kind: 'say',
      caption:
        'Deleting the head takes **O(1)** time. Anywhere else, finding the node takes O(n) time, but changing the pointers takes only O(1) time.',
    },

    { kind: 'chapter', chapterId: 'search' },
    { kind: 'setup', structure: 'linked-list', input: { values: ['12', '7', '30', '5'] } },
    { kind: 'trace', operation: 'linked-list.search', input: { value: '30' } },
    { kind: 'trace', operation: 'linked-list.search', input: { value: '8' } },
    {
      kind: 'say',
      caption:
        'Search checks the nodes one by one, so it takes **O(n)** time. A linked list cannot jump straight to its middle node, so binary search does not work on it.',
    },

    { kind: 'chapter', chapterId: 'reverse' },
    { kind: 'setup', structure: 'linked-list', input: { values: ['1', '2', '3', '4'] } },
    {
      kind: 'say',
      caption:
        'Here is a common interview question: reverse the list in place. The solution uses three pointers, called **prev**, **cur** and **next**.',
    },
    { kind: 'trace', operation: 'linked-list.reverse' },
    {
      kind: 'say',
      caption:
        'The algorithm walks the list once and flips one arrow at each node. It takes **O(n)** time and only **O(1)** extra space.',
    },
  ],
};
