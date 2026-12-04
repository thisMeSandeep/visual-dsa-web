import type { LessonRecipe } from '../../schema';

/**
 * The Graph Basics lesson (ALGORITHM-CATALOG G1). One small graph throughout, five vertices and
 * six edges: first as it is, then one-way, then weighted, then stored as a matrix and a list.
 *
 *     A ─── B ─── C
 *      \   /      │
 *       \ /       │
 *        D ────── E
 */
const NODES = { A: [0.08, 0.3], B: [0.5, 0.08], C: [0.92, 0.3], D: [0.3, 0.9], E: [0.75, 0.9] };
const EDGES = ['A-B', 'B-C', 'A-D', 'B-D', 'C-E', 'D-E'];
const GRAPH = { nodes: NODES, edges: EDGES };
const WEIGHTED = {
  nodes: NODES,
  edges: ['A-B:4', 'B-C:3', 'A-D:2', 'B-D:5', 'C-E:6', 'D-E:1'],
  weighted: true,
};

// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'graph-basics',
  segments: [
    { kind: 'chapter', chapterId: 'vertices-edges' },
    { kind: 'setup', structure: 'graph', input: GRAPH },
    {
      kind: 'say',
      caption:
        'A **graph** is a set of things and the links between them. For example, cities can be linked by roads, and people can be linked by friendships.',
    },
    { kind: 'trace', operation: 'graph.parts' },
    { kind: 'trace', operation: 'graph.neighbours', input: { from: 'B' } },
    {
      kind: 'say',
      caption:
        'Unlike a tree, a graph has no root and no top or bottom. Edges can link any two vertices.',
    },

    { kind: 'chapter', chapterId: 'directed' },
    {
      kind: 'say',
      caption:
        'So far, every edge goes both ways, like a friendship. A graph like this is called **undirected**.',
    },
    { kind: 'trace', operation: 'graph.setDirected', input: { directed: true } },
    { kind: 'trace', operation: 'graph.neighbours', input: { from: 'B' } },
    {
      kind: 'say',
      caption:
        'A **directed** graph has one-way links. It is useful for things like following someone online, links between web pages, or a task that must be done before another.',
    },

    { kind: 'chapter', chapterId: 'weighted' },
    { kind: 'setup', structure: 'graph', input: WEIGHTED },
    {
      kind: 'say',
      caption:
        'An edge can also carry a number, called its **weight**. A weight might be the length of a road, a travel time or a price.',
    },
    { kind: 'trace', operation: 'graph.setWeight', input: { from: 'A', to: 'B', weight: 7 } },
    {
      kind: 'say',
      caption:
        'The route from A to D to B costs 2 + 5 = 7, which is the same as going straight from A to B. When edges have weights, the path with the fewest edges is not always the cheapest.',
    },

    { kind: 'chapter', chapterId: 'representations' },
    { kind: 'setup', structure: 'graph', input: GRAPH },
    {
      kind: 'say',
      caption:
        'A program needs to store the graph in memory. There are two common ways to do this. The first way uses a grid.',
    },
    { kind: 'trace', operation: 'graph.adjacencyMatrix' },
    {
      kind: 'say',
      caption:
        'The second way stores a list for each vertex. The list holds only the vertices that it links to.',
    },
    { kind: 'trace', operation: 'graph.adjacencyList' },
    {
      kind: 'say',
      caption:
        'Most graphs have only a few edges per vertex. These graphs are called **sparse**, and the list is the usual choice for them. A matrix is better for dense graphs, which have many edges.',
    },

    { kind: 'chapter', chapterId: 'degree-paths-cycles' },
    { kind: 'trace', operation: 'graph.degrees' },
    { kind: 'trace', operation: 'graph.walk', input: { through: ['A', 'B', 'C', 'E'] } },
    { kind: 'trace', operation: 'graph.walk', input: { through: ['A', 'B', 'D', 'A'] } },
    {
      kind: 'say',
      caption:
        'A connected graph with no cycles is called a **tree**. In the next topics, you will learn BFS and DFS, which are two ways to explore any graph.',
    },
  ],
};
