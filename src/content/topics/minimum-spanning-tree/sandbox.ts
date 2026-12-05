import type { SandboxConfig } from '../../schema';

/**
 * Minimum Spanning Tree Play mode (ALGORITHM-CATALOG G6, §7 "editor"): the canvas is a graph
 * editor with two-way weighted edges; click an edge to change its weight. Prim's starts from the
 * From vertex (click one to choose it); Kruskal's needs no start.
 */
const NODES = {
  A: [0.06, 0.5],
  B: [0.36, 0.08],
  C: [0.36, 0.92],
  D: [0.66, 0.08],
  E: [0.66, 0.92],
  F: [0.94, 0.5],
};

export const sandbox = [
  {
    topicId: 'minimum-spanning-tree',
    id: 'mst',
    label: 'Spanning tree',
    structure: 'graph',
    editor: { settings: false },
    operations: [
      { id: 'prim', label: 'Prim', input: 'node' },
      { id: 'kruskal', label: 'Kruskal' },
    ],
    presets: [
      {
        id: 'network',
        label: 'Network',
        input: {
          nodes: NODES,
          edges: ['A-B:4', 'A-C:2', 'B-C:1', 'B-D:5', 'C-D:8', 'C-E:10', 'D-E:2', 'D-F:6', 'E-F:3'],
          weighted: true,
        },
        hint: 'Run **Prim** from A, then **Kruskal**. Click a cable to change its cost and run them again.',
      },
      {
        id: 'ties',
        label: 'Ties',
        input: {
          nodes: { A: [0.15, 0.15], B: [0.85, 0.15], C: [0.85, 0.85], D: [0.15, 0.85] },
          edges: ['A-B:1', 'B-C:1', 'C-D:1', 'D-A:1', 'A-C:2'],
          weighted: true,
        },
        hint: 'Equal weights: more than one cheapest tree. Try **Prim** from A, then from C.',
      },
      {
        id: 'pieces',
        label: 'Pieces',
        input: {
          nodes: NODES,
          edges: ['A-B:2', 'B-C:3', 'A-C:1', 'D-E:4', 'E-F:1', 'D-F:5'],
          weighted: true,
        },
        hint: 'Two pieces, so no spanning tree. **Kruskal** makes a forest; add a cable to join them.',
      },
      {
        id: 'empty',
        label: 'Empty',
        input: { weighted: true },
        hint: 'Click to add offices and cables, then click a cable to set its cost.',
      },
    ],
    stats: [
      { label: 'Vertices', key: 'nodes' },
      { label: 'Edges', key: 'edges' },
    ],
  },
] satisfies SandboxConfig[];
