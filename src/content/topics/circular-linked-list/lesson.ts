import type { LessonRecipe } from '../../schema';

/**
 * The Circular Linked List lesson (ALGORITHM-CATALOG L4). The loop from the last node back to
 * the head is drawn round the outside of the row; every change at an end re-aims it. The last
 * chapter takes turns round a circle of names.
 */
// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'circular-linked-list',
  segments: [
    { kind: 'chapter', chapterId: 'last-to-head' },
    { kind: 'setup', structure: 'circular-list', input: { values: ['12', '7', '30'] } },
    {
      kind: 'say',
      caption:
        'A **circular linked list** has no end. The last node’s next pointer points back to the **head** instead of to null.',
    },
    {
      kind: 'say',
      caption:
        'The list keeps a **tail** pointer. Because tail.next is the head, this one pointer is enough to reach both ends of the list.',
    },

    { kind: 'chapter', chapterId: 'traversal' },
    {
      kind: 'say',
      caption:
        'If a walk through this list waited for null, it would go round forever, because there is no null. Instead, the walk stops when it gets back to the head.',
    },
    { kind: 'trace', operation: 'circular-list.traverse' },
    {
      kind: 'say',
      caption:
        'You can start a walk from any node. Just keep walking until you are back at the node where you began.',
    },

    { kind: 'chapter', chapterId: 'insert-delete' },
    { kind: 'trace', operation: 'circular-list.insertHead', input: { value: '4' } },
    { kind: 'trace', operation: 'circular-list.insertTail', input: { value: '9' } },
    {
      kind: 'say',
      caption:
        'Adding at either end takes **O(1)** time. In both cases, the new node goes in between the tail and the head.',
    },
    { kind: 'trace', operation: 'circular-list.delete', input: { value: '4' } },
    {
      kind: 'say',
      caption:
        'Every change at either end also updates the tail’s next pointer. This keeps the circle closed.',
    },

    { kind: 'chapter', chapterId: 'round-robin' },
    {
      kind: 'setup',
      structure: 'circular-list',
      input: { values: ['Sam', 'Kat', 'Leo', 'Mia'] },
    },
    {
      kind: 'say',
      caption:
        'In **round-robin** scheduling, everyone takes a turn in order, and then the order starts again from the beginning. A circular list fits this pattern exactly.',
    },
    { kind: 'trace', operation: 'circular-list.rotate' },
    { kind: 'trace', operation: 'circular-list.rotate' },
    { kind: 'trace', operation: 'circular-list.rotate' },
    {
      kind: 'say',
      caption:
        'Moving to the next turn only changes two pointers, so it takes **O(1)** time. Operating systems use this method to share the processor between programs.',
    },
  ],
};
