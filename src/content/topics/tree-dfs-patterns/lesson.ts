import type { LessonRecipe } from '../../schema';

/**
 * The Tree DFS Patterns lesson (docs/patterns.md PT-12), in the pattern shape (§2.1): the clues,
 * values passed down (path sum), values returned up (height), both at once (diameter), a returned
 * node (lowest common ancestor), then the template.
 *
 *   path sum        height          diameter        ancestor
 *       8              A                A              5
 *     /   \          /   \             /             /   \
 *    3     5        B     C           B             2     8
 *   / \     \      / \               / \           / \     \
 *  6   1     9    D   E             C   D         4   7     1
 *                    /             /     \           / \
 *                   F             E       F         6   3
 */
const PATHS = { values: ['8', '3', '5', '6', '1', null, '9'] };
const LEVELS = { values: ['A', 'B', 'C', 'D', 'E', null, null, null, null, 'F'] };
const BENT = { values: ['A', 'B', null, 'C', 'D', 'E', null, null, 'F'] };
const FAMILY = { values: ['5', '2', '8', '4', '7', null, '1', null, null, '6', '3'] };

// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'tree-dfs-patterns',
  segments: [
    { kind: 'chapter', chapterId: 'spot-it' },
    { kind: 'setup', structure: 'tree-dfs', input: PATHS },
    {
      kind: 'say',
      caption:
        'Listen for “a path from the **root to a leaf**”, “the **height**”, “is it **balanced**?”, “the **longest path**” or “the **lowest common ancestor**”.',
    },
    {
      kind: 'say',
      caption:
        'They all ask something about whole branches or subtrees, so go **depth first**: finish one branch before starting the next.',
    },
    {
      kind: 'say',
      caption:
        'The slow way walks a subtree again for every node above it: up to **O(n²)**. One walk is enough if each call passes on what the others need: **O(n)**.',
    },
    {
      kind: 'say',
      caption:
        'A value can travel two ways. **Down**, from a parent to its children, as a parameter. Or **up**, from a child to its parent, as the return value.',
    },

    { kind: 'chapter', chapterId: 'pass-down' },
    {
      kind: 'say',
      caption:
        '**Path sum** asks whether some path from the root to a leaf adds up to a target. A child can’t see the nodes above it, so its parent tells it what’s left.',
    },
    { kind: 'trace', operation: 'tree-dfs.pathSum', input: { target: 12 } },
    {
      kind: 'say',
      caption:
        'A number inside a node is what its call was **given**. One beside an edge is what its call **returned** to its parent.',
    },
    {
      kind: 'say',
      caption:
        'Would a target of 13 work? 8 + 5 is 13, but 5 isn’t a **leaf**: its path goes on to 9. So check for a match only at leaves.',
    },

    { kind: 'chapter', chapterId: 'return-up' },
    { kind: 'setup', structure: 'tree-dfs', input: LEVELS },
    {
      kind: 'say',
      caption:
        'How tall is this tree? Here **height** counts levels: a leaf is 1 and an empty tree is 0. (Some count edges instead, which is one less.)',
    },
    {
      kind: 'say',
      caption:
        'A node can’t know its height until both its children know theirs. So the answers are worked out from the **bottom up**.',
    },
    { kind: 'trace', operation: 'tree-dfs.height' },
    {
      kind: 'say',
      caption:
        'This is **post-order**: both children answer, then the node. A node only needs two numbers, never the whole subtree below it.',
    },

    { kind: 'chapter', chapterId: 'diameter' },
    { kind: 'setup', structure: 'tree-dfs', input: BENT },
    {
      kind: 'say',
      caption:
        'The **diameter** is the longest path between any two nodes, counted in edges. It bends at one node: down its left side and down its right.',
    },
    {
      kind: 'say',
      caption:
        'That bend could be anywhere, so check every node. The path that bends at a node is as long as its left height plus its right height.',
    },
    { kind: 'trace', operation: 'tree-dfs.diameter' },
    {
      kind: 'say',
      caption:
        'The longest path never touches the root. That’s why each call **records** one thing (the best path) and **returns** another (its height).',
    },
    {
      kind: 'say',
      caption:
        'Calling a separate height function at every node gives the same answer, but walks the same subtrees again and again: up to **O(n²)**.',
    },

    { kind: 'chapter', chapterId: 'lca' },
    { kind: 'setup', structure: 'tree-dfs', input: FAMILY },
    {
      kind: 'say',
      caption:
        'The **lowest common ancestor** of two nodes is the deepest node with both of them in its subtree. What should each call return to find it?',
    },
    { kind: 'trace', operation: 'tree-dfs.lca', input: { p: '4', q: '3' } },
    {
      kind: 'say',
      caption:
        'Why is the split the lowest? Any node below it has only one of the two, and every node above it hears from just one side.',
    },
    {
      kind: 'say',
      caption: 'What if one node is **above** the other? Try 7 and 6, where 6 is 7’s own child.',
    },
    { kind: 'trace', operation: 'tree-dfs.lca', input: { p: '7', q: '6' } },

    { kind: 'chapter', chapterId: 'template' },
    {
      kind: 'say',
      caption:
        'The template: handle the **empty** node first, ask the left side, ask the right side, then **combine** their answers and return.',
    },
    {
      kind: 'say',
      caption:
        'To choose, ask: what would I need to know from **above**? Make it a parameter. What would I need to know from **below**? Return it.',
    },
    {
      kind: 'say',
      caption:
        'If the answer can be anywhere in the tree, keep a **best** outside the recursion, and update it at every node.',
    },
    {
      kind: 'say',
      caption:
        'Pitfalls: treating a node with **one child** as a leaf, returning the best when the parent needs the height, and mixing up levels and edges.',
    },
    {
      kind: 'say',
      caption:
        'The call stack holds one branch at a time: **O(h)** space. That’s O(log n) in a balanced tree, but O(n) when every node has just one child.',
    },
    { kind: 'say', caption: 'Build your own tree and try all three in the **Sandbox**.' },
  ],
};
