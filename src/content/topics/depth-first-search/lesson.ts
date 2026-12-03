import type { LessonRecipe } from '../../schema';

/**
 * The Depth-First Search lesson (ALGORITHM-CATALOG G3). The same six-vertex ring as the BFS
 * lesson, so the two visit orders can be compared; a triangle for the visited set; the ring with
 * its cycles taken out for "no cycle"; and three separate pieces for connected components.
 *
 *         B ───── D
 *       /       / │ \
 *     A        /  │   F
 *       \     /   │ /
 *         C ───── E      (and C–D)
 */
const NODES = {
  A: [0.06, 0.5],
  B: [0.36, 0.08],
  C: [0.36, 0.92],
  D: [0.64, 0.08],
  E: [0.64, 0.92],
  F: [0.94, 0.5],
};
const GRAPH = { nodes: NODES, edges: ['A-B', 'A-C', 'B-D', 'C-D', 'C-E', 'D-F', 'E-F'] };
const TREE = { nodes: NODES, edges: ['A-B', 'A-C', 'B-D', 'C-E', 'D-F'] };
const TRIANGLE = {
  nodes: { A: [0.2, 0.5], B: [0.75, 0.12], C: [0.75, 0.88] },
  edges: ['A-B', 'A-C', 'B-C'],
};
const PIECES = {
  nodes: {
    A: [0.06, 0.3],
    B: [0.3, 0.08],
    C: [0.24, 0.85],
    D: [0.55, 0.25],
    E: [0.66, 0.88],
    F: [0.94, 0.15],
    G: [0.94, 0.75],
  },
  edges: ['A-B', 'A-C', 'D-E', 'F-G'],
};

// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'depth-first-search',
  segments: [
    { kind: 'chapter', chapterId: 'deep' },
    { kind: 'setup', structure: 'graph', input: GRAPH },
    {
      kind: 'say',
      caption:
        '**Depth-first search** (DFS) follows one path as far as it goes, then backs up to try another, like exploring a maze.',
    },
    { kind: 'trace', operation: 'graph.dfs', input: { from: 'A' } },
    {
      kind: 'say',
      caption:
        'DFS went A, B, D, C, E, F: one long path, then **backtracked**. BFS goes A, B, C, D, E, F, nearest first.',
    },

    { kind: 'chapter', chapterId: 'stack' },
    {
      kind: 'say',
      caption:
        'The recursion kept its place on the **call stack**. A stack of our own can do the same job, with no recursion.',
    },
    { kind: 'trace', operation: 'graph.dfsIterative', input: { from: 'A' } },
    {
      kind: 'say',
      caption:
        'Last in, first out: the newest vertex is explored first. Use a queue instead, and you get BFS.',
    },

    { kind: 'chapter', chapterId: 'visited' },
    { kind: 'setup', structure: 'graph', input: TRIANGLE },
    {
      kind: 'say',
      caption: 'Graphs have cycles, so DFS marks each vertex **visited**. A triangle shows why.',
    },
    {
      kind: 'trace',
      operation: 'graph.dfs',
      input: { from: 'A' },
      captions: {
        '6': '**A** is visited, so DFS doesn’t go round the triangle again. Without the mark, it would loop forever.',
      },
    },
    {
      kind: 'say',
      caption:
        'Each vertex is visited once and each edge checked from both ends: **O(V + E)** time, **O(V)** stack.',
    },

    { kind: 'chapter', chapterId: 'cycles' },
    { kind: 'setup', structure: 'graph', input: GRAPH },
    {
      kind: 'say',
      caption:
        'DFS can find a **cycle**: keep the path it’s on, and watch for an edge leading back onto it.',
    },
    { kind: 'trace', operation: 'graph.cycle' },
    { kind: 'setup', structure: 'graph', input: TREE },
    {
      kind: 'say',
      caption: 'Take out the edges that made cycles, and check again.',
    },
    { kind: 'trace', operation: 'graph.cycle' },
    {
      kind: 'say',
      caption:
        'In a directed graph, an edge back onto the path is a cycle too. With none, the graph is a **DAG**.',
    },

    { kind: 'chapter', chapterId: 'components' },
    { kind: 'setup', structure: 'graph', input: PIECES },
    {
      kind: 'say',
      caption:
        'A graph can come in separate pieces: **connected components**. No edge joins one piece to another.',
    },
    { kind: 'trace', operation: 'graph.components' },
    {
      kind: 'say',
      caption:
        'One DFS per piece, started from each vertex not yet in a component: still **O(V + E)** in all.',
    },
  ],
};
