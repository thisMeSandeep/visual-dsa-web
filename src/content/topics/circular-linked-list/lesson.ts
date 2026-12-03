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
        'A **circular linked list** has no end: the last node’s next points back at the **head**, not at null.',
    },
    {
      kind: 'say',
      caption:
        'It keeps a **tail** pointer too. Since tail.next is the head, one pointer is enough to reach both ends.',
    },

    { kind: 'chapter', chapterId: 'traversal' },
    {
      kind: 'say',
      caption:
        'A walk that waits for null would go round forever. So stop when you get back to the head.',
    },
    { kind: 'trace', operation: 'circular-list.traverse' },
    {
      kind: 'say',
      caption: 'Any node works as a starting point: walk until you’re back where you began.',
    },

    { kind: 'chapter', chapterId: 'insert-delete' },
    { kind: 'trace', operation: 'circular-list.insertHead', input: { value: '4' } },
    { kind: 'trace', operation: 'circular-list.insertTail', input: { value: '9' } },
    {
      kind: 'say',
      caption:
        'Both ends cost **O(1)**: the new node goes between the tail and the head either way.',
    },
    { kind: 'trace', operation: 'circular-list.delete', input: { value: '4' } },
    {
      kind: 'say',
      caption: 'Every change at an end also re-aims the tail’s next, so the circle stays closed.',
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
        '**Round-robin**: everyone takes a turn, in order, again and again. A circle is exactly that shape.',
    },
    { kind: 'trace', operation: 'circular-list.rotate' },
    { kind: 'trace', operation: 'circular-list.rotate' },
    { kind: 'trace', operation: 'circular-list.rotate' },
    {
      kind: 'say',
      caption:
        'Each turn moves two pointers, nothing else: **O(1)**. Operating systems share the processor this way.',
    },
  ],
};
