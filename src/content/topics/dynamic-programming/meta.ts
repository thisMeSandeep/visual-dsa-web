import type { TopicMeta } from '../../schema';

/** ALGORITHM-CATALOG A12 */
export const meta = {
  id: 'dynamic-programming',
  title: 'Dynamic Programming',
  summary: 'Solve each smaller problem once, write the answer in a table, and build up from there.',
  category: 'algorithms',
  priority: 'P2',
  renderer: 'dp-table',
  glyph: 'dynamic-programming',
  chapters: [
    { id: 'stairs', title: 'Climbing stairs' },
    { id: 'overlap', title: 'Overlapping subproblems' },
    { id: 'memo', title: 'Memoisation (top-down)' },
    { id: 'table', title: 'Tabulation (bottom-up)' },
    { id: 'knapsack', title: '0/1 knapsack' },
    { id: 'lcs', title: 'Longest common subsequence' },
  ],
  complexity: [
    { label: 'Time', value: 'O(cells × work per cell)' },
    { label: 'Space', value: 'O(cells)' },
    { label: 'Knapsack', value: 'O(n · W)' },
  ],
} satisfies TopicMeta;
