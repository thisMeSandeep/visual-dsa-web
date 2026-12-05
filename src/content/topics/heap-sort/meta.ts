import type { TopicMeta } from '../../schema';

/** ALGORITHM-CATALOG A7 */
export const meta = {
  id: 'heap-sort',
  title: 'Heap Sort',
  summary: 'Turn the array into a max-heap, then keep swapping the largest item to the end.',
  category: 'algorithms',
  priority: 'P2',
  renderer: 'tree',
  glyph: 'heap-sort',
  chapters: [
    { id: 'build', title: 'Build a max-heap' },
    { id: 'swap-root', title: 'Swap the root to the end' },
    { id: 'sift-down', title: 'Sift down inside the heap' },
    { id: 'repeat', title: 'Repeat until sorted' },
    { id: 'compare', title: 'Heap sort vs the others' },
  ],
  complexity: [
    { label: 'Time', value: 'O(n log n)' },
    { label: 'Space', value: 'O(1)' },
    { label: 'Stable', value: 'No' },
  ],
} satisfies TopicMeta;
