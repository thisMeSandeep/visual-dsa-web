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
        'A **binary tree** is made of **nodes**. Each holds a value and points to at most two **children**, left and right.',
    },
    { kind: 'trace', operation: 'binary-tree.parts' },
    {
      kind: 'say',
      caption:
        'Every node is the root of its own **subtree**: B, D and E form B’s. Trees are made of smaller trees.',
    },
    {
      kind: 'say',
      caption:
        'That’s why trees suit **recursion**: to handle a tree, handle the root, then its two subtrees.',
    },

    { kind: 'chapter', chapterId: 'preorder' },
    {
      kind: 'say',
      caption:
        'To **traverse** a tree is to visit every node once. Unlike a list, there’s more than one natural order.',
    },
    { kind: 'trace', operation: 'binary-tree.preorder' },
    {
      kind: 'say',
      caption:
        '**Pre-order**: node, left, right. Parents come before children, so it copies a tree or prints an outline.',
    },

    { kind: 'chapter', chapterId: 'inorder' },
    { kind: 'trace', operation: 'binary-tree.inorder' },
    {
      kind: 'say',
      caption:
        '**In-order**: left, node, right. On a binary search tree, it visits the values in **sorted** order.',
    },

    { kind: 'chapter', chapterId: 'postorder' },
    { kind: 'trace', operation: 'binary-tree.postorder' },
    {
      kind: 'say',
      caption:
        '**Post-order**: left, right, node. Children come first, as when deleting a tree or adding up folder sizes.',
    },

    { kind: 'chapter', chapterId: 'level-order' },
    {
      kind: 'say',
      caption:
        'Those three go **deep** first. Level order goes **wide**: all of each level, top to bottom, left to right.',
    },
    { kind: 'trace', operation: 'binary-tree.levelOrder' },
    {
      kind: 'say',
      caption:
        'A **queue** keeps the levels in order: first in, first out. It can hold a whole level, **O(w)** for width w.',
    },

    { kind: 'chapter', chapterId: 'iterative' },
    {
      kind: 'say',
      caption:
        'Recursive traversals use the **call stack** to remember where to come back to. Your own stack works too.',
    },
    { kind: 'trace', operation: 'binary-tree.inorderIterative' },
    {
      kind: 'say',
      caption:
        'The same order as recursive in-order. Either way: every node once, **O(n)**, with at most **O(h)** on the stack.',
    },
  ],
};
