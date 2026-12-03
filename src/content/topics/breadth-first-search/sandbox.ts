import type { SandboxConfig } from '../../schema';

/**
 * Breadth-First Search Play mode (ALGORITHM-CATALOG G2, §7 "editor"): the canvas is a graph
 * editor, and searches start from the From node (click a vertex to choose it).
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
    topicId: 'breadth-first-search',
    id: 'bfs',
    label: 'BFS',
    structure: 'graph',
    editor: { settings: false },
    operations: [
      { id: 'bfs', label: 'BFS', input: 'node' },
      { id: 'path', label: 'Path', input: 'node-node' },
      { id: 'levels', label: 'Levels', input: 'node' },
    ],
    presets: [
      {
        id: 'ring',
        label: 'Ring',
        input: { nodes: NODES, edges: ['A-B', 'A-C', 'B-D', 'C-D', 'C-E', 'D-F', 'E-F'] },
        hint: 'Run **BFS** from A. Click a vertex to start there instead, or type From and To for **Path**.',
      },
      {
        id: 'grid',
        label: 'Grid',
        input: {
          nodes: {
            A: [0.05, 0.08],
            B: [0.35, 0.08],
            C: [0.65, 0.08],
            D: [0.95, 0.08],
            E: [0.05, 0.92],
            F: [0.35, 0.92],
            G: [0.65, 0.92],
            H: [0.95, 0.92],
          },
          edges: ['A-B', 'B-C', 'C-D', 'A-E', 'B-F', 'C-G', 'D-H', 'E-F', 'F-G', 'G-H'],
        },
        hint: 'A grid of streets. Find the **Path** from A to H: several are equally short.',
      },
      {
        id: 'apart',
        label: 'Apart',
        input: {
          nodes: {
            A: [0.08, 0.2],
            B: [0.4, 0.08],
            C: [0.25, 0.85],
            D: [0.75, 0.3],
            E: [0.92, 0.85],
          },
          edges: ['A-B', 'A-C', 'D-E'],
        },
        hint: 'Two separate pieces. BFS from A never reaches D or E. Join them with an edge.',
      },
      {
        id: 'directed',
        label: 'Directed',
        input: {
          nodes: NODES,
          edges: ['A-B', 'A-C', 'B-D', 'D-C', 'C-E', 'F-D', 'E-F'],
          directed: true,
        },
        hint: 'One-way edges: BFS only follows them forwards. Try a **Path** from A to F, then F to A.',
      },
    ],
    stats: [
      { label: 'Vertices', key: 'nodes' },
      { label: 'Edges', key: 'edges' },
      { label: 'Edges go', key: 'edgeKind' },
    ],
  },
] satisfies SandboxConfig[];
