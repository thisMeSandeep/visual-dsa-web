import type { SandboxConfig } from '../../schema';

/**
 * Heap Play mode (ALGORITHM-CATALOG T3 "Sandbox"). The catalog's min/max toggle is two tools
 * with the same operations; heapify(array) is a third tool, Build, with its own numbers field.
 */
function heapTool(kind: 'min' | 'max'): SandboxConfig {
  const name = kind === 'min' ? 'Min' : 'Max';
  return {
    topicId: 'heap',
    id: `${kind}-heap`,
    label: `${name}-heap`,
    structure: 'heap',
    operations: [
      { id: 'insert', label: 'Insert', input: 'value' },
      { id: 'extract', label: `Extract ${kind}` },
      { id: 'peek', label: 'Peek' },
    ],
    presets: [
      {
        id: 'some',
        label: 'A few',
        input: { values: ['5', '9', '3', '12', '7', '1'], kind, heapify: true },
        hint: `**Insert** a value and watch it sift up. **Extract ${kind}** takes the root.`,
      },
      {
        id: 'single',
        label: 'One item',
        input: { values: ['42'], kind },
        hint: 'One item is a heap on its own. **Insert** more around it.',
      },
      {
        id: 'empty',
        label: 'Empty',
        input: { kind },
        hint: `An empty ${kind}-heap. **Insert** a value to start it.`,
      },
      {
        id: 'full',
        label: 'Full',
        input: {
          values: ['40', '12', '75', '3', '61', '28', '90', '17', '54', '8', '33', '66'],
          kind,
          heapify: true,
        },
        hint: `As many items as fit. **Insert** won’t fit; **Extract ${kind}** makes room.`,
      },
    ],
    stats: [
      { label: 'Size', key: 'size' },
      { label: kind === 'min' ? 'Min' : 'Max', key: 'top' },
    ],
  };
}

export const sandbox = [
  heapTool('min'),
  heapTool('max'),
  {
    topicId: 'heap',
    id: 'build',
    label: 'Build',
    structure: 'heap',
    operations: [
      { id: 'buildMin', label: 'Build min', input: 'values' },
      { id: 'buildMax', label: 'Build max', input: 'values' },
    ],
    presets: [
      {
        id: 'shuffled',
        label: 'Shuffled',
        input: { values: ['9', '4', '7', '1', '8', '2', '5'] },
        hint: 'Numbers in no order. **Build min** sifts down each parent, last first.',
      },
      {
        id: 'sorted',
        label: 'Sorted',
        input: { values: ['1', '2', '3', '4', '5', '6', '7'] },
        hint: 'Already a min-heap, so **Build min** swaps nothing. Try **Build max**.',
      },
      {
        id: 'reversed',
        label: 'Reversed',
        input: { values: ['7', '6', '5', '4', '3', '2', '1'] },
        hint: 'Largest first: a max-heap already, but **Build min** has the most to do.',
      },
    ],
    stats: [
      { label: 'Size', key: 'size' },
      { label: 'Top', key: 'top' },
    ],
  },
] satisfies SandboxConfig[];
