import type { LessonRecipe } from '../../schema';

/**
 * The Topological Sort lesson (ALGORITHM-CATALOG G4). Six courses and their prerequisites, a
 * directed graph with no cycle; then one more edge, F→C, closes a cycle and Kahn's algorithm gets
 * stuck.
 *
 *     A ──→ C ──→
 *         ↗        E ──→ F
 *     B ──→ D ──→
 */
const NODES = {
  A: [0.06, 0.15],
  B: [0.06, 0.85],
  C: [0.38, 0.15],
  D: [0.38, 0.85],
  E: [0.68, 0.5],
  F: [0.94, 0.5],
};
const EDGES = ['A-C', 'B-C', 'B-D', 'C-E', 'D-E', 'E-F'];
const COURSES = { nodes: NODES, edges: EDGES, directed: true };
const CYCLE = { nodes: NODES, edges: [...EDGES, 'F-C'], directed: true };

// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'topological-sort',
  segments: [
    { kind: 'chapter', chapterId: 'dependencies' },
    { kind: 'setup', structure: 'graph', input: COURSES },
    {
      kind: 'say',
      caption:
        'Some tasks must wait for others: courses with prerequisites, steps in a build, socks before shoes.',
    },
    {
      kind: 'say',
      caption: 'Here each vertex is a course, and an edge A→C means “take A before C”.',
    },
    {
      kind: 'trace',
      operation: 'graph.walk',
      input: { through: ['B', 'D', 'E', 'F'] },
      captions: {
        '4': 'So B comes before D, D before E, and E before F: a chain of prerequisites.',
      },
    },
    {
      kind: 'say',
      caption:
        'A **topological order** lists every vertex so that each edge points forward, from earlier to later.',
    },

    { kind: 'chapter', chapterId: 'in-degree' },
    {
      kind: 'say',
      caption: 'Which course can go first? One that nothing points into.',
    },
    { kind: 'trace', operation: 'graph.inDegrees' },
    {
      kind: 'say',
      caption:
        'Take a course, and every edge out of it is satisfied: its targets each wait for one fewer.',
    },

    { kind: 'chapter', chapterId: 'kahn' },
    {
      kind: 'say',
      caption:
        '**Kahn’s algorithm**: queue the in-degree 0 vertices, take one, remove its edges, queue any that reach 0.',
    },
    { kind: 'trace', operation: 'graph.topoSort' },
    {
      kind: 'say',
      caption:
        'Other orders work too, such as B, D, A, C, E, F. Any vertex with in-degree 0 may go next.',
    },

    { kind: 'chapter', chapterId: 'cycle' },
    { kind: 'setup', structure: 'graph', input: CYCLE },
    {
      kind: 'say',
      caption: 'Add one edge, F→C. Now C needs F, F needs E, and E needs C: a cycle.',
    },
    { kind: 'trace', operation: 'graph.topoSort' },
    {
      kind: 'say',
      caption:
        'With a cycle, no order exists. Kahn spots it for free: fewer than V vertices come out.',
    },
  ],
};
