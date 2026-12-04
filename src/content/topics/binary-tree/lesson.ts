import type { LessonRecipe } from '../../schema';

/**
 * The Binary Tree & Traversals lesson (ALGORITHM-CATALOG T1). One small tree throughout, with
 * letters for values so the visit orders read as words: each traversal fills the same "visit
 * order" row, so the four orders can be compared. Level order adds its queue, and the last
 * chapter replaces recursion with an explicit stack.
 *
 *          A
 *        /   \
 *       B     C
 *      / \     \
 *     D   E     F
 */
const TREE = { values: ['A', 'B', 'C', 'D', 'E', null, 'F'] };

// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'binary-tree',
  segments: [
    { kind: 'chapter', chapterId: 'parts' },
    { kind: 'setup', structure: 'binary-tree', input: TREE },
    {
      kind: 'say',
      caption:
        'A **binary tree** is made of **nodes**. Each node holds a value and points to at most two **children**, called left and right.',
    },
    { kind: 'trace', operation: 'binary-tree.parts' },
    {
      kind: 'say',
      caption:
        'Every node is the root of its own **subtree**. For example, B, D and E together form B’s subtree. In this way, a tree is made of smaller trees.',
    },
    {
      kind: 'say',
      caption:
        'This is why trees work well with **recursion**. To process a tree, you process the root, and then process its two subtrees in the same way.',
    },

    { kind: 'chapter', chapterId: 'preorder' },
    {
      kind: 'say',
      caption:
        'To **traverse** a tree means to visit every node once. A list has only one natural order, but a tree has several.',
    },
    { kind: 'trace', operation: 'binary-tree.preorder' },
    {
      kind: 'say',
      caption:
        '**Pre-order** visits the node first, then its left subtree, then its right subtree. Parents come before children, so it is useful for copying a tree or printing an outline.',
    },

    { kind: 'chapter', chapterId: 'inorder' },
    { kind: 'trace', operation: 'binary-tree.inorder' },
    {
      kind: 'say',
      caption:
        '**In-order** visits the left subtree first, then the node, then the right subtree. On a binary search tree, this order visits the values in **sorted** order.',
    },

    { kind: 'chapter', chapterId: 'postorder' },
    { kind: 'trace', operation: 'binary-tree.postorder' },
    {
      kind: 'say',
      caption:
        '**Post-order** visits the left subtree, then the right subtree, and the node last. Children come before parents, which you need when deleting a tree or adding up folder sizes.',
    },

    { kind: 'chapter', chapterId: 'level-order' },
    {
      kind: 'say',
      caption:
        'Those three orders go **deep** into the tree first. Level order goes **wide** instead.',
    },
    {
      kind: 'say',
      caption:
        'Level order visits every node on one level before moving down to the next, from top to bottom and from left to right.',
    },
    { kind: 'trace', operation: 'binary-tree.levelOrder' },
    {
      kind: 'say',
      caption:
        'Level order uses a **queue** to keep the levels in order, because the first node added is the first one visited.',
    },
    {
      kind: 'say',
      caption:
        'The queue may hold a whole level at once. So it needs **O(w)** space, where w is the width of the widest level.',
    },

    { kind: 'chapter', chapterId: 'iterative' },
    {
      kind: 'say',
      caption:
        'Recursive traversals use the **call stack** to remember which node to return to. You can also use your own stack to do the same job without recursion.',
    },
    { kind: 'trace', operation: 'binary-tree.inorderIterative' },
    {
      kind: 'say',
      caption:
        'This gives the same order as the recursive in-order traversal. Both versions visit every node once, which takes **O(n)** time.',
    },
    {
      kind: 'say',
      caption: 'The stack holds at most **O(h)** nodes, where h is the height of the tree.',
    },
  ],
};
