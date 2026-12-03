import type { Quiz } from '../../schema';

/** Heap & Priority Queue quiz (ALGORITHM-CATALOG T3). Each links to its chapter. */
export const quiz = {
  topicId: 'heap',
  questions: [
    {
      id: 'complete',
      kind: 'true-false',
      prompt: 'A heap’s last level fills from the left, with no gaps.',
      answer: true,
      explanation:
        'A heap is a complete tree. That’s what lets it live in an array with no empty slots.',
      chapterId: 'complete-tree',
    },
    {
      id: 'children',
      kind: 'multiple-choice',
      prompt: 'In the array, where are the children of index 3?',
      options: [
        { id: 'seven-eight', text: '7 and 8' },
        { id: 'six-seven', text: '6 and 7' },
        { id: 'four-five', text: '4 and 5' },
        { id: 'one', text: '1' },
      ],
      answer: 'seven-eight',
      explanation: '2 × 3 + 1 = 7 and 2 × 3 + 2 = 8.',
      chapterId: 'array',
    },
    {
      id: 'parent',
      kind: 'multiple-choice',
      prompt: 'Where is the parent of index 6?',
      options: [
        { id: 'two', text: '2' },
        { id: 'three', text: '3' },
        { id: 'five', text: '5' },
        { id: 'twelve', text: '12' },
      ],
      answer: 'two',
      explanation: '(6 − 1) ÷ 2 = 2.5, rounded down to 2. Index 2’s children are 5 and 6.',
      chapterId: 'array',
    },
    {
      id: 'root',
      kind: 'multiple-choice',
      prompt: 'Where is the smallest value in a min-heap?',
      options: [
        { id: 'root', text: 'At the root, index 0' },
        { id: 'last', text: 'At the last index' },
        { id: 'leaf', text: 'In some leaf' },
        { id: 'left', text: 'At the far left of the bottom level' },
      ],
      answer: 'root',
      explanation:
        'Every parent is ≤ its children, all the way up, so nothing is smaller than the root.',
      chapterId: 'insert',
    },
    {
      id: 'insert-sift',
      kind: 'multiple-choice',
      prompt: 'Insert 1 into this min-heap. Where does it end up?',
      context: 'array: 2 4 3 9 7',
      options: [
        { id: 'root', text: 'Index 0, the root' },
        { id: 'end', text: 'Index 5, at the end' },
        { id: 'two', text: 'Index 2' },
        { id: 'one', text: 'Index 1' },
      ],
      answer: 'root',
      explanation: '1 joins at index 5, under 3. 1 < 3: swap to index 2. 1 < 2: swap to the root.',
      chapterId: 'insert',
    },
    {
      id: 'extract-fill',
      kind: 'multiple-choice',
      prompt: 'After extract takes the root, which item fills the gap before sifting down?',
      options: [
        { id: 'last', text: 'The last item in the array' },
        { id: 'smaller-child', text: 'The root’s smaller child' },
        { id: 'largest', text: 'The largest item' },
        { id: 'none', text: 'None: the root is left empty' },
      ],
      answer: 'last',
      explanation:
        'Moving the last item keeps the tree complete. Then it sifts down to where it belongs.',
      chapterId: 'extract',
    },
    {
      id: 'sift-child',
      kind: 'true-false',
      prompt: 'When sifting down in a min-heap, swap with the larger child.',
      answer: false,
      explanation:
        'Swap with the smaller child: it then sits above the other child, so the rule still holds.',
      chapterId: 'extract',
    },
    {
      id: 'extract-cost',
      kind: 'complexity',
      prompt: 'How long does extract take on a heap of n items?',
      options: [
        { id: 'constant', text: 'O(1)' },
        { id: 'log', text: 'O(log n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'nlogn', text: 'O(n log n)' },
      ],
      answer: 'log',
      explanation:
        'The moved item sifts down at most one level per swap, and there are about log₂ n levels.',
      chapterId: 'extract',
    },
    {
      id: 'build-cost',
      kind: 'complexity',
      prompt: 'How long does building a heap from n unsorted items take, bottom up?',
      options: [
        { id: 'log', text: 'O(log n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'nlogn', text: 'O(n log n)' },
        { id: 'quadratic', text: 'O(n²)' },
      ],
      answer: 'linear',
      explanation:
        'Half the nodes are leaves and don’t move; most others sift only a level or two. In total, O(n).',
      chapterId: 'build',
    },
    {
      id: 'peek-cost',
      kind: 'complexity',
      prompt: 'How long does peeking at the top of a priority queue built on a heap take?',
      options: [
        { id: 'constant', text: 'O(1)' },
        { id: 'log', text: 'O(log n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'nlogn', text: 'O(n log n)' },
      ],
      answer: 'constant',
      explanation: 'The most urgent item is always at index 0: read it without moving anything.',
      chapterId: 'priority-queue',
    },
    {
      id: 'max-root',
      kind: 'multiple-choice',
      prompt: 'Which of these arrays is a valid max-heap?',
      options: [
        { id: 'valid', text: '9 7 8 3 5' },
        { id: 'sorted', text: '3 5 7 8 9' },
        { id: 'broken', text: '9 3 8 7 5' },
        { id: 'small-root', text: '7 9 8 3 5' },
      ],
      answer: 'valid',
      explanation: '9 ≥ 7 and 8; 7 ≥ 3 and 5. In 9 3 8 7 5, 3 sits above 7, which breaks the rule.',
      chapterId: 'min-max',
    },
  ],
} satisfies Quiz;
