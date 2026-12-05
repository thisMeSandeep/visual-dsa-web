import type { TopicMeta } from '../../schema';

/** ALGORITHM-CATALOG G6 */
export const meta = {
  id: 'minimum-spanning-tree',
  title: 'Minimum Spanning Tree',
  summary:
    'Join every vertex using the cheapest set of edges, with Prim’s and Kruskal’s algorithms.',
  category: 'graphs',
  priority: 'P2',
  renderer: 'graph',
  glyph: 'minimum-spanning-tree',
  chapters: [
    { id: 'spanning-tree', title: 'What a spanning tree is' },
    { id: 'prim', title: 'Prim’s algorithm' },
    { id: 'kruskal', title: 'Kruskal’s algorithm' },
    { id: 'union-find', title: 'Spotting cycles with union-find' },
    { id: 'compare', title: 'Comparing the two' },
    { id: 'cabling', title: 'Use case: network cabling' },
  ],
  complexity: [
    { label: 'Prim (binary heap)', value: 'O(E log V)' },
    { label: 'Kruskal', value: 'O(E log E)' },
    { label: 'Edges in the tree', value: 'V − 1' },
  ],
} satisfies TopicMeta;
