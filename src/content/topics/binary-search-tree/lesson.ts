import type { LessonRecipe } from '../../schema';

/**
 * The Binary Search Tree lesson (ALGORITHM-CATALOG T2). Every chapter runs the real tree: the
 * same nine values throughout, searched, grown, and cut down through all three delete cases, then
 * the same idea built from sorted values to show the tree falling into a line.
 *
 *            8
 *         /     \
 *        3       10
 *       / \        \
 *      1   6        14
 *         / \      /
 *        4   7   13
 */
const TREE = { values: ['8', '3', '10', '1', '6', '14', '4', '7', '13'] };

// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'binary-search-tree',
  segments: [
    { kind: 'chapter', chapterId: 'property' },
    { kind: 'setup', structure: 'bst', input: TREE },
    {
      kind: 'say',
      caption:
        'A **binary search tree** (BST) is a binary tree with a rule: smaller values go left, larger go right.',
    },
    {
      kind: 'say',
      caption:
        'The rule holds at **every** node: all of 3’s left side is below 3, all of its right side is above it.',
    },
    { kind: 'trace', operation: 'bst.inorder' },
    {
      kind: 'say',
      caption:
        'In-order visits left, node, right, so a BST comes out **sorted**. That’s the rule at work.',
    },

    { kind: 'chapter', chapterId: 'search' },
    { kind: 'trace', operation: 'bst.search', input: { value: '7' } },
    {
      kind: 'say',
      caption:
        'Each comparison rules out a whole subtree. In a balanced tree, that halves what’s left: **O(log n)**.',
    },
    { kind: 'trace', operation: 'bst.search', input: { value: '5' } },

    { kind: 'chapter', chapterId: 'insert' },
    {
      kind: 'say',
      caption:
        'To insert, search for the value. Where the search falls off the tree is where it belongs.',
    },
    { kind: 'trace', operation: 'bst.insert', input: { value: '5' } },
    {
      kind: 'say',
      caption:
        'A new value always becomes a **leaf**, and nothing else moves. The cost is the walk down: **O(h)**.',
    },

    { kind: 'chapter', chapterId: 'min-max' },
    { kind: 'trace', operation: 'bst.min' },
    { kind: 'trace', operation: 'bst.max' },
    {
      kind: 'say',
      caption:
        'No comparisons at all: keep going left for the smallest, right for the largest. **O(h)**.',
    },

    { kind: 'chapter', chapterId: 'delete' },
    {
      kind: 'say',
      caption:
        'Deleting has three cases, by how many children the node has. The rule must still hold after.',
    },
    { kind: 'trace', operation: 'bst.delete', input: { value: '1' } },
    { kind: 'trace', operation: 'bst.delete', input: { value: '10' } },
    {
      kind: 'say',
      caption:
        'Either way only one pointer changes, and everything under the removed node keeps its order.',
    },

    { kind: 'chapter', chapterId: 'delete-two' },
    { kind: 'setup', structure: 'bst', input: TREE },
    {
      kind: 'say',
      caption:
        'A node with **two children** can’t just be unlinked: its parent has room for only one of them.',
    },
    { kind: 'trace', operation: 'bst.delete', input: { value: '3' } },
    {
      kind: 'say',
      caption:
        'The successor is the next value up, so it fits between the two subtrees. It never has a left child.',
    },
    { kind: 'trace', operation: 'bst.delete', input: { value: '8' } },

    { kind: 'chapter', chapterId: 'degenerate' },
    { kind: 'setup', structure: 'bst', input: { values: ['1', '2', '3', '4', '5', '6'] } },
    {
      kind: 'say',
      caption:
        'The shape depends on the insert order. Insert in **sorted** order and every node is a right child: a line.',
    },
    { kind: 'trace', operation: 'bst.search', input: { value: '6' } },
    {
      kind: 'say',
      caption:
        'Now search checks every node, like a linked list: **O(n)**. Balanced trees such as AVL stop this happening.',
    },
  ],
};
