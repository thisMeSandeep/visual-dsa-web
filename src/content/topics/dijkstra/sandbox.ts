import type { SandboxConfig } from '../../schema';

/**
 * Dijkstra Play mode (ALGORITHM-CATALOG G5, §7 "editor"): the canvas is a graph editor; click an
 * edge to change its weight. Searches start from the From vertex (click one to choose it).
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
    topicId: 'dijkstra',
    id: 'dijkstra',
    label: 'Dijkstra',
    structure: 'graph',
    editor: { settings: false },
    operations: [
      { id: 'dijkstra', label: 'Dijkstra', input: 'node' },
      { id: 'cheapestPath', label: 'Path', input: 'node-node' },
    ],
    presets: [
      {
        id: 'roads',
        label: 'Roads',
        input: {
          nodes: NODES,
          edges: ['A-B:4', 'A-C:1', 'B-C:2', 'B-D:5', 'C-E:9', 'D-E:3', 'D-F:6', 'E-F:3'],
          weighted: true,
        },
        hint: 'Run **Dijkstra** from A. Click a road to change its length, then run it again.',
      },
      {
        id: 'directed',
        label: 'Directed',
        input: {
          nodes: NODES,
          edges: ['A-B:2', 'A-C:7', 'B-C:3', 'B-D:8', 'C-E:2', 'E-D:1', 'D-F:4', 'E-F:9'],
          weighted: true,
          directed: true,
        },
        hint: 'One-way roads. Find the **Path** from A to F, then from F to A.',
      },
      {
        id: 'negative',
        label: 'Negative',
        input: {
          nodes: { A: [0.1, 0.5], B: [0.6, 0.08], C: [0.6, 0.92] },
          edges: ['A-B:2', 'A-C:4', 'C-B:-3'],
          weighted: true,
          directed: true,
        },
        hint: 'C→B has weight −3. Run **Dijkstra** from A and watch B settle too soon.',
      },
      {
        id: 'empty',
        label: 'Empty',
        input: { weighted: true },
        hint: 'Click to add towns and roads, then click a road to set its length.',
      },
    ],
    stats: [
      { label: 'Vertices', key: 'nodes' },
      { label: 'Edges', key: 'edges' },
      { label: 'Edges go', key: 'edgeKind' },
    ],
  },
] satisfies SandboxConfig[];
