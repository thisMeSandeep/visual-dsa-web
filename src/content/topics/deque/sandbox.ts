import type { SandboxConfig } from '../../schema';

/** Deque Play mode (ALGORITHM-CATALOG L7): a circular buffer open at both ends. */
export const sandbox = [
  {
    topicId: 'deque',
    id: 'deque',
    label: 'Deque',
    structure: 'deque',
    operations: [
      { id: 'pushBack', label: 'Push back', input: 'value' },
      { id: 'pushFront', label: 'Push front', input: 'value' },
      { id: 'popFront', label: 'Pop front' },
      { id: 'popBack', label: 'Pop back' },
      { id: 'peekFront', label: 'Front' },
      { id: 'peekBack', label: 'Back' },
    ],
    presets: [
      {
        id: 'some',
        label: 'A few',
        input: { values: ['5', '8', '3'], head: 1 },
        hint: 'Push and pop at both ends. **Push front** twice to see the front wrap round.',
      },
      {
        id: 'empty',
        label: 'Empty',
        input: {},
        hint: 'An empty deque. **Push front** or **Push back** to start it.',
      },
      {
        id: 'full',
        label: 'Full',
        input: { values: ['4', '9', '1', '7', '3', '6'] },
        hint: 'Every slot is taken: pushing at either end overflows. **Pop** first.',
      },
      {
        id: 'wrapped',
        label: 'Wrapped',
        input: { values: ['5', '8', '3', '2'], head: 4 },
        hint: 'The items run past the last slot and round to the start. **Pop back** and watch.',
      },
    ],
    stats: [
      { label: 'Size', key: 'size' },
      { label: 'Front', key: 'front' },
      { label: 'Back', key: 'back' },
    ],
  },
] satisfies SandboxConfig[];
