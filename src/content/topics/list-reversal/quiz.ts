import type { Quiz } from '../../schema';

/** In-place List Reversal quiz (docs/patterns.md PT-7). Each question links to its chapter. */
export const quiz = {
  topicId: 'list-reversal',
  questions: [
    {
      id: 'which-groups',
      kind: 'multiple-choice',
      prompt:
        'Reverse a linked list’s nodes k at a time, using O(1) extra memory. Which approach fits best?',
      options: [
        { id: 'reversal', text: 'In-place list reversal' },
        { id: 'array', text: 'Copy the values into an array and reverse each slice' },
        { id: 'stack', text: 'Push each group onto a stack' },
        { id: 'window', text: 'A sliding window' },
      ],
      answer: 'reversal',
      explanation:
        'Copying to an array or a stack takes O(n) or O(k) memory. Re-aiming next pointers group by group takes O(1).',
      chapterId: 'spot-it',
    },
    {
      id: 'which-palindrome',
      kind: 'multiple-choice',
      prompt:
        'Is a singly linked list a palindrome? You may use O(1) extra memory. Which approach fits best?',
      options: [
        { id: 'half', text: 'Find the middle, reverse the second half, compare' },
        { id: 'ends', text: 'Two pointers from both ends' },
        { id: 'set', text: 'A hash set of values seen' },
        { id: 'stack', text: 'Push every value onto a stack' },
      ],
      answer: 'half',
      explanation:
        'A singly linked list can’t be walked from the end. Reversing the second half in place lets both halves be walked forwards, with O(1) memory.',
      chapterId: 'spot-it',
    },
    {
      id: 'save-next',
      kind: 'multiple-choice',
      prompt: 'Why save next before flipping cur.next?',
      options: [
        { id: 'lost', text: 'Flipping overwrites the only link to the rest of the list' },
        { id: 'speed', text: 'It makes the loop faster' },
        { id: 'null', text: 'cur.next is always null' },
        { id: 'prev', text: 'So prev can be found again' },
      ],
      answer: 'lost',
      explanation: 'Once cur.next points back at prev, nothing else leads to the nodes after cur.',
      chapterId: 'three-pointers',
    },
    {
      id: 'sublist-result',
      kind: 'multiple-choice',
      prompt: 'Reverse indices 1 to 3 of 1 → 2 → 3 → 4 → 5. What is the list now?',
      options: [
        { id: 'right', text: '1 → 4 → 3 → 2 → 5' },
        { id: 'whole', text: '5 → 4 → 3 → 2 → 1' },
        { id: 'two', text: '1 → 3 → 2 → 4 → 5' },
        { id: 'shift', text: '4 → 3 → 2 → 1 → 5' },
      ],
      answer: 'right',
      explanation: 'Only 2, 3 and 4 turn round. 1 still comes first and 5 still comes last.',
      chapterId: 'sublist',
    },
    {
      id: 'prev-start',
      kind: 'multiple-choice',
      prompt:
        'Reversing indices 1 to 3 of 1 → 2 → 3 → 4 → 5, prev starts at 5 instead of null. What does that save?',
      options: [
        { id: 'join', text: 'Joining 2, the part’s new last node, on to 5 afterwards' },
        { id: 'head', text: 'Moving head' },
        { id: 'walk', text: 'Walking to the part' },
        { id: 'nothing', text: 'Nothing: it’s just a style choice' },
      ],
      answer: 'join',
      explanation:
        '2 is flipped first, so it points at prev: 5. The far end is joined already; only 1 → 4 is left to do.',
      chapterId: 'sublist',
    },
    {
      id: 'head-moves',
      kind: 'true-false',
      prompt:
        'When the part to reverse starts at the head, head must be moved to the part’s new front.',
      answer: true,
      explanation:
        'No node comes before the part, so head is what points at it. A dummy node before the head is another way to handle this.',
      chapterId: 'sublist',
    },
    {
      id: 'groups-result',
      kind: 'multiple-choice',
      prompt: 'Reverse 1 → 2 → 3 → 4 → 5 in groups of k = 2. What is the list now?',
      options: [
        { id: 'right', text: '2 → 1 → 4 → 3 → 5' },
        { id: 'three', text: '2 → 1 → 3 → 4 → 5' },
        { id: 'five', text: '5 → 4 → 3 → 2 → 1' },
        { id: 'pairs', text: '1 → 2 → 4 → 3 → 5' },
      ],
      answer: 'right',
      explanation: '1 2 and 3 4 are groups of two. 5 alone is fewer than k, so it stays as it is.',
      chapterId: 'groups',
    },
    {
      id: 'time',
      kind: 'complexity',
      prompt: 'How long does reversing a list of n nodes in groups of k take?',
      options: [
        { id: 'linear', text: 'O(n)' },
        { id: 'nk', text: 'O(n·k)' },
        { id: 'nlogn', text: 'O(n log n)' },
        { id: 'quadratic', text: 'O(n²)' },
      ],
      answer: 'linear',
      explanation:
        'Each node is counted once and flipped once, whatever k is. That’s O(n), with O(1) extra space.',
      chapterId: 'groups',
    },
    {
      id: 'palindrome-half',
      kind: 'multiple-choice',
      prompt: 'In the palindrome check, which nodes get reversed?',
      options: [
        { id: 'second', text: 'From the middle to the end' },
        { id: 'first', text: 'From the head to the middle' },
        { id: 'all', text: 'The whole list' },
        { id: 'none', text: 'None: the values are copied instead' },
      ],
      answer: 'second',
      explanation:
        'Fast and slow pointers find the middle; the half from there on is reversed, so it can be walked from the end towards the middle.',
      chapterId: 'palindrome',
    },
    {
      id: 'restore',
      kind: 'true-false',
      prompt: 'After a palindrome check, the list is still in its original order.',
      answer: false,
      explanation:
        'Its second half was reversed in place. If the caller needs the list, reverse that half back before returning.',
      chapterId: 'template',
    },
  ],
} satisfies Quiz;
