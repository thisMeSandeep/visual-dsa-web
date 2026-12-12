import type { Quiz } from '../../schema';

/** Tree DFS Patterns quiz (docs/patterns.md PT-12). Each question links to its chapter. */
export const quiz = {
  topicId: 'tree-dfs-patterns',
  questions: [
    {
      id: 'which-balanced',
      kind: 'multiple-choice',
      prompt:
        'Decide whether a binary tree is balanced: at every node, the two sides’ heights differ by at most 1. Which approach fits best?',
      options: [
        { id: 'return-height', text: 'One depth-first walk that returns each height' },
        { id: 'height-each', text: 'Call a height function at every node' },
        { id: 'levels', text: 'Breadth-first search, level by level' },
        { id: 'sorted', text: 'An in-order walk, checking it’s sorted' },
      ],
      answer: 'return-height',
      explanation:
        '“At every node” plus “heights” means each node needs answers from below. One walk returns them all in O(n). Calling height at every node works too, but can take O(n²).',
      chapterId: 'spot-it',
    },
    {
      id: 'which-paths',
      kind: 'multiple-choice',
      prompt:
        'Each path from the root to a leaf spells a number, one digit per node. Add up all the numbers. Which approach fits best?',
      options: [
        { id: 'down', text: 'Depth-first search, passing the number so far down' },
        { id: 'up', text: 'Depth-first search, returning each height up' },
        { id: 'bfs', text: 'Breadth-first search, adding up each level' },
        { id: 'heap', text: 'A heap of the digits' },
      ],
      answer: 'down',
      explanation:
        '“From the root to a leaf” is the clue. A node’s number depends on the digits above it, so they go down as a parameter, and each leaf finishes one number.',
      chapterId: 'spot-it',
    },
    {
      id: 'down-or-up',
      kind: 'multiple-choice',
      prompt: 'A node needs to know the sum of the values above it. How should it get that?',
      options: [
        { id: 'parameter', text: 'As a parameter from its parent' },
        { id: 'return', text: 'As a return value from its children' },
        { id: 'walk', text: 'By walking down from the root again' },
        { id: 'sort', text: 'By sorting the tree first' },
      ],
      answer: 'parameter',
      explanation:
        'Only the nodes above know that sum, and they run first. So each call passes it down. Return values bring answers from below.',
      chapterId: 'pass-down',
    },
    {
      id: 'one-child',
      kind: 'multiple-choice',
      prompt:
        'The root is 5, and its only child is 4. Is there a path from the root to a leaf that adds up to 5?',
      options: [
        { id: 'no', text: 'No: 5 isn’t a leaf, so its path goes on to 4' },
        { id: 'yes', text: 'Yes: 5 on its own adds up to 5' },
        { id: 'empty', text: 'Yes: the missing child ends the path' },
        { id: 'depends', text: 'It depends which side the 4 is on' },
      ],
      answer: 'no',
      explanation:
        'A leaf has no children at all. The only path here is 5 → 4, which adds up to 9. Checking for a match at an empty child instead of at a leaf is the usual mistake.',
      chapterId: 'pass-down',
    },
    {
      id: 'height-of',
      kind: 'multiple-choice',
      prompt:
        'A node’s left side returns a height of 2 and its right side returns 4, counted in levels. What does the node return?',
      options: [
        { id: 'five', text: '5' },
        { id: 'four', text: '4' },
        { id: 'six', text: '6' },
        { id: 'seven', text: '7' },
      ],
      answer: 'five',
      explanation: 'It adds itself to the taller side: 1 + max(2, 4) = 5.',
      chapterId: 'return-up',
    },
    {
      id: 'order',
      kind: 'multiple-choice',
      prompt: 'Heights are returned from the bottom up. Which traversal order is that?',
      options: [
        { id: 'post', text: 'Post-order: left, right, then the node' },
        { id: 'pre', text: 'Pre-order: the node, then left, right' },
        { id: 'in', text: 'In-order: left, the node, then right' },
        { id: 'level', text: 'Level order: top to bottom' },
      ],
      answer: 'post',
      explanation:
        'A node can only combine its children’s answers once both have returned, so its own work comes last.',
      chapterId: 'return-up',
    },
    {
      id: 'through',
      kind: 'multiple-choice',
      prompt:
        'At a node, the left height is 3 and the right height is 2, in levels. How many edges are on the longest path that bends at this node?',
      options: [
        { id: 'five', text: '5' },
        { id: 'four', text: '4' },
        { id: 'six', text: '6' },
        { id: 'three', text: '3' },
      ],
      answer: 'five',
      explanation:
        'A side that is 3 levels tall is reached by going down 3 edges, and the other by going down 2: 3 + 2 = 5.',
      chapterId: 'diameter',
    },
    {
      id: 'what-returns',
      kind: 'multiple-choice',
      prompt: 'When finding the diameter, why does each call return its height, not the best path?',
      options: [
        { id: 'one-side', text: 'A path from the parent can only go down one side' },
        { id: 'faster', text: 'Returning a number is faster than returning a path' },
        { id: 'root', text: 'The longest path always goes through the root' },
        { id: 'no-reason', text: 'Either would work' },
      ],
      answer: 'one-side',
      explanation:
        'A path that already bends below can’t be made longer from above. The parent needs the longest straight way down, which is the height. The best is kept on the side.',
      chapterId: 'diameter',
    },
    {
      id: 'through-root',
      kind: 'true-false',
      prompt: 'The longest path between two nodes always goes through the root.',
      answer: false,
      explanation:
        'It can sit entirely inside one subtree, if that subtree has two long sides. That’s why every node is checked as the bend.',
      chapterId: 'diameter',
    },
    {
      id: 'both-sides',
      kind: 'multiple-choice',
      prompt:
        'Looking for the lowest common ancestor of p and q, a node gets p back from its left side and q from its right. What does it return?',
      options: [
        { id: 'itself', text: 'Itself' },
        { id: 'p', text: 'p' },
        { id: 'q', text: 'q' },
        { id: 'null', text: 'null' },
      ],
      answer: 'itself',
      explanation:
        'One on each side means they split here. No lower node has both, so this node is the answer, and everything above just passes it up.',
      chapterId: 'lca',
    },
    {
      id: 'time',
      kind: 'complexity',
      prompt: 'How long does finding the diameter take when each call returns its height?',
      options: [
        { id: 'n', text: 'O(n)' },
        { id: 'nsq', text: 'O(n²)' },
        { id: 'logn', text: 'O(log n)' },
        { id: 'nlogn', text: 'O(n log n)' },
      ],
      answer: 'n',
      explanation:
        'Each node is visited once and does a fixed amount of work. Working out heights afresh at every node is what makes it O(n²).',
      chapterId: 'template',
    },
    {
      id: 'space',
      kind: 'complexity',
      prompt:
        'Every node in a tree of n nodes has just one child. How much space does the call stack use?',
      options: [
        { id: 'n', text: 'O(n)' },
        { id: 'logn', text: 'O(log n)' },
        { id: 'one', text: 'O(1)' },
        { id: 'nsq', text: 'O(n²)' },
      ],
      answer: 'n',
      explanation:
        'The stack holds one call per node on the current branch: O(h). Here the only branch is the whole tree, so h is n. In a balanced tree it’s O(log n).',
      chapterId: 'template',
    },
  ],
} satisfies Quiz;
