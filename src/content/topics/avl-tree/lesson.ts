import type { LessonRecipe } from '../../schema';

/**
 * The AVL Tree lesson (ALGORITHM-CATALOG T4). Each node shows its balance factor under its
 * value. Small three-node trees show the four cases one at a time; then a seven-node tree is
 * rebalanced after an insert (a fix below the root) and after a delete (a fix at the root).
 */
const SEVEN = { values: ['20', '10', '30', '5', '15', '40', '3'] };

// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'avl-tree',
  segments: [
    { kind: 'chapter', chapterId: 'balance-factor' },
    { kind: 'setup', structure: 'avl', input: { values: ['20', '10', '30', '5', '15'] } },
    {
      kind: 'say',
      caption:
        'An **AVL tree** is a binary search tree that keeps itself balanced. The small number in each node is its **balance factor**.',
    },
    {
      kind: 'say',
      caption:
        'Balance factor = left subtree’s height − right subtree’s. Heights count levels: an empty subtree is 0.',
    },
    { kind: 'trace', operation: 'avl.balances' },
    {
      kind: 'say',
      caption:
        'The rule: every balance factor is **−1, 0 or +1**. That keeps the height close to log₂ n, so search stays fast.',
    },

    { kind: 'chapter', chapterId: 'why-rebalance' },
    { kind: 'setup', structure: 'bst', input: { values: ['10', '20', '30', '40', '50'] } },
    {
      kind: 'say',
      caption:
        'A plain binary search tree, fed sorted values, becomes a line. Every operation slows to **O(n)**.',
    },
    { kind: 'setup', structure: 'avl', input: { values: ['10', '20'] } },
    {
      kind: 'say',
      caption:
        'An AVL tree checks the balance on the way back up after every insert. Watch 30 go in.',
    },
    { kind: 'trace', operation: 'avl.insert', input: { value: '30' } },
    {
      kind: 'say',
      caption:
        'One **rotation** turned the line into a balanced tree. The in-order sequence, 10 20 30, never changed.',
    },

    { kind: 'chapter', chapterId: 'll-rr' },
    { kind: 'setup', structure: 'avl', input: { values: ['30', '20'] } },
    {
      kind: 'say',
      caption:
        'If a node is two taller on the left, and its left child leans left too, that’s the **LL** case.',
    },
    { kind: 'trace', operation: 'avl.insert', input: { value: '10' } },
    { kind: 'setup', structure: 'avl', input: { values: ['20', '10', '30', '40'] } },
    {
      kind: 'say',
      caption:
        '**RR** is the mirror image: rotate left. A rotation can happen anywhere, not just at the root.',
    },
    { kind: 'trace', operation: 'avl.insert', input: { value: '50' } },

    { kind: 'chapter', chapterId: 'lr-rl' },
    { kind: 'setup', structure: 'avl', input: { values: ['30', '10'] } },
    {
      kind: 'say',
      caption:
        'If the child leans the **other** way, one rotation isn’t enough: it would just tip the zig-zag over.',
    },
    { kind: 'trace', operation: 'avl.insert', input: { value: '20' } },
    {
      kind: 'say',
      caption: '**LR**: rotate the child left, then the node right. **RL** is its mirror image.',
    },
    { kind: 'setup', structure: 'avl', input: { values: ['10', '30'] } },
    { kind: 'trace', operation: 'avl.insert', input: { value: '20' } },

    { kind: 'chapter', chapterId: 'insert' },
    { kind: 'setup', structure: 'avl', input: SEVEN },
    {
      kind: 'say',
      caption:
        'A bigger tree. Insert 1: it goes in like any BST insert, then each node above it is checked.',
    },
    { kind: 'trace', operation: 'avl.insert', input: { value: '1' } },
    {
      kind: 'say',
      caption:
        'After an insert, one fix is always enough. Walk down, walk back up, rotate at most twice: **O(log n)**.',
    },

    { kind: 'chapter', chapterId: 'delete' },
    { kind: 'setup', structure: 'avl', input: SEVEN },
    {
      kind: 'say',
      caption: 'Deleting works like a BST delete, followed by the same walk back up. Delete 40.',
    },
    { kind: 'trace', operation: 'avl.delete', input: { value: '40' } },
    {
      kind: 'say',
      caption:
        'A fix after a delete can leave the subtree shorter, so the checks go on to the root. Still **O(log n)**.',
    },
  ],
};
