import type { LessonRecipe } from '../../schema';

/**
 * The Doubly Linked List lesson (ALGORITHM-CATALOG L3). One list runs through the lesson: both
 * ends, inserting before a node, deleting a known node, then walking it backwards.
 */
// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'doubly-linked-list',
  segments: [
    { kind: 'chapter', chapterId: 'prev-pointers' },
    {
      kind: 'setup',
      structure: 'linked-list',
      input: { values: ['12', '7', '30'], kind: 'doubly' },
    },
    {
      kind: 'say',
      caption:
        'In a **doubly linked list**, each node also has a **prev** pointer, which points back to the node before it.',
    },
    {
      kind: 'say',
      caption:
        'So the arrows go both ways. The **next** arrows run along the top, and the **prev** arrows run underneath. The list keeps a pointer to both the **head** and the **tail**.',
    },

    { kind: 'chapter', chapterId: 'insert-ends' },
    { kind: 'trace', operation: 'linked-list.insertHead', input: { value: '4' } },
    { kind: 'trace', operation: 'linked-list.insertTail', input: { value: '9' } },
    {
      kind: 'say',
      caption:
        'Adding or removing at either end takes **O(1)** time. The list has a pointer to each end, and only a few pointers need to change.',
    },
    {
      kind: 'say',
      caption:
        'Because each node has a prev pointer, you can also insert a new node **before** a given node. A singly linked list cannot do this without walking from the head.',
    },
    {
      kind: 'trace',
      operation: 'linked-list.insertBefore',
      input: { target: '30', value: '15' },
    },

    { kind: 'chapter', chapterId: 'delete-node' },
    {
      kind: 'say',
      caption:
        'To delete a node, a singly linked list has to find the node **before** it. In a doubly linked list, every node already knows both of its neighbours.',
    },
    { kind: 'trace', operation: 'linked-list.delete', input: { value: '7' } },
    {
      kind: 'say',
      caption:
        'Once you have the node, removing it takes **O(1)** time. This is very useful when another structure, such as a hash table, gives you the node directly.',
    },

    { kind: 'chapter', chapterId: 'traverse-backwards' },
    {
      kind: 'say',
      caption:
        'To walk the list backwards, start **cur** at the tail and keep following the **prev** pointers.',
    },
    { kind: 'trace', operation: 'linked-list.traverseBackward' },

    { kind: 'chapter', chapterId: 'trade-off' },
    {
      kind: 'say',
      caption:
        'There is a cost. Every node stores two pointers instead of one. This uses more memory, and there are more pointers to keep correct when the list changes.',
    },
    {
      kind: 'say',
      caption:
        'Use a doubly linked list when you need to move backwards, or when you need to delete a node quickly once you have it. A browser’s history is one example.',
    },
  ],
};
