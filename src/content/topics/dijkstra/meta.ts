import type { TopicMeta } from '../../schema';

/** ALGORITHM-CATALOG G5 */
export const meta = {
  id: 'dijkstra',
  title: 'Dijkstra’s Shortest Path',
  summary: 'The cheapest route in a weighted graph, settling the closest vertex first.',
  category: 'graphs',
  priority: 'P1',
  renderer: 'graph',
  glyph: 'dijkstra',
  chapters: [
    { id: 'weighted', title: 'Weighted shortest paths' },
    { id: 'distance-table', title: 'The distance table' },
    { id: 'relaxing', title: 'Relaxing edges, closest first' },
    { id: 'path', title: 'Rebuilding the path' },
    { id: 'negative', title: 'Why negative weights break it' },
  ],
  complexity: [
    { label: 'Time (binary heap)', value: 'O((V + E) log V)' },
    { label: 'Space', value: 'O(V + E)' },
    { label: 'Weights', value: 'Not negative' },
  ],
} satisfies TopicMeta;
