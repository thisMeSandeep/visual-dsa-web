import type { Quiz } from '../../schema';

/** AVL Tree quiz (ALGORITHM-CATALOG T4). Each links to its chapter. */
export const quiz = {
  topicId: 'avl-tree',
  questions: [
    {
      id: 'definition',
      kind: 'multiple-choice',
      prompt: 'What is a node’s balance factor?',
      options: [
        { id: 'difference', text: 'Left subtree height − right subtree height' },
        { id: 'children', text: 'How many children it has' },
        { id: 'depth', text: 'How far it is from the root' },
        { id: 'size', text: 'How many nodes are below it' },
      ],
      answer: 'difference',
      explanation:
        'It compares the heights of the two subtrees: positive leans left, negative right.',
      chapterId: 'balance-factor',
    },
    {
      id: 'allowed',
      kind: 'multiple-choice',
      prompt: 'Which balance factors are allowed in an AVL tree?',
      options: [
        { id: 'one', text: '−1, 0 and +1' },
        { id: 'zero', text: 'Only 0' },
        { id: 'two', text: '−2 to +2' },
        { id: 'positive', text: '0 and +1' },
      ],
      answer: 'one',
      explanation: 'Subtrees may differ by one level at most. ±2 means the node needs rebalancing.',
      chapterId: 'balance-factor',
    },
    {
      id: 'value',
      kind: 'multiple-choice',
      prompt: 'What is the balance factor of 20?',
      context: '      20\n     /  \\\n   10    30\n  /  \\\n 5    15\n/\n3',
      options: [
        { id: 'plus-two', text: '+2' },
        { id: 'plus-one', text: '+1' },
        { id: 'zero', text: '0' },
        { id: 'minus-one', text: '−1' },
      ],
      answer: 'plus-two',
      explanation: 'Its left subtree (10, 5, 3) is 3 levels tall, its right (30) 1: 3 − 1 = +2.',
      chapterId: 'why-rebalance',
    },
    {
      id: 'in-order',
      kind: 'true-false',
      prompt: 'A rotation changes the in-order sequence of the tree.',
      answer: false,
      explanation:
        'Rotations only change which node is the parent. Smaller stays left, larger right.',
      chapterId: 'why-rebalance',
    },
    {
      id: 'case-ll',
      kind: 'multiple-choice',
      prompt: 'Insert 30, 20, 10 into an empty AVL tree. Which case does 10 cause?',
      options: [
        { id: 'll', text: 'LL: one right rotation' },
        { id: 'rr', text: 'RR: one left rotation' },
        { id: 'lr', text: 'LR: left, then right' },
        { id: 'none', text: 'None: it stays balanced' },
      ],
      answer: 'll',
      explanation:
        '30 leans left by 2, and so does its left child 20. Rotate right at 30: 20 is the root.',
      chapterId: 'll-rr',
    },
    {
      id: 'case-lr',
      kind: 'multiple-choice',
      prompt: 'Insert 30, 10, 20 into an empty AVL tree. Which case does 20 cause?',
      options: [
        { id: 'lr', text: 'LR: rotate 10 left, then 30 right' },
        { id: 'll', text: 'LL: one right rotation' },
        { id: 'rl', text: 'RL: right, then left' },
        { id: 'none', text: 'None: it stays balanced' },
      ],
      answer: 'lr',
      explanation:
        '30 leans left, but 10 leans right: a zig-zag. Straighten it first, then rotate.',
      chapterId: 'lr-rl',
    },
    {
      id: 'insert-fixes',
      kind: 'true-false',
      prompt:
        'After an insert, one single or double rotation is always enough to rebalance the tree.',
      answer: true,
      explanation:
        'The fix brings the subtree back to its height before the insert, so nothing above changes.',
      chapterId: 'insert',
    },
    {
      id: 'delete-fixes',
      kind: 'true-false',
      prompt: 'After a delete, one rotation is always enough to rebalance the tree.',
      answer: false,
      explanation:
        'A fix can leave a subtree shorter, tipping a node further up. Up to one per level.',
      chapterId: 'delete',
    },
    {
      id: 'worst-search',
      kind: 'complexity',
      prompt: 'What is the worst case for search in an AVL tree of n nodes?',
      options: [
        { id: 'constant', text: 'O(1)' },
        { id: 'log', text: 'O(log n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'nlogn', text: 'O(n log n)' },
      ],
      answer: 'log',
      explanation:
        'The tree is always balanced, so its height stays O(log n), even for sorted inserts.',
      chapterId: 'balance-factor',
    },
    {
      id: 'sorted-root',
      kind: 'multiple-choice',
      prompt: 'Insert 1, 2, 3 into an empty AVL tree. What is the root?',
      options: [
        { id: 'two', text: '2' },
        { id: 'one', text: '1' },
        { id: 'three', text: '3' },
        { id: 'line', text: '1, with 2 and 3 in a line below' },
      ],
      answer: 'two',
      explanation:
        'After 3, node 1 has balance −2: case RR. Rotating left at 1 lifts 2 to the root.',
      chapterId: 'why-rebalance',
    },
  ],
} satisfies Quiz;
