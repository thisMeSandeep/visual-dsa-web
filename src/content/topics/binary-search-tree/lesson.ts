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
        'A **binary search tree** (BST) is a binary tree that follows one rule. Smaller values go to the left, and larger values go to the right.',
    },
    {
      kind: 'say',
      caption:
        'This rule holds at **every** node. Every value in 3’s left subtree is smaller than 3, and every value in its right subtree is larger than 3.',
    },
    { kind: 'trace', operation: 'bst.inorder' },
    {
      kind: 'say',
      caption:
        'An in-order traversal visits the left subtree, then the node, then the right subtree. Because of the BST rule, the values come out in **sorted** order.',
    },

    { kind: 'chapter', chapterId: 'search' },
    { kind: 'trace', operation: 'bst.search', input: { value: '7' } },
    {
      kind: 'say',
      caption:
        'Each comparison rules out a whole subtree. In a balanced tree, this cuts the remaining nodes roughly in half each time, so search takes **O(log n)** time.',
    },
    { kind: 'trace', operation: 'bst.search', input: { value: '5' } },

    { kind: 'chapter', chapterId: 'insert' },
    {
      kind: 'say',
      caption:
        'To insert a value, first search for it. The search ends at an empty spot, and that empty spot is where the new value belongs.',
    },
    { kind: 'trace', operation: 'bst.insert', input: { value: '5' } },
    {
      kind: 'say',
      caption:
        'A new value always becomes a **leaf**, which is a node with no children, and no other node moves. The only cost is the walk down the tree, which takes **O(h)** time, where h is the height.',
    },

    { kind: 'chapter', chapterId: 'min-max' },
    { kind: 'trace', operation: 'bst.min' },
    { kind: 'trace', operation: 'bst.max' },
    {
      kind: 'say',
      caption:
        'Finding the smallest or largest value needs no comparisons. For the smallest, keep going left until you can’t. For the largest, keep going right. Both take **O(h)** time.',
    },

    { kind: 'chapter', chapterId: 'delete' },
    {
      kind: 'say',
      caption:
        'Deleting has three cases, depending on how many children the node has. In every case, the BST rule must still hold afterwards.',
    },
    { kind: 'trace', operation: 'bst.delete', input: { value: '1' } },
    { kind: 'trace', operation: 'bst.delete', input: { value: '10' } },
    {
      kind: 'say',
      caption:
        'In both of these cases, only one pointer changes, and all the nodes below the removed node keep their order.',
    },

    { kind: 'chapter', chapterId: 'delete-two' },
    { kind: 'setup', structure: 'bst', input: TREE },
    {
      kind: 'say',
      caption:
        'A node with **two children** cannot simply be removed, because its parent has room for only one child in that place.',
    },
    { kind: 'trace', operation: 'bst.delete', input: { value: '3' } },
    {
      kind: 'say',
      caption:
        'The successor is the next larger value in the tree, so it fits neatly between the two subtrees. The successor never has a left child, so it is easy to remove from its old place.',
    },
    { kind: 'trace', operation: 'bst.delete', input: { value: '8' } },

    { kind: 'chapter', chapterId: 'degenerate' },
    { kind: 'setup', structure: 'bst', input: { values: ['1', '2', '3', '4', '5', '6'] } },
    {
      kind: 'say',
      caption:
        'The shape of a BST depends on the order of inserts. If you insert values in **sorted** order, every new node becomes a right child, and the tree becomes a straight line.',
    },
    { kind: 'trace', operation: 'bst.search', input: { value: '6' } },
    {
      kind: 'say',
      caption:
        'Now a search may have to check every node, just like in a linked list, so it takes **O(n)** time. Balanced trees, such as AVL trees, prevent this from happening.',
    },
  ],
};
