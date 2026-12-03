import type { TopicMeta } from '../../schema';

/** ALGORITHM-CATALOG G2 */
export const meta = {
  id: 'breadth-first-search',
  title: 'Breadth-First Search',
  summary: 'Explore a graph level by level with a queue, and find shortest paths.',
  category: 'graphs',
  priority: 'P1',
  renderer: 'graph',
  glyph: 'breadth-first-search',
  chapters: [
    { id: 'levels', title: 'Explore level by level' },
    { id: 'queue', title: 'The queue' },
    { id: 'visited', title: 'The visited set' },
    { id: 'shortest-path', title: 'Shortest paths' },
    { id: 'bfs-tree', title: 'The BFS tree' },
  ],
  complexity: [
    { label: 'Time', value: 'O(V + E)' },
    { label: 'Space', value: 'O(V)' },
    { label: 'Shortest path', value: 'Fewest edges' },
  ],
} satisfies TopicMeta;
