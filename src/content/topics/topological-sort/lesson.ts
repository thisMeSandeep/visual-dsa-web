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
        'Some tasks must wait until other tasks are done. For example, some courses have prerequisites, a program is built in steps, and you put on socks before shoes.',
    },
    {
      kind: 'say',
      caption: 'In this graph, each vertex is a course. An edge A→C means “take A before C”.',
    },
    {
      kind: 'trace',
      operation: 'graph.walk',
      input: { through: ['B', 'D', 'E', 'F'] },
      captions: {
        '4': 'So B must come before D, D before E, and E before F. This is a chain of prerequisites.',
      },
    },
    {
      kind: 'say',
      caption:
        'A **topological order** is a list of every vertex in which each edge points forward, from an earlier vertex to a later one.',
    },

    { kind: 'chapter', chapterId: 'in-degree' },
    {
      kind: 'say',
      caption:
        'Which course can go first? It must be a course that no edge points into, because it has no prerequisites.',
    },
    { kind: 'trace', operation: 'graph.inDegrees' },
    {
      kind: 'say',
      caption:
        'When you take a course, every edge leaving it is satisfied. Each course it points to now waits for one fewer prerequisite.',
    },

    { kind: 'chapter', chapterId: 'kahn' },
    {
      kind: 'say',
      caption:
        'This method is called **Kahn’s algorithm**. First, put every vertex with in-degree 0 into a queue.',
    },
    {
      kind: 'say',
      caption:
        'Then take one out, remove its edges, and add any vertex whose in-degree drops to 0. Repeat until the queue is empty.',
    },
    { kind: 'trace', operation: 'graph.topoSort' },
    {
      kind: 'say',
      caption:
        'Other orders are also correct, such as B, D, A, C, E, F. At each step, any vertex with in-degree 0 can go next.',
    },

    { kind: 'chapter', chapterId: 'cycle' },
    { kind: 'setup', structure: 'graph', input: CYCLE },
    {
      kind: 'say',
      caption:
        'Now add one more edge, F→C. C needs F, F needs E, and E needs C. These three courses form a cycle.',
    },
    { kind: 'trace', operation: 'graph.topoSort' },
    {
      kind: 'say',
      caption:
        'When there is a cycle, no valid order exists. Kahn’s algorithm notices this without any extra work, because fewer than V vertices come out of the queue.',
    },
  ],
};
