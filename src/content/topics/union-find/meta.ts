import type { TopicMeta } from '../../schema';

/** docs/patterns.md PT-16 */
export const meta = {
  id: 'union-find',
  title: 'Union-Find',
  summary: 'Keep things in groups as links arrive, and tell at once whether two are joined.',
  category: 'patterns',
  priority: 'P2',
  renderer: 'graph',
  glyph: 'union-find',
  chapters: [
    { id: 'spot-it', title: 'Spotting union-find' },
    { id: 'groups', title: 'Groups and their leaders' },
    { id: 'union-and-find', title: 'Union and find' },
    { id: 'compression', title: 'Path compression' },
    { id: 'rank', title: 'Union by rank' },
    { id: 'count-groups', title: 'Count groups' },
    { id: 'extra-edge', title: 'Find the extra edge' },
    { id: 'template', title: 'Template and pitfalls' },
  ],
  complexity: [
    { label: 'Find or union', value: 'Nearly O(1)' },
    { label: 'Start n items', value: 'O(n)' },
    { label: 'Space', value: 'O(n)' },
  ],
} satisfies TopicMeta;
