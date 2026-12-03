import type { Quiz } from '../../schema';

/** Circular Linked List quiz (ALGORITHM-CATALOG L4). Each links to its chapter. */
export const quiz = {
  topicId: 'circular-linked-list',
  questions: [
    {
      id: 'last-next',
      kind: 'true-false',
      prompt: 'In a circular linked list, the last node’s next is null.',
      answer: false,
      explanation:
        'It points back at the head. There’s no null anywhere in a non-empty circular list.',
      chapterId: 'last-to-head',
    },
    {
      id: 'tail-next',
      kind: 'multiple-choice',
      prompt: 'If a circular list keeps only a tail pointer, how do you reach the head?',
      options: [
        { id: 'next', text: 'tail.next' },
        { id: 'walk', text: 'Walk from the tail until null' },
        { id: 'prev', text: 'tail.prev' },
        { id: 'cannot', text: 'You can’t' },
      ],
      answer: 'next',
      explanation: 'The tail’s next is always the head, so one pointer reaches both ends in O(1).',
      chapterId: 'last-to-head',
    },
    {
      id: 'stop',
      kind: 'multiple-choice',
      prompt: 'When should a traversal of a circular list stop?',
      options: [
        { id: 'back', text: 'When it gets back to the node it started at' },
        { id: 'null', text: 'When it reaches null' },
        { id: 'tail', text: 'When it reaches the tail’s next’s next' },
        { id: 'never', text: 'Never: it goes round forever' },
      ],
      answer: 'back',
      explanation:
        'There’s no null to stop at. Stop on returning to the start, or it loops forever.',
      chapterId: 'traversal',
    },
    {
      id: 'single',
      kind: 'multiple-choice',
      prompt: 'In a circular list with one node, what does that node’s next point to?',
      options: [
        { id: 'itself', text: 'Itself' },
        { id: 'null', text: 'null' },
        { id: 'head', text: 'A separate head node' },
        { id: 'nothing', text: 'It has no next' },
      ],
      answer: 'itself',
      explanation: 'It’s both the head and the tail, so the tail’s next (the head) is itself.',
      chapterId: 'insert-delete',
    },
    {
      id: 'insert-head-cost',
      kind: 'complexity',
      prompt: 'With a tail pointer, how long does inserting at the head take?',
      options: [
        { id: 'constant', text: 'O(1)' },
        { id: 'log', text: 'O(log n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'quadratic', text: 'O(n²)' },
      ],
      answer: 'constant',
      explanation:
        'Point the new node at the head, point the tail at the new node, move head. Three writes.',
      chapterId: 'insert-delete',
    },
    {
      id: 'delete-head',
      kind: 'multiple-choice',
      prompt: 'Deleting the head, which pointer must change besides head itself?',
      options: [
        { id: 'tail-next', text: 'The tail’s next' },
        { id: 'head-next', text: 'The old head’s next' },
        { id: 'tail', text: 'The tail pointer' },
        { id: 'none', text: 'None' },
      ],
      answer: 'tail-next',
      explanation:
        'The tail pointed at the old head. It must point at the new head to close the circle.',
      chapterId: 'insert-delete',
    },
    {
      id: 'search-cost',
      kind: 'complexity',
      prompt: 'How long does searching a circular list of n nodes take?',
      options: [
        { id: 'constant', text: 'O(1)' },
        { id: 'log', text: 'O(log n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'quadratic', text: 'O(n²)' },
      ],
      answer: 'linear',
      explanation:
        'Like any linked list: check each node once, going round until you’re back at the head.',
      chapterId: 'traversal',
    },
    {
      id: 'round-robin',
      kind: 'multiple-choice',
      prompt: 'Sam, Kat and Leo take turns. After 4 turns starting with Sam, whose turn is next?',
      options: [
        { id: 'kat', text: 'Kat' },
        { id: 'sam', text: 'Sam' },
        { id: 'leo', text: 'Leo' },
        { id: 'nobody', text: 'Nobody: the list ran out' },
      ],
      answer: 'kat',
      explanation: 'Sam, Kat, Leo, Sam: the circle has come round once, so it’s Kat again next.',
      chapterId: 'round-robin',
    },
    {
      id: 'turn-cost',
      kind: 'complexity',
      prompt: 'How long does moving to the next turn take?',
      options: [
        { id: 'constant', text: 'O(1)' },
        { id: 'log', text: 'O(log n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'quadratic', text: 'O(n²)' },
      ],
      answer: 'constant',
      explanation: 'Just two pointers move: tail to the old head, head to the next node.',
      chapterId: 'round-robin',
    },
  ],
} satisfies Quiz;
