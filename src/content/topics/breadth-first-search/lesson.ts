import type { LessonRecipe } from '../../schema';

/**
 * The Breadth-First Search lesson (ALGORITHM-CATALOG G2). One six-vertex graph throughout, a
 * ring with one diagonal, so BFS from A finds three levels and skips edges to vertices it has
 * already seen. A triangle shows why vertices are marked when found, not when visited.
 *
 *         B ───── D
 *       /       / │ \
 *     A        /  │   F
 *       \     /   │ /
 *         C ───── E      (and C–D)
 */
const GRAPH = {
  nodes: {
    A: [0.06, 0.5],
    B: [0.36, 0.08],
    C: [0.36, 0.92],
    D: [0.64, 0.08],
    E: [0.64, 0.92],
    F: [0.94, 0.5],
  },
  edges: ['A-B', 'A-C', 'B-D', 'C-D', 'C-E', 'D-F', 'E-F'],
};
const TRIANGLE = {
  nodes: { A: [0.2, 0.5], B: [0.75, 0.12], C: [0.75, 0.88] },
  edges: ['A-B', 'A-C', 'B-C'],
};

// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'breadth-first-search',
  segments: [
    { kind: 'chapter', chapterId: 'levels' },
    { kind: 'setup', structure: 'graph', input: GRAPH },
    {
      kind: 'say',
      caption:
        '**Breadth-first search** (BFS) explores a graph from a starting vertex. It visits the nearest vertices first.',
    },
    { kind: 'trace', operation: 'graph.levels', input: { from: 'A' } },
    {
      kind: 'say',
      caption:
        'Like a ripple spreading across a pond, the search moves outwards, one edge further at a time.',
    },

    { kind: 'chapter', chapterId: 'queue' },
    {
      kind: 'say',
      caption:
        'BFS keeps a **queue** of vertices that have been found but not yet visited. The vertex that was found first is visited first.',
    },
    { kind: 'trace', operation: 'graph.bfs', input: { from: 'A' } },
    {
      kind: 'say',
      caption:
        'Every vertex in one level joins the queue before any vertex in the next level. So the levels are visited in order.',
    },

    { kind: 'chapter', chapterId: 'visited' },
    { kind: 'setup', structure: 'graph', input: TRIANGLE },
    {
      kind: 'say',
      caption:
        'BFS marks a vertex as **seen** as soon as it is found, not when it is visited. This triangle shows why that matters.',
    },
    {
      kind: 'trace',
      operation: 'graph.bfs',
      input: { from: 'A' },
      captions: {
        '6': '**C** is in the queue and has not been visited yet. But it is already marked as **seen**, so it does not join the queue a second time.',
      },
    },
    {
      kind: 'say',
      caption:
        'Without this mark, vertices would join the queue again and again. On a graph with a cycle, BFS would never stop.',
    },
    {
      kind: 'say',
      caption:
        'With the mark, each vertex joins the queue only once, and each edge is checked once from each end.',
    },
    {
      kind: 'say',
      caption:
        'So BFS takes **O(V + E)** time, where V is the number of vertices and E is the number of edges.',
    },

    { kind: 'chapter', chapterId: 'shortest-path' },
    { kind: 'setup', structure: 'graph', input: GRAPH },
    {
      kind: 'say',
      caption:
        'If BFS remembers which vertex found each vertex, it can give you the **shortest path**, meaning the path with the fewest edges.',
    },
    { kind: 'trace', operation: 'graph.path', input: { from: 'A', to: 'E' } },
    {
      kind: 'say',
      caption:
        'This works because BFS always finds a vertex first from the level just before it. That path uses the fewest edges possible.',
    },
    {
      kind: 'say',
      caption:
        'When edges have **weights**, the path with the fewest edges is not always the cheapest. For weighted graphs, you need Dijkstra’s algorithm, which builds on the ideas of BFS.',
    },

    { kind: 'chapter', chapterId: 'bfs-tree' },
    { kind: 'trace', operation: 'graph.bfsTree', input: { from: 'A' } },
    {
      kind: 'say',
      caption:
        'BFS is used to find the fewest moves needed to solve a puzzle, to find friends of friends in a social network, and to find routes on maps where every step costs the same.',
    },
  ],
};
