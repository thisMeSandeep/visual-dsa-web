import type { SandboxConfig } from '../../schema';

/**
 * Graph Basics Play mode (ALGORITHM-CATALOG G1, §7 "editor"): the canvas is a graph editor, with
 * switches for one-way edges and weights. Selecting a node makes it the From node.
 */
const NODES = { A: [0.08, 0.3], B: [0.5, 0.08], C: [0.92, 0.3], D: [0.3, 0.9], E: [0.75, 0.9] };

export const sandbox = [
  {
    topicId: 'graph-basics',
    id: 'graph',
    label: 'Graph',
    structure: 'graph',
    editor: { settings: true },
    operations: [
      { id: 'neighbours', label: 'Neighbours', input: 'node' },
      { id: 'degrees', label: 'Degrees' },
      { id: 'adjacencyList', label: 'List' },
      { id: 'adjacencyMatrix', label: 'Matrix' },
    ],
    presets: [
      {
        id: 'small',
        label: 'Small',
        input: { nodes: NODES, edges: ['A-B', 'B-C', 'A-D', 'B-D', 'C-E', 'D-E'] },
        hint: 'Click the board to add a vertex, then two vertices to join them. Try **List** and **Matrix**.',
      },
      {
        id: 'directed',
        label: 'Directed',
        input: { nodes: NODES, edges: ['A-B', 'B-C', 'D-A', 'B-D', 'C-E', 'E-D'], directed: true },
        hint: 'One-way edges. Compare **Degrees** here: each vertex has edges in and edges out.',
      },
      {
        id: 'weighted',
        label: 'Weighted',
        input: {
          nodes: NODES,
          edges: ['A-B:4', 'B-C:3', 'A-D:2', 'B-D:5', 'C-E:6', 'D-E:1'],
          weighted: true,
        },
        hint: 'Click an edge to change its weight. The **Matrix** stores weights instead of 1s.',
      },
      {
        id: 'empty',
        label: 'Empty',
        input: {},
        hint: 'An empty board. Click to add vertices, then click two to join them with an edge.',
      },
    ],
    stats: [
      { label: 'Vertices', key: 'nodes' },
      { label: 'Edges', key: 'edges' },
      { label: 'Edges go', key: 'edgeKind' },
    ],
  },
] satisfies SandboxConfig[];
