import type { SandboxConfig } from '../../schema';

/** Circular Linked List Play mode (ALGORITHM-CATALOG L4). */
export const sandbox = [
  {
    topicId: 'circular-linked-list',
    id: 'circular',
    label: 'Circular list',
    structure: 'circular-list',
    operations: [
      { id: 'insertHead', label: 'Add head', input: 'value' },
      { id: 'insertTail', label: 'Add tail', input: 'value' },
      { id: 'delete', label: 'Delete', input: 'value' },
      { id: 'search', label: 'Search', input: 'value' },
      { id: 'traverse', label: 'Traverse' },
      { id: 'rotate', label: 'Next turn' },
    ],
    presets: [
      {
        id: 'some',
        label: 'A few nodes',
        input: { values: ['12', '7', '30'] },
        hint: 'Try **Delete** on 12, the head, and watch the tail’s arrow move to the new head.',
      },
      {
        id: 'single',
        label: 'One node',
        input: { values: ['42'] },
        hint: 'One node, pointing at itself. **Add tail** to see the circle open up.',
      },
      {
        id: 'empty',
        label: 'Empty',
        input: {},
        hint: 'An empty list: head and tail are null. **Add head** to start the circle.',
      },
      {
        id: 'turns',
        label: 'Take turns',
        input: { values: ['3', '14', '15', '9', '26'] },
        hint: 'Run **Next turn** again and again: the head goes round the circle forever.',
      },
    ],
    stats: [
      { label: 'Size', key: 'size' },
      { label: 'Head', key: 'head' },
      { label: 'Tail', key: 'tail' },
    ],
  },
] satisfies SandboxConfig[];
