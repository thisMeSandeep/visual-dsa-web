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
        'A node’s balance factor is the height of its left subtree minus the height of its right subtree. Height counts the levels in a subtree, and an empty subtree has a height of 0.',
    },
    { kind: 'trace', operation: 'avl.balances' },
    {
      kind: 'say',
      caption:
        'The AVL rule is that every balance factor must be **−1, 0 or +1**. This keeps the height of the tree close to log₂ n, so search stays fast.',
    },

    { kind: 'chapter', chapterId: 'why-rebalance' },
    { kind: 'setup', structure: 'bst', input: { values: ['10', '20', '30', '40', '50'] } },
    {
      kind: 'say',
      caption:
        'If you insert sorted values into a plain binary search tree, it becomes a straight line. Then every operation slows down to **O(n)** time.',
    },
    { kind: 'setup', structure: 'avl', input: { values: ['10', '20'] } },
    {
      kind: 'say',
      caption:
        'After every insert, an AVL tree checks the balance of each node on the way back up. Watch what happens when 30 is inserted.',
    },
    { kind: 'trace', operation: 'avl.insert', input: { value: '30' } },
    {
      kind: 'say',
      caption:
        'One **rotation** turned the line into a balanced tree. The in-order sequence, 10 20 30, stayed the same, so the BST rule still holds.',
    },

    { kind: 'chapter', chapterId: 'll-rr' },
    { kind: 'setup', structure: 'avl', input: { values: ['30', '20'] } },
    {
      kind: 'say',
      caption:
        'Suppose a node’s left side is two levels taller than its right side, and its left child also leans to the left. This is called the **LL** case.',
    },
    { kind: 'trace', operation: 'avl.insert', input: { value: '10' } },
    { kind: 'setup', structure: 'avl', input: { values: ['20', '10', '30', '40'] } },
    {
      kind: 'say',
      caption:
        'The **RR** case is the mirror image, and it is fixed by rotating left. A rotation can happen at any node, not only at the root.',
    },
    { kind: 'trace', operation: 'avl.insert', input: { value: '50' } },

    { kind: 'chapter', chapterId: 'lr-rl' },
    { kind: 'setup', structure: 'avl', input: { values: ['30', '10'] } },
    {
      kind: 'say',
      caption:
        'If the child leans the **other** way, one rotation is not enough. A single rotation would just flip the zig-zag shape to the other side.',
    },
    { kind: 'trace', operation: 'avl.insert', input: { value: '20' } },
    {
      kind: 'say',
      caption:
        'In the **LR** case, first rotate the child to the left, and then rotate the node to the right. The **RL** case is the mirror image.',
    },
    { kind: 'setup', structure: 'avl', input: { values: ['10', '30'] } },
    { kind: 'trace', operation: 'avl.insert', input: { value: '20' } },

    { kind: 'chapter', chapterId: 'insert' },
    { kind: 'setup', structure: 'avl', input: SEVEN },
    {
      kind: 'say',
      caption:
        'Here is a bigger tree. When we insert 1, it goes in like any normal BST insert. Then each node above it is checked.',
    },
    { kind: 'trace', operation: 'avl.insert', input: { value: '1' } },
    {
      kind: 'say',
      caption:
        'After an insert, one fix is always enough. The insert walks down the tree, walks back up, and rotates at most twice. So it takes **O(log n)** time.',
    },

    { kind: 'chapter', chapterId: 'delete' },
    { kind: 'setup', structure: 'avl', input: SEVEN },
    {
      kind: 'say',
      caption:
        'Deleting works like a normal BST delete, followed by the same walk back up the tree. Let’s delete 40.',
    },
    { kind: 'trace', operation: 'avl.delete', input: { value: '40' } },
    {
      kind: 'say',
      caption:
        'After a delete, a fix can make a subtree shorter, so the checks must continue all the way up to the root. This still takes **O(log n)** time.',
    },
  ],
};
