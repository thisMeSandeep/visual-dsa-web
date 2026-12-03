import type { TopicMeta } from '../../schema';

/** ALGORITHM-CATALOG G4 */
export const meta = {
  id: 'topological-sort',
  title: 'Topological Sort',
  summary: 'Put tasks in an order that respects every “this before that”.',
  category: 'graphs',
  priority: 'P1',
  renderer: 'graph',
  glyph: 'topological-sort',
  chapters: [
    { id: 'dependencies', title: 'Dependencies' },
    { id: 'in-degree', title: 'In-degree' },
    { id: 'kahn', title: 'Kahn’s algorithm' },
    { id: 'cycle', title: 'A cycle: no order' },
  ],
  complexity: [
    { label: 'Time', value: 'O(V + E)' },
    { label: 'Space', value: 'O(V)' },
    { label: 'Works on', value: 'DAGs only' },
  ],
} satisfies TopicMeta;
