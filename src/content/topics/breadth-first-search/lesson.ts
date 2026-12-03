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
        '**Breadth-first search** (BFS) explores a graph from one start, nearest vertices first.',
    },
    { kind: 'trace', operation: 'graph.levels', input: { from: 'A' } },
    {
      kind: 'say',
      caption: 'Like a ripple on a pond, the search spreads out one edge further at a time.',
    },

    { kind: 'chapter', chapterId: 'queue' },
    {
      kind: 'say',
      caption:
        'BFS keeps a **queue** of vertices found but not yet visited. First found, first visited.',
    },
    { kind: 'trace', operation: 'graph.bfs', input: { from: 'A' } },
    {
      kind: 'say',
      caption:
        'A whole level joins the queue before the next level starts, so the levels come out in order.',
    },

    { kind: 'chapter', chapterId: 'visited' },
    { kind: 'setup', structure: 'graph', input: TRIANGLE },
    {
      kind: 'say',
      caption:
        'BFS marks a vertex **seen** as soon as it’s found, not when it’s visited. A triangle shows why.',
    },
    {
      kind: 'trace',
      operation: 'graph.bfs',
      input: { from: 'A' },
      captions: {
        '6': '**C** is in the queue, not visited yet. But it’s already **seen**, so it doesn’t join the queue twice.',
      },
    },
    {
      kind: 'say',
      caption:
        'Without the mark, vertices would queue again and again, and on a cycle BFS would never stop.',
    },
    {
      kind: 'say',
      caption:
        'With it, each vertex is queued once and each edge checked from both ends: **O(V + E)** time.',
    },

    { kind: 'chapter', chapterId: 'shortest-path' },
    { kind: 'setup', structure: 'graph', input: GRAPH },
    {
      kind: 'say',
      caption:
        'Remember which vertex found each one, and BFS gives the **shortest path**: the fewest edges.',
    },
    { kind: 'trace', operation: 'graph.path', input: { from: 'A', to: 'E' } },
    {
      kind: 'say',
      caption:
        'It works because a vertex is first found from the level before it, by the fewest edges possible.',
    },
    {
      kind: 'say',
      caption:
        'With **weights**, fewest edges isn’t cheapest. That needs Dijkstra’s algorithm, which builds on BFS.',
    },

    { kind: 'chapter', chapterId: 'bfs-tree' },
    { kind: 'trace', operation: 'graph.bfsTree', input: { from: 'A' } },
    {
      kind: 'say',
      caption:
        'BFS finds fewest moves in a puzzle, friends of friends in a network, and routes on unweighted maps.',
    },
  ],
};
