import type { SandboxConfig } from '../../schema';

/**
 * Depth-First Search Play mode (ALGORITHM-CATALOG G3, §7 "editor"): the canvas is a graph
 * editor; DFS starts from the From node (click a vertex to choose it). Cycle and Components look
 * at the whole graph.
 */
const NODES = {
  A: [0.06, 0.5],
  B: [0.36, 0.08],
  C: [0.36, 0.92],
  D: [0.64, 0.08],
  E: [0.64, 0.92],
  F: [0.94, 0.5],
};

export const sandbox = [
  {
    topicId: 'depth-first-search',
    id: 'dfs',
    label: 'DFS',
    structure: 'graph',
    editor: { settings: false },
    operations: [
      { id: 'dfs', label: 'DFS', input: 'node' },
      { id: 'dfsIterative', label: 'With stack', input: 'node' },
      { id: 'cycle', label: 'Cycle?' },
      { id: 'components', label: 'Pieces' },
    ],
    presets: [
      {
        id: 'ring',
        label: 'Ring',
        input: { nodes: NODES, edges: ['A-B', 'A-C', 'B-D', 'C-D', 'C-E', 'D-F', 'E-F'] },
        hint: 'Run **DFS** from A, then **With stack**: same order. Click a vertex to start there.',
      },
      {
        id: 'tree',
        label: 'No cycle',
        input: { nodes: NODES, edges: ['A-B', 'A-C', 'B-D', 'C-E', 'D-F'] },
        hint: 'A tree: **Cycle?** finds none. Join two vertices with an edge and check again.',
      },
      {
        id: 'pieces',
        label: 'Pieces',
        input: {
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
        },
        hint: 'Three separate pieces. Count them with **Pieces**, then join two and count again.',
      },
      {
        id: 'directed',
        label: 'Directed',
        input: {
          nodes: NODES,
          edges: ['A-B', 'A-C', 'B-D', 'C-D', 'D-E', 'E-C', 'E-F'],
          directed: true,
        },
        hint: 'One-way edges. **Cycle?** looks for an edge back onto the path, such as C → D → E → C.',
      },
    ],
    stats: [
      { label: 'Vertices', key: 'nodes' },
      { label: 'Edges', key: 'edges' },
      { label: 'Edges go', key: 'edgeKind' },
    ],
  },
] satisfies SandboxConfig[];
