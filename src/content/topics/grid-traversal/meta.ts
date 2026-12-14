import type { TopicMeta } from '../../schema';

/** docs/patterns.md PT-14 */
export const meta = {
  id: 'grid-traversal',
  title: 'Grid Traversal',
  summary: 'A grid is a graph: search it from cell to cell, and visit each one only once.',
  category: 'patterns',
  priority: 'P2',
  renderer: 'grid',
  glyph: 'grid-traversal',
  chapters: [
    { id: 'spot-it', title: 'Spotting a grid search' },
    { id: 'grid-as-graph', title: 'A grid is a graph' },
    { id: 'flood-fill', title: 'Flood fill' },
    { id: 'islands', title: 'Count islands' },
    { id: 'maze', title: 'Shortest path in a maze' },
    { id: 'spreading', title: 'Spreading from many starts' },
    { id: 'template', title: 'Template and pitfalls' },
  ],
  complexity: [
    { label: 'Time', value: 'O(rows × columns)' },
    { label: 'Space', value: 'O(rows × columns)' },
  ],
} satisfies TopicMeta;
