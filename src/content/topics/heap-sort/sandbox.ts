import type { SandboxConfig } from '../../schema';

/**
 * Heap Sort Play mode (ALGORITHM-CATALOG §8 "Sandbox (all sorts)"): type 2–12 numbers or tap
 * Random, then sort them in one go, or build the max-heap and take one round at a time.
 */
export const sandbox = [
  {
    topicId: 'heap-sort',
    id: 'heap-sort',
    label: 'Heap sort',
    structure: 'heap-sort',
    operations: [
      { id: 'sort', label: 'Sort', input: 'values' },
      { id: 'build', label: 'Build heap' },
      { id: 'round', label: 'One round' },
    ],
    presets: [
      {
        id: 'mixed',
        label: 'Mixed',
        input: { values: ['29', '10', '14', '37', '13', '5', '42', '21'] },
        hint: 'Eight numbers in no order. Run **Sort**, or **Build heap** and then **One round** at a time.',
      },
      {
        id: 'reversed',
        label: 'Reversed',
        input: { values: ['56', '48', '41', '33', '27', '19', '12', '4'] },
        hint: 'Largest first: already a max-heap, so **Build heap** swaps nothing.',
      },
      {
        id: 'sorted',
        label: 'Sorted',
        input: { values: ['4', '12', '19', '27', '33', '41', '48', '56'] },
        hint: 'Already sorted, but heap sort still builds a heap and takes every item off it.',
      },
      {
        id: 'nearly',
        label: 'Nearly',
        input: { values: ['4', '12', '27', '19', '33', '41', '56', '48'] },
        hint: 'Nearly sorted. Heap sort does about the same work as on any other order.',
      },
      {
        id: 'repeats',
        label: 'Repeats',
        input: { values: ['3', '1', '3', '2', '1', '3', '2', '1'] },
        hint: 'Lots of repeats. Equal values can end up in a different order: it isn’t stable.',
      },
    ],
    stats: [
      { label: 'Size', key: 'size' },
      { label: 'In heap', key: 'heapSize' },
      { label: 'Sorted', key: 'sorted' },
    ],
  },
] satisfies SandboxConfig[];
