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
        '**Depth-first search** (DFS) follows one path as far as it can go. Then it goes back and tries another path. This is like exploring a maze.',
    },
    { kind: 'trace', operation: 'graph.dfs', input: { from: 'A' } },
    {
      kind: 'say',
      caption:
        'DFS visited A, B, D, C, E, F. It followed one long path and then went back, which is called **backtracking**. BFS would visit A, B, C, D, E, F, with the nearest vertices first.',
    },

    { kind: 'chapter', chapterId: 'stack' },
    {
      kind: 'say',
      caption:
        'The recursive version kept track of its place using the **call stack**. We can use our own stack to do the same job without recursion.',
    },
    { kind: 'trace', operation: 'graph.dfsIterative', input: { from: 'A' } },
    {
      kind: 'say',
      caption:
        'A stack is last in, first out, so the newest vertex is explored first. If you used a queue instead of a stack, you would get BFS.',
    },

    { kind: 'chapter', chapterId: 'visited' },
    { kind: 'setup', structure: 'graph', input: TRIANGLE },
    {
      kind: 'say',
      caption:
        'Graphs can have cycles, so DFS marks each vertex as **visited**. This triangle shows why.',
    },
    {
      kind: 'trace',
      operation: 'graph.dfs',
      input: { from: 'A' },
      captions: {
        '6': '**A** is already visited, so DFS does not go round the triangle again. Without the mark, it would loop forever.',
      },
    },
    {
      kind: 'say',
      caption:
        'Each vertex is visited once, and each edge is checked once from each end. So DFS takes **O(V + E)** time and uses up to **O(V)** space on the stack.',
    },

    { kind: 'chapter', chapterId: 'cycles' },
    { kind: 'setup', structure: 'graph', input: GRAPH },
    {
      kind: 'say',
      caption:
        'DFS can also find a **cycle**. It keeps track of the path it is currently on, and watches for an edge that leads back to a vertex on that path.',
    },
    { kind: 'trace', operation: 'graph.cycle' },
    { kind: 'setup', structure: 'graph', input: TREE },
    {
      kind: 'say',
      caption: 'Now let’s remove the edges that made cycles, and check again.',
    },
    { kind: 'trace', operation: 'graph.cycle' },
    {
      kind: 'say',
      caption:
        'In a directed graph, an edge that leads back onto the current path also means there is a cycle.',
    },
    {
      kind: 'say',
      caption:
        'A directed graph with no cycles is called a **DAG**, which is short for directed acyclic graph.',
    },

    { kind: 'chapter', chapterId: 'components' },
    { kind: 'setup', structure: 'graph', input: PIECES },
    {
      kind: 'say',
      caption:
        'A graph can be made of separate pieces, called **connected components**. No edge joins one piece to another.',
    },
    { kind: 'trace', operation: 'graph.components' },
    {
      kind: 'say',
      caption:
        'To find them, start a new DFS from each vertex that is not yet in a component. Each DFS finds one whole piece. In total, this still takes **O(V + E)** time.',
    },
  ],
};
