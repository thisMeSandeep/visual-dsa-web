import type { SandboxConfig } from '../../schema';

/**
 * Topological Sort Play mode (ALGORITHM-CATALOG G4, §7 "editor"): the canvas is a graph editor
 * with one-way edges. Order runs Kahn's algorithm on the whole graph.
 */
const NODES = {
  A: [0.06, 0.15],
  B: [0.06, 0.85],
  C: [0.38, 0.15],
  D: [0.38, 0.85],
  E: [0.68, 0.5],
  F: [0.94, 0.5],
};
const COURSES = ['A-C', 'B-C', 'B-D', 'C-E', 'D-E', 'E-F'];

export const sandbox = [
  {
    topicId: 'topological-sort',
    id: 'order',
    label: 'Order',
    structure: 'graph',
    editor: { settings: false },
    operations: [
      { id: 'topoSort', label: 'Order' },
      { id: 'inDegrees', label: 'In-degrees' },
    ],
    presets: [
      {
        id: 'courses',
        label: 'Courses',
        input: { nodes: NODES, edges: COURSES, directed: true },
        hint: 'Find an **Order**. Then click two vertices to add a prerequisite and try again.',
      },
      {
        id: 'cycle',
        label: 'Cycle',
        input: { nodes: NODES, edges: [...COURSES, 'F-C'], directed: true },
        hint: 'F→C closes a cycle, so there’s no order. Delete an edge on it and try again.',
      },
      {
        id: 'free',
        label: 'Few rules',
        input: { nodes: NODES, edges: ['A-E', 'B-E', 'C-F'], directed: true },
        hint: 'Few edges, so many orders work. Kahn’s queue starts with four vertices.',
      },
      {
        id: 'empty',
        label: 'Empty',
        input: { directed: true },
        hint: 'Click the board to add tasks, then click one and another to say the first comes first.',
      },
    ],
    stats: [
      { label: 'Vertices', key: 'nodes' },
      { label: 'Edges', key: 'edges' },
    ],
  },
] satisfies SandboxConfig[];
