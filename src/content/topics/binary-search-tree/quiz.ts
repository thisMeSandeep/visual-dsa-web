import type { Quiz } from '../../schema';

/** The tree most questions ask about, drawn in the question's mono block. */
const TREE = '      8\n    /   \\\n   3     10\n  / \\      \\\n 1   6      14\n    / \\\n   4   7';

/** Binary Search Tree quiz (ALGORITHM-CATALOG T2). Each links to its chapter. */
export const quiz = {
  topicId: 'binary-search-tree',
  questions: [
    {
      id: 'property',
      kind: 'true-false',
      prompt: 'In a BST, every value in a node’s left subtree is smaller than the node.',
      answer: true,
      explanation: 'That’s the rule, at every node: smaller to the left, larger to the right.',
      chapterId: 'property',
    },
    {
      id: 'inorder',
      kind: 'multiple-choice',
      prompt: 'What does an in-order traversal of a BST give?',
      options: [
        { id: 'sorted', text: 'The values in sorted order' },
        { id: 'inserted', text: 'The values in the order they were inserted' },
        { id: 'levels', text: 'The values level by level' },
        { id: 'reverse', text: 'The values largest first' },
      ],
      answer: 'sorted',
      explanation: 'Left (smaller), node, right (larger), at every node: that’s ascending order.',
      chapterId: 'property',
    },
    {
      id: 'search-path',
      kind: 'multiple-choice',
      prompt: 'Searching for 7, which nodes are compared?',
      context: TREE,
      options: [
        { id: 'path', text: '8, 3, 6, 7' },
        { id: 'all', text: '8, 3, 10, 1, 6, 14, 4, 7' },
        { id: 'right', text: '8, 10, 14, 7' },
        { id: 'short', text: '8, 7' },
      ],
      answer: 'path',
      explanation: '7 < 8: left to 3. 7 > 3: right to 6. 7 > 6: right to 7. One node per level.',
      chapterId: 'search',
    },
    {
      id: 'insert-five',
      kind: 'multiple-choice',
      prompt: 'Where does inserting 5 put it?',
      context: TREE,
      options: [
        { id: 'four-right', text: 'Right child of 4' },
        { id: 'six-left', text: 'Left child of 6' },
        { id: 'one-right', text: 'Right child of 1' },
        { id: 'seven-left', text: 'Left child of 7' },
      ],
      answer: 'four-right',
      explanation: '5 < 8, 5 > 3, 5 < 6, 5 > 4, and 4 has no right child: 5 goes there, as a leaf.',
      chapterId: 'insert',
    },
    {
      id: 'search-cost',
      kind: 'complexity',
      prompt: 'How long does search take in a balanced BST of n nodes?',
      options: [
        { id: 'constant', text: 'O(1)' },
        { id: 'log', text: 'O(log n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'nlogn', text: 'O(n log n)' },
      ],
      answer: 'log',
      explanation:
        'Each comparison goes down a level, and a balanced tree has about log₂ n levels.',
      chapterId: 'search',
    },
    {
      id: 'min',
      kind: 'multiple-choice',
      prompt: 'How do you find the smallest value in a BST?',
      options: [
        { id: 'left', text: 'Keep going left from the root' },
        { id: 'leaves', text: 'Check every leaf' },
        { id: 'root', text: 'It’s always the root' },
        { id: 'traverse', text: 'Traverse the whole tree' },
      ],
      answer: 'left',
      explanation: 'Smaller values are always to the left, so the leftmost node is the smallest.',
      chapterId: 'min-max',
    },
    {
      id: 'two-children',
      kind: 'multiple-choice',
      prompt: 'Deleting 3, which has two children: whose value takes its place?',
      context: TREE,
      options: [
        { id: 'four', text: '4, its in-order successor' },
        { id: 'one', text: '1, its left child' },
        { id: 'six', text: '6, its right child' },
        { id: 'eight', text: '8, its parent' },
      ],
      answer: 'four',
      explanation:
        'The successor is the smallest value in 3’s right subtree: right to 6, then left to 4.',
      chapterId: 'delete-two',
    },
    {
      id: 'successor-left',
      kind: 'true-false',
      prompt: 'The in-order successor of a node with two children never has a left child.',
      answer: true,
      explanation: 'If it had one, that child would be smaller and would be the successor instead.',
      chapterId: 'delete-two',
    },
    {
      id: 'line',
      kind: 'multiple-choice',
      prompt: 'Which insert order makes the tree a straight line?',
      options: [
        { id: 'sorted', text: '1 2 3 4 5' },
        { id: 'middle', text: '3 1 4 2 5' },
        { id: 'zigzag', text: '3 2 4 1 5' },
        { id: 'pairs', text: '2 1 4 3 5' },
      ],
      answer: 'sorted',
      explanation: 'Each new value is larger than all before it, so each becomes a right child.',
      chapterId: 'degenerate',
    },
    {
      id: 'worst',
      kind: 'complexity',
      prompt: 'What is the worst case for search in a BST of n nodes?',
      options: [
        { id: 'log', text: 'O(log n)' },
        { id: 'sqrt', text: 'O(√n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'quadratic', text: 'O(n²)' },
      ],
      answer: 'linear',
      explanation: 'A tree shaped like a line has n levels, so search may compare every node.',
      chapterId: 'degenerate',
    },
  ],
} satisfies Quiz;
