import type { LessonRecipe } from '../../schema';

/**
 * The Minimum Spanning Tree lesson (ALGORITHM-CATALOG G6). Six offices to join with cable, each
 * possible link labelled with its cost. Removing four links leaves a spanning tree that costs 27;
 * Prim's and Kruskal's algorithms both find the cheapest, 13 (B–C, A–C, D–E, E–F, B–D). Both turn
 * down A–B (4), which would close the cycle A–B–C. A four-vertex graph then shows union-find
 * catching a cycle on its own.
 *
 *          B ──5── D
 *        4/ │\    2│ \6
 *        A  1  8   │   F
 *        2\ │   \  │  /3
 *          C ──10── E
 */
const NETWORK = {
  nodes: {
    A: [0.06, 0.5],
    B: [0.36, 0.08],
    C: [0.36, 0.92],
    D: [0.66, 0.08],
    E: [0.66, 0.92],
    F: [0.94, 0.5],
  },
  edges: ['A-B:4', 'A-C:2', 'B-C:1', 'B-D:5', 'C-D:8', 'C-E:10', 'D-E:2', 'D-F:6', 'E-F:3'],
  weighted: true,
};
const SQUARE = {
  nodes: { A: [0.15, 0.15], B: [0.85, 0.15], C: [0.85, 0.85], D: [0.15, 0.85] },
  edges: ['A-B:1', 'B-C:2', 'A-C:3', 'C-D:4'],
  weighted: true,
};

// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'minimum-spanning-tree',
  segments: [
    { kind: 'chapter', chapterId: 'spanning-tree' },
    { kind: 'setup', structure: 'graph', input: NETWORK },
    {
      kind: 'say',
      caption:
        'Six offices need to be joined by cable. Each edge is a cable you could lay, and its weight is what it costs.',
    },
    {
      kind: 'say',
      caption:
        'You do not need every cable. You only need each office to reach every other one, directly or through others.',
    },
    {
      kind: 'trace',
      operation: 'graph.removeEdge',
      input: { from: 'B', to: 'C' },
      captions: { '0': 'B can still reach C through A, so drop **B–C**.' },
    },
    {
      kind: 'trace',
      operation: 'graph.removeEdge',
      input: { from: 'C', to: 'D' },
      captions: { '0': 'C can still reach D through A and B, so drop **C–D**.' },
    },
    {
      kind: 'trace',
      operation: 'graph.removeEdge',
      input: { from: 'D', to: 'E' },
      captions: { '0': 'D can still reach E through B, A and C, so drop **D–E**.' },
    },
    {
      kind: 'trace',
      operation: 'graph.removeEdge',
      input: { from: 'E', to: 'F' },
      captions: { '0': 'F can still reach E the long way round, so drop **E–F**.' },
    },
    {
      kind: 'say',
      caption:
        'Every vertex is still joined, and there are no cycles left. This is a **spanning tree**. With 6 vertices, it has 6 − 1 = **5** edges.',
    },
    {
      kind: 'say',
      caption:
        'But this one costs 4 + 2 + 5 + 10 + 6 = **27**. A **minimum spanning tree** is a spanning tree with the smallest total weight.',
    },

    { kind: 'chapter', chapterId: 'prim' },
    { kind: 'setup', structure: 'graph', input: NETWORK },
    {
      kind: 'say',
      caption:
        '**Prim’s algorithm** grows one tree from a start vertex. At each step it adds the cheapest edge that reaches a vertex outside the tree.',
    },
    {
      kind: 'say',
      caption:
        'A **priority queue** holds the edges on offer, cheapest first, like the one in Dijkstra’s algorithm.',
    },
    { kind: 'trace', operation: 'graph.prim', input: { from: 'A' } },
    {
      kind: 'say',
      caption:
        'The total is **13**, less than half of 27. Each edge goes on offer at most once, and the heap takes O(log E) per edge: **O(E log V)** time in all.',
    },

    { kind: 'chapter', chapterId: 'kruskal' },
    { kind: 'setup', structure: 'graph', input: NETWORK },
    {
      kind: 'say',
      caption:
        '**Kruskal’s algorithm** does not grow one tree. It looks at every edge, cheapest first, and takes it unless it would make a cycle.',
    },
    { kind: 'trace', operation: 'graph.kruskal' },
    {
      kind: 'say',
      caption:
        'Sorting the edges takes **O(E log E)** time, and that is most of the work. The tree is the same as Prim’s, and so is its total, 13.',
    },

    { kind: 'chapter', chapterId: 'union-find' },
    { kind: 'setup', structure: 'graph', input: SQUARE },
    {
      kind: 'say',
      caption:
        'Kruskal’s needs a fast way to tell if two vertices are joined already. A **union-find** keeps every vertex in a group, named after one member.',
    },
    {
      kind: 'say',
      caption:
        '**Find** gives a vertex’s group. **Union** merges two groups into one. If an edge’s ends have the same group, taking it would make a cycle.',
    },
    { kind: 'trace', operation: 'graph.kruskal' },
    {
      kind: 'say',
      caption:
        'A–C was skipped: A and C were in one group after A–B and B–C. With union by size, a find takes **O(log V)** steps at most. Path compression makes it nearly O(1).',
    },

    { kind: 'chapter', chapterId: 'compare' },
    { kind: 'setup', structure: 'graph', input: NETWORK },
    {
      kind: 'say',
      caption:
        'Prim’s can start anywhere. Starting from F instead of A, it adds edges in a different order, but it finds the same total.',
    },
    { kind: 'trace', operation: 'graph.prim', input: { from: 'F' } },
    {
      kind: 'say',
      caption:
        'Prim’s suits **dense** graphs, with many edges per vertex. Kruskal’s suits **sparse** graphs, and its edges are easy to sort.',
    },
    {
      kind: 'say',
      caption:
        'When some weights are equal, there can be more than one minimum spanning tree. All of them have the same total.',
    },

    { kind: 'chapter', chapterId: 'cabling' },
    {
      kind: 'say',
      caption:
        'This is how you would plan the cheapest cable network, pipe system or power grid that still reaches every building.',
    },
    {
      kind: 'say',
      caption:
        'Minimum spanning trees are also used to group similar points together, and as a first step in planning delivery routes.',
    },
  ],
};
