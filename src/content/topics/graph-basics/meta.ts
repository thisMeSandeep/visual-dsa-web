import type { TopicMeta } from '../../schema';

/** ALGORITHM-CATALOG G1 */
export const meta = {
  id: 'graph-basics',
  title: 'Graph Basics',
  summary: 'Vertices joined by edges, and the two ways programs store them.',
  category: 'graphs',
  priority: 'P1',
  renderer: 'graph',
  glyph: 'graph-basics',
  chapters: [
    { id: 'vertices-edges', title: 'Vertices and edges' },
    { id: 'directed', title: 'Directed vs undirected' },
    { id: 'weighted', title: 'Weighted edges' },
    { id: 'representations', title: 'Adjacency matrix vs list' },
    { id: 'degree-paths-cycles', title: 'Degree, paths and cycles' },
  ],
  complexity: [
    { label: 'Matrix space', value: 'O(V²)' },
    { label: 'List space', value: 'O(V + E)' },
    { label: 'Edge check (matrix)', value: 'O(1)' },
  ],
} satisfies TopicMeta;
