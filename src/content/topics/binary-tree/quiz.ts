import type { Quiz } from '../../schema';

/** The tree most questions ask about, drawn in the question's mono block. */
const TREE = '    A\n   / \\\n  B   C\n / \\\nD   E';

/** Binary Tree & Traversals quiz (ALGORITHM-CATALOG T1). Each links to its chapter. */
export const quiz = {
  topicId: 'binary-tree',
  questions: [
    {
      id: 'three-children',
      kind: 'true-false',
      prompt: 'A node in a binary tree can have three children.',
      answer: false,
      explanation:
        'Binary means two: each node has a left and a right child, either of which may be null.',
      chapterId: 'parts',
    },
    {
      id: 'leaves',
      kind: 'multiple-choice',
      prompt: 'Which nodes are leaves?',
      context: TREE,
      options: [
        { id: 'dec', text: 'D, E and C' },
        { id: 'de', text: 'D and E only' },
        { id: 'a', text: 'A' },
        { id: 'bc', text: 'B and C' },
      ],
      answer: 'dec',
      explanation: 'A leaf has no children. C has none either, even though it sits higher up.',
      chapterId: 'parts',
    },
    {
      id: 'height',
      kind: 'multiple-choice',
      prompt: 'What is the height of this tree?',
      context: TREE,
      options: [
        { id: 'one', text: '1' },
        { id: 'two', text: '2' },
        { id: 'three', text: '3' },
        { id: 'five', text: '5' },
      ],
      answer: 'two',
      explanation: 'Height counts edges on the longest path down: A → B → D is 2 edges.',
      chapterId: 'parts',
    },
    {
      id: 'preorder',
      kind: 'multiple-choice',
      prompt: 'What is the pre-order traversal?',
      context: TREE,
      options: [
        { id: 'pre', text: 'A B D E C' },
        { id: 'in', text: 'D B E A C' },
        { id: 'post', text: 'D E B C A' },
        { id: 'level', text: 'A B C D E' },
      ],
      answer: 'pre',
      explanation: 'Node, then left subtree, then right: A, then B’s subtree (B D E), then C.',
      chapterId: 'preorder',
    },
    {
      id: 'inorder',
      kind: 'multiple-choice',
      prompt: 'What is the in-order traversal?',
      context: TREE,
      options: [
        { id: 'pre', text: 'A B D E C' },
        { id: 'in', text: 'D B E A C' },
        { id: 'post', text: 'D E B C A' },
        { id: 'level', text: 'A B C D E' },
      ],
      answer: 'in',
      explanation: 'Left subtree, node, right: D B E (A’s left), then A, then C.',
      chapterId: 'inorder',
    },
    {
      id: 'postorder',
      kind: 'multiple-choice',
      prompt: 'Which node does post-order always visit last?',
      options: [
        { id: 'root', text: 'The root' },
        { id: 'leftmost', text: 'The leftmost leaf' },
        { id: 'rightmost', text: 'The rightmost leaf' },
        { id: 'deepest', text: 'The deepest node' },
      ],
      answer: 'root',
      explanation:
        'Post-order visits both subtrees before their node, so the root waits for everything.',
      chapterId: 'postorder',
    },
    {
      id: 'sorted',
      kind: 'true-false',
      prompt: 'In-order traversal of any binary tree visits the values in sorted order.',
      answer: false,
      explanation:
        'Only in a binary search tree, where smaller values are always to the left. A plain tree has no order.',
      chapterId: 'inorder',
    },
    {
      id: 'level-structure',
      kind: 'multiple-choice',
      prompt: 'What does a level-order traversal keep its waiting nodes in?',
      options: [
        { id: 'queue', text: 'A queue' },
        { id: 'stack', text: 'A stack' },
        { id: 'hash', text: 'A hash table' },
        { id: 'sorted', text: 'A sorted array' },
      ],
      answer: 'queue',
      explanation:
        'First in, first out: a level’s nodes all leave before their children, who joined later.',
      chapterId: 'level-order',
    },
    {
      id: 'time',
      kind: 'complexity',
      prompt: 'How long does any of these traversals take on a tree of n nodes?',
      options: [
        { id: 'log', text: 'O(log n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'nlogn', text: 'O(n log n)' },
        { id: 'quadratic', text: 'O(n²)' },
      ],
      answer: 'linear',
      explanation: 'Each node is visited exactly once, with constant work per visit: O(n).',
      chapterId: 'iterative',
    },
    {
      id: 'space',
      kind: 'complexity',
      prompt: 'How much stack does a recursive in-order need on a tree of height h?',
      options: [
        { id: 'constant', text: 'O(1)' },
        { id: 'height', text: 'O(h)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'square', text: 'O(h²)' },
      ],
      answer: 'height',
      explanation: 'One frame per node on the path from the root down: at most h + 1 at once.',
      chapterId: 'iterative',
    },
  ],
} satisfies Quiz;
