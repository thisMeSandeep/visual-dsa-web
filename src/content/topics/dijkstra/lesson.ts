import type { LessonRecipe } from '../../schema';

/**
 * The Dijkstra lesson (ALGORITHM-CATALOG G5). Six towns joined by roads with lengths. Two routes
 * from A to F take three roads each but cost 15 and 13; Dijkstra finds 13, improving B on the way
 * (4 straight from A, 3 through C) and turning down a worse offer for E. Then a three-vertex graph
 * with a negative edge shows it settling B too soon.
 *
 *          B ──5── D
 *        4/ \2    3│ \6
 *        A   │     │   F
 *        1\ /     /  /3
 *          C ──9── E
 */
const ROADS = {
  nodes: {
    A: [0.06, 0.5],
    B: [0.36, 0.08],
    C: [0.36, 0.92],
    D: [0.66, 0.08],
    E: [0.66, 0.92],
    F: [0.94, 0.5],
  },
  edges: ['A-B:4', 'A-C:1', 'B-C:2', 'B-D:5', 'C-E:9', 'D-E:3', 'D-F:6', 'E-F:3'],
  weighted: true,
};
const NEGATIVE = {
  nodes: { A: [0.1, 0.5], B: [0.6, 0.08], C: [0.6, 0.92] },
  edges: ['A-B:2', 'A-C:4', 'C-B:-3'],
  weighted: true,
  directed: true,
};

// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'dijkstra',
  segments: [
    { kind: 'chapter', chapterId: 'weighted' },
    { kind: 'setup', structure: 'graph', input: ROADS },
    {
      kind: 'say',
      caption:
        'Each road has a length, called its **weight**. The best route from A to F is the one with the smallest total weight.',
    },
    { kind: 'trace', operation: 'graph.walk', input: { through: ['A', 'B', 'D', 'F'] } },
    { kind: 'trace', operation: 'graph.walk', input: { through: ['A', 'C', 'E', 'F'] } },
    {
      kind: 'say',
      caption:
        'Both routes use 3 roads, but one costs 15 and the other costs 13. BFS only counts roads, so it cannot tell which route is cheaper.',
    },

    { kind: 'chapter', chapterId: 'distance-table' },
    { kind: 'trace', operation: 'graph.distanceTable', input: { from: 'A' } },
    {
      kind: 'say',
      caption:
        '**Dijkstra’s algorithm** keeps lowering these guesses until they are correct. For each vertex, **via** records which vertex its best guess came from.',
    },

    { kind: 'chapter', chapterId: 'relaxing' },
    {
      kind: 'say',
      caption:
        '**Relaxing** an edge from u to v means asking one question. Is the path through u cheaper than the best path to v found so far? If it is, update v.',
    },
    {
      kind: 'say',
      caption:
        'A **priority queue** always gives us the closest vertex that is not yet settled. Its distance cannot get any lower, so it can be settled.',
    },
    { kind: 'trace', operation: 'graph.dijkstra', input: { from: 'A' } },
    {
      kind: 'say',
      caption:
        'Each vertex is settled once, and each edge is relaxed at most twice. When the priority queue is a binary heap, the total time is **O((V + E) log V)**.',
    },

    { kind: 'chapter', chapterId: 'path' },
    { kind: 'trace', operation: 'graph.readPath', input: { from: 'A', to: 'F' } },
    {
      kind: 'say',
      caption:
        'One run gives the cheapest path from A to every other vertex. To find a path, start at any vertex and follow **via** back to A.',
    },

    { kind: 'chapter', chapterId: 'negative' },
    { kind: 'setup', structure: 'graph', input: NEGATIVE },
    {
      kind: 'say',
      caption:
        'When Dijkstra’s algorithm settles a vertex, it assumes that no detour can be cheaper. A **negative** weight, such as a refund, breaks this assumption.',
    },
    {
      kind: 'trace',
      operation: 'graph.dijkstra',
      input: { from: 'A' },
      captions: {
        '4': '**B** is the closest vertex, at a distance of 2, so Dijkstra’s algorithm settles it. It assumes that no detour can be cheaper.',
      },
    },
    {
      kind: 'say',
      caption:
        'But the cheapest way to B is really A→C→B, which costs 4 + (−3) = 1. When a graph has negative weights, use the **Bellman-Ford** algorithm instead.',
    },
  ],
};
