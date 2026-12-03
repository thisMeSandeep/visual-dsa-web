import type { TopicMeta } from '../../schema';

/** ALGORITHM-CATALOG L4 */
export const meta = {
  id: 'circular-linked-list',
  title: 'Circular Linked List',
  summary: 'A linked list with no end: the last node points back at the first.',
  category: 'linear',
  priority: 'P1',
  renderer: 'linked-list',
  glyph: 'circular-linked-list',
  chapters: [
    { id: 'last-to-head', title: 'Last node points to head' },
    { id: 'traversal', title: 'Traversal without a null' },
    { id: 'insert-delete', title: 'Insert and delete' },
    { id: 'round-robin', title: 'Round-robin scheduling' },
  ],
  complexity: [
    { label: 'Insert at an end', value: 'O(1)' },
    { label: 'Search', value: 'O(n)' },
    { label: 'Next turn', value: 'O(1)' },
  ],
} satisfies TopicMeta;
