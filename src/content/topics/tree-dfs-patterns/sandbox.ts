import type { SandboxConfig } from '../../schema';

/**
 * Tree DFS Patterns Play mode (docs/patterns.md PT-12): one tool per problem, each on the binary
 * tree builder. Presets give the shapes; Add fills the first free spot, level by level.
 */
const add = { id: 'add', label: 'Add', input: 'value' } as const;

export const sandbox = [
  {
    topicId: 'tree-dfs-patterns',
    id: 'path-sum',
    label: 'Path sum',
    structure: 'tree-dfs',
    operations: [{ id: 'pathSum', label: 'Path sum', input: 'target-sum' }, add],
    presets: [
      {
        id: 'found',
        label: 'A match',
        input: { values: ['8', '3', '5', '6', '1', null, '9'], target: 12 },
        hint: 'Run **Path sum**. Then try 22, which is on the right, so more has to be checked.',
      },
      {
        id: 'not-a-leaf',
        label: 'Not a leaf',
        input: { values: ['8', '3', '5', '6', '1', null, '9'], target: 13 },
        hint: '8 + 5 is 13, but 5 isn’t a leaf. Run **Path sum**: there is no such path.',
      },
      {
        id: 'equal',
        label: 'All equal',
        input: { values: ['4', '4', '4', '4', null, null, '4'], target: 12 },
        hint: 'Every path adds up to 12, so the walk stops at the first leaf.',
      },
      {
        id: 'single',
        label: 'One node',
        input: { values: ['7'], target: 7 },
        hint: 'The root is also a leaf, so the path is just 7.',
      },
      {
        id: 'empty',
        label: 'Empty',
        input: { target: 0 },
        hint: 'No nodes, so no path, even for a target of 0. **Add** a value to make the root.',
      },
    ],
    stats: [
      { label: 'Nodes', key: 'size' },
      { label: 'Target', key: 'target' },
      { label: 'Answer', key: 'answer' },
    ],
  },
  {
    topicId: 'tree-dfs-patterns',
    id: 'diameter',
    label: 'Diameter',
    structure: 'tree-dfs',
    operations: [{ id: 'diameter', label: 'Diameter' }, { id: 'height', label: 'Height' }, add],
    presets: [
      {
        id: 'below-root',
        label: 'Below the root',
        input: { values: ['1', '2', null, '3', '4', '5', null, null, '6'] },
        hint: 'Run **Diameter**: the longest path bends at 2, not at the root.',
      },
      {
        id: 'full',
        label: 'Full',
        input: { values: ['1', '2', '3', '4', '5', '6', '7'] },
        hint: 'Every level is full, so the longest path bends at the root.',
      },
      {
        id: 'line',
        label: 'A line',
        input: { values: ['1', '2', null, '3', null, '4'] },
        hint: 'One child each: the whole line is the longest path, and the call stack holds all of it.',
      },
      {
        id: 'single',
        label: 'One node',
        input: { values: ['1'] },
        hint: 'One node: the height is 1 level, but the longest path has 0 edges.',
      },
      {
        id: 'empty',
        label: 'Empty',
        input: {},
        hint: 'An empty tree has a height of 0. **Add** a value to make the root.',
      },
    ],
    stats: [
      { label: 'Nodes', key: 'size' },
      { label: 'Best path', key: 'best' },
      { label: 'Answer', key: 'answer' },
    ],
  },
  {
    topicId: 'tree-dfs-patterns',
    id: 'ancestor',
    label: 'Ancestor',
    structure: 'tree-dfs',
    operations: [{ id: 'lca', label: 'Find ancestor', input: 'two-values' }, add],
    presets: [
      {
        id: 'split',
        label: 'A split',
        input: {
          values: ['5', '2', '8', '4', '7', null, '1', null, null, '6', '3'],
          p: '4',
          q: '3',
        },
        hint: '4 and 3 are on different sides of 2. Run **Find ancestor** to see where they split.',
      },
      {
        id: 'across-root',
        label: 'Across the root',
        input: {
          values: ['5', '2', '8', '4', '7', null, '1', null, null, '6', '3'],
          p: '6',
          q: '1',
        },
        hint: '6 is on the left and 1 on the right, so only the root has both below it.',
      },
      {
        id: 'own-ancestor',
        label: 'One above',
        input: {
          values: ['5', '2', '8', '4', '7', null, '1', null, null, '6', '3'],
          p: '7',
          q: '6',
        },
        hint: '6 is below 7. The walk stops at 7, and never sees 6.',
      },
      {
        id: 'missing',
        label: 'Not there',
        input: { values: ['5', '2', '8', '4'], p: '4', q: '9' },
        hint: '9 isn’t in the tree, so there is no answer.',
      },
    ],
    stats: [
      { label: 'Nodes', key: 'size' },
      { label: 'Answer', key: 'answer' },
    ],
  },
] satisfies SandboxConfig[];
