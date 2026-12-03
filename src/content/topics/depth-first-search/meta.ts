import type { TopicMeta } from '../../schema';

/** ALGORITHM-CATALOG G3 */
export const meta = {
  id: 'depth-first-search',
  title: 'Depth-First Search',
  summary: 'Go as deep as you can, then backtrack: find cycles and connected pieces.',
  category: 'graphs',
  priority: 'P1',
  renderer: 'graph',
  glyph: 'depth-first-search',
  chapters: [
    { id: 'deep', title: 'Go deep, then backtrack' },
    { id: 'stack', title: 'Recursion vs a stack' },
    { id: 'visited', title: 'The visited set' },
    { id: 'cycles', title: 'Detecting cycles' },
    { id: 'components', title: 'Connected components' },
  ],
  complexity: [
    { label: 'Time', value: 'O(V + E)' },
    { label: 'Space', value: 'O(V)' },
    { label: 'Cycle check', value: 'O(V + E)' },
  ],
} satisfies TopicMeta;
