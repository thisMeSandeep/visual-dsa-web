import type { Quiz } from '../../schema';

/** Fast & Slow Pointers quiz (docs/patterns.md PT-6). Each question links to its chapter. */
export const quiz = {
  topicId: 'fast-slow-pointers',
  questions: [
    {
      id: 'which-loop',
      kind: 'multiple-choice',
      prompt:
        'Does following next from a list’s head ever come back round? Use O(1) extra memory. Which approach fits best?',
      options: [
        { id: 'fast-slow', text: 'Fast and slow pointers' },
        { id: 'set', text: 'A hash set of nodes seen' },
        { id: 'two-ends', text: 'Two pointers from both ends' },
        { id: 'stack', text: 'A monotonic stack' },
      ],
      answer: 'fast-slow',
      explanation:
        'A set works but takes O(n) memory. Two speeds need O(1): fast either reaches null or laps round to meet slow.',
      chapterId: 'spot-it',
    },
    {
      id: 'which-middle',
      kind: 'multiple-choice',
      prompt:
        'Return the middle node of a singly linked list in one pass, without counting it first. Which approach fits best?',
      options: [
        { id: 'fast-slow', text: 'Fast and slow pointers' },
        { id: 'two-ends', text: 'Two pointers from both ends' },
        { id: 'binary', text: 'Binary search' },
        { id: 'window', text: 'A sliding window' },
      ],
      answer: 'fast-slow',
      explanation:
        'A singly linked list can’t be walked from the end or indexed. When fast reaches the end, slow is halfway.',
      chapterId: 'spot-it',
    },
    {
      id: 'distance',
      kind: 'multiple-choice',
      prompt: 'After 4 rounds, how far has each pointer moved from the head?',
      options: [
        { id: 'right', text: 'slow 4 nodes, fast 8' },
        { id: 'same', text: 'Both 4 nodes' },
        { id: 'plus', text: 'slow 4 nodes, fast 6' },
        { id: 'half', text: 'slow 2 nodes, fast 4' },
      ],
      answer: 'right',
      explanation: 'slow moves one node a round and fast two, so fast is always twice as far.',
      chapterId: 'two-speeds',
    },
    {
      id: 'odd-middle',
      kind: 'multiple-choice',
      prompt: 'The list is 1 → 2 → 3 → 4 → 5. Where is fast when slow stops on the middle?',
      options: [
        { id: 'last', text: 'On 5, the last node' },
        { id: 'null', text: 'At null, past the end' },
        { id: 'four', text: 'On 4' },
        { id: 'same', text: 'On 3, with slow' },
      ],
      answer: 'last',
      explanation:
        'fast goes 1, 3, 5. On 5 it has no next to jump to, so the loop stops with slow on 3.',
      chapterId: 'middle',
    },
    {
      id: 'even-middle',
      kind: 'multiple-choice',
      prompt: 'For 1 → 2 → 3 → 4 → 5 → 6, which node does slow stop on?',
      options: [
        { id: 'four', text: '4, the second middle' },
        { id: 'three', text: '3, the first middle' },
        { id: 'both', text: 'Between 3 and 4' },
        { id: 'six', text: '6' },
      ],
      answer: 'four',
      explanation:
        'fast goes 1, 3, 5, then off the end; slow goes 1, 2, 3, 4. Start fast at head.next for the first middle instead.',
      chapterId: 'middle',
    },
    {
      id: 'cant-skip',
      kind: 'true-false',
      prompt: 'Inside a loop, fast can jump right over slow and never meet it.',
      answer: false,
      explanation:
        'Each round the gap between them shrinks by exactly one node, so it reaches 0: they land on the same node.',
      chapterId: 'cycle',
    },
    {
      id: 'space',
      kind: 'complexity',
      prompt: 'How much extra space does cycle detection with fast and slow pointers use?',
      options: [
        { id: 'constant', text: 'O(1)' },
        { id: 'log', text: 'O(log n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'quadratic', text: 'O(n²)' },
      ],
      answer: 'constant',
      explanation: 'Just two pointers, however long the list.',
      chapterId: 'cycle',
    },
    {
      id: 'phase-two',
      kind: 'multiple-choice',
      prompt: 'After slow and fast meet, how do you find where the cycle starts?',
      options: [
        {
          id: 'reset',
          text: 'Move slow to the head; then move both one node at a time until they meet',
        },
        { id: 'keep', text: 'Keep moving them at the same speeds until they meet again' },
        { id: 'count', text: 'Count the loop’s length, then start again from the head' },
        { id: 'here', text: 'The meeting point is the start' },
      ],
      answer: 'reset',
      explanation:
        'The head and the meeting point are the same number of steps from the start (counting whole laps), so they meet exactly there.',
      chapterId: 'cycle-start',
    },
    {
      id: 'values-not-nodes',
      kind: 'true-false',
      prompt: 'To check whether slow and fast have met, comparing their values is enough.',
      answer: false,
      explanation: 'Two different nodes can hold the same value. Compare the nodes themselves.',
      chapterId: 'template',
    },
    {
      id: 'null-check',
      kind: 'multiple-choice',
      prompt: 'Before fast = fast.next.next, what must you check?',
      options: [
        { id: 'both', text: 'That fast and fast.next are both not null' },
        { id: 'fast', text: 'Only that fast is not null' },
        { id: 'slow', text: 'That slow is not null' },
        { id: 'none', text: 'Nothing: the jump is always safe' },
      ],
      answer: 'both',
      explanation: 'If fast.next is null, fast.next.next would read past the end of the list.',
      chapterId: 'template',
    },
  ],
} satisfies Quiz;
