import type { TopicMeta } from '../../schema';

/** docs/patterns.md PT-15 */
export const meta = {
  id: 'backtracking',
  title: 'Backtracking',
  summary: 'Try every choice with one path: choose, explore what follows, then undo it.',
  category: 'patterns',
  priority: 'P2',
  renderer: 'call-stack',
  glyph: 'backtracking',
  chapters: [
    { id: 'spot-it', title: 'Spotting backtracking' },
    { id: 'choose-explore-undo', title: 'Choose, explore, undo' },
    { id: 'subsets', title: 'Subsets' },
    { id: 'permutations', title: 'Permutations' },
    { id: 'target-sum', title: 'Combinations that sum to a target' },
    { id: 'n-queens', title: 'N-Queens' },
    { id: 'template', title: 'Template and pitfalls' },
  ],
  complexity: [
    { label: 'Subsets', value: 'O(n · 2ⁿ)' },
    { label: 'Permutations', value: 'O(n · n!)' },
    { label: 'Space', value: 'O(n)' },
  ],
} satisfies TopicMeta;
