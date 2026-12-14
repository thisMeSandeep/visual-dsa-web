import type { SandboxConfig } from '../../schema';

/**
 * Union-Find Play mode (docs/patterns.md PT-16): join and find one step at a time, with and
 * without the two tricks, or run the two problems on a graph the learner draws. `rankRoom` keeps
 * the drawing still when the first union by rank adds the ranks.
 */
const PLACES = {
  A: [0.06, 0.5],
  B: [0.36, 0.08],
  C: [0.36, 0.92],
  D: [0.66, 0.08],
  E: [0.66, 0.92],
  F: [0.94, 0.5],
};

export const sandbox = [
  {
    topicId: 'union-find',
    id: 'sets',
    label: 'Step by step',
    structure: 'union-find',
    operations: [
      { id: 'union', label: 'Union', input: 'item-item' },
      { id: 'unionByRank', label: 'Union by rank', input: 'item-item' },
      { id: 'find', label: 'Find a', input: 'item' },
      { id: 'findCompress', label: 'Find + flatten', input: 'item' },
    ],
    presets: [
      {
        id: 'alone',
        label: 'All alone',
        input: { items: 'ABCDEF', rankRoom: true, a: 'A', b: 'B' },
        hint: 'Pick two items and run **Union**. How many unions until there’s only one group?',
      },
      {
        id: 'chain',
        label: 'Long chain',
        input: {
          items: 'ABCDEF',
          links: ['B-A', 'C-B', 'D-C', 'E-D'],
          rankRoom: true,
          a: 'E',
          b: 'F',
        },
        hint: 'Run **Find a** from E and count the steps. Then run **Find + flatten**, and find it again.',
      },
      {
        id: 'two-trees',
        label: 'Two trees',
        input: {
          items: 'ABCDEF',
          links: ['B-A', 'D-C', 'E-D', 'F-D'],
          ranks: true,
          levels: 3,
          a: 'A',
          b: 'C',
        },
        hint: '**Union** puts C’s taller tree under A. Undo it, then try **Union by rank**.',
      },
      {
        id: 'eight',
        label: '8 items',
        input: { items: 'ABCDEFGH', rankRoom: true, a: 'A', b: 'B' },
        hint: 'With **Union by rank**, what’s the tallest tree you can make from 8 items?',
      },
    ],
    stats: [
      { label: 'Items', key: 'size' },
      { label: 'Groups', key: 'groups' },
      { label: 'Tallest', key: 'tallest' },
    ],
  },
  {
    topicId: 'union-find',
    id: 'graph',
    label: 'On a graph',
    structure: 'graph',
    editor: { settings: false },
    operations: [
      { id: 'countGroups', label: 'Count groups' },
      { id: 'extraEdge', label: 'Find extra edge' },
    ],
    presets: [
      {
        id: 'pieces',
        label: 'Pieces',
        input: {
          nodes: { ...PLACES, G: [0.94, 0.06] },
          edges: ['A-B', 'C-D', 'B-D', 'E-F', 'A-D'],
        },
        hint: 'Run **Count groups**. Then click two vertices to join them, and count again.',
      },
      {
        id: 'loop',
        label: 'One loop',
        input: { nodes: PLACES, edges: ['A-B', 'B-D', 'C-E', 'D-F', 'E-F', 'A-C'] },
        hint: 'One edge too many. Guess which one **Find extra edge** stops at: it reads them in order.',
      },
      {
        id: 'tree',
        label: 'No loop',
        input: { nodes: PLACES, edges: ['A-B', 'A-C', 'B-D', 'C-E', 'D-F'] },
        hint: 'Six vertices and five edges, so there’s no edge to spare. Add one anywhere and look for it.',
      },
      {
        id: 'empty',
        label: 'Empty',
        hint: 'Click to add vertices, and click two of them to join them. Then run **Count groups**.',
      },
    ],
    stats: [
      { label: 'Vertices', key: 'nodes' },
      { label: 'Edges', key: 'edges' },
    ],
  },
] satisfies SandboxConfig[];
