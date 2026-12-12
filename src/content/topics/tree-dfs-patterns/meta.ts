import type { TopicMeta } from '../../schema';

/** docs/patterns.md PT-12 */
export const meta = {
  id: 'tree-dfs-patterns',
  title: 'Tree DFS Patterns',
  summary: 'Pass values down, return answers up, and solve most tree problems in one walk.',
  category: 'patterns',
  priority: 'P2',
  renderer: 'tree',
  glyph: 'tree-dfs-patterns',
  chapters: [
    { id: 'spot-it', title: 'Spotting tree DFS' },
    { id: 'pass-down', title: 'Pass values down' },
    { id: 'return-up', title: 'Return values up' },
    { id: 'diameter', title: 'Height and diameter' },
    { id: 'lca', title: 'Lowest common ancestor' },
    { id: 'template', title: 'Template and pitfalls' },
  ],
  complexity: [
    { label: 'Time', value: 'O(n)' },
    { label: 'Space', value: 'O(h)' },
    { label: 'Space, balanced', value: 'O(log n)' },
  ],
} satisfies TopicMeta;
