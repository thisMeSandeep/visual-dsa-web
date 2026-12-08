import type { SandboxConfig } from '../../schema';

/**
 * Hash Map Lookups Play mode (docs/patterns.md PT-3): one tool per traced problem. Pair sum takes
 * typed numbers and a target; the anagram check takes two words; first unique takes one word.
 * Presets cover the edge cases: no answer, all the same, a repeated value.
 */
export const sandbox = [
  {
    topicId: 'hash-map-lookups',
    id: 'pair-sum',
    label: 'Pair sum',
    structure: 'hash-map-lookups',
    operations: [{ id: 'pairSum', label: 'Find pair', input: 'values-value' }],
    presets: [
      {
        id: 'unsorted',
        label: 'Unsorted',
        input: { values: ['8', '3', '11', '1', '6'], target: 9 },
        hint: 'Not sorted, which two pointers can’t handle. Run **Find pair** for 9, or try 17.',
      },
      {
        id: 'none',
        label: 'No pair',
        input: { values: ['2', '4', '6', '8'], target: 5 },
        hint: 'Even numbers never add up to an odd target: every number goes into the map.',
      },
      {
        id: 'repeat',
        label: 'Same twice',
        input: { values: ['4', '2', '4'], target: 8 },
        hint: '4 + 4 = 8 uses two different items. Watch the second 4 find the first.',
      },
      {
        id: 'same',
        label: 'All same',
        input: { values: ['5', '5', '5', '5'], target: 10 },
        hint: 'Every number is 5. The second one already finds its pair.',
      },
    ],
    stats: [{ label: 'Size', key: 'size' }],
  },
  {
    topicId: 'hash-map-lookups',
    id: 'anagram',
    label: 'Anagram',
    structure: 'hash-map-lookups',
    operations: [{ id: 'anagram', label: 'Compare', input: 'words' }],
    presets: [
      {
        id: 'listen',
        label: 'LISTEN, SILENT',
        input: { a: 'LISTEN', b: 'SILENT' },
        hint: 'Run **Compare**: counts go up for the first word, down for the second.',
      },
      {
        id: 'car',
        label: 'RAT, CAR',
        input: { a: 'RAT', b: 'CAR' },
        hint: 'Same length, but C never appears in RAT: the check stops there.',
      },
      {
        id: 'length',
        label: 'APPLE, APPLES',
        input: { a: 'APPLE', b: 'APPLES' },
        hint: 'Different lengths can’t be anagrams, so nothing is counted.',
      },
      {
        id: 'repeats',
        label: 'AAB, ABB',
        input: { a: 'AAB', b: 'ABB' },
        hint: 'The same letters, but not as often. Watch the count for B run out.',
      },
    ],
    stats: [{ label: 'Size', key: 'size' }],
  },
  {
    topicId: 'hash-map-lookups',
    id: 'first-unique',
    label: 'First unique',
    structure: 'hash-map-lookups',
    operations: [{ id: 'firstUnique', label: 'Find', input: 'word' }],
    presets: [
      {
        id: 'swiss',
        label: 'SWISS',
        input: { word: 'SWISS' },
        hint: 'Run **Find**: count every letter, then look for the first count of 1.',
      },
      {
        id: 'none',
        label: 'ABAB',
        input: { word: 'ABAB' },
        hint: 'Every letter repeats, so there is no answer.',
      },
      {
        id: 'first',
        label: 'LEVEL',
        input: { word: 'LEVEL' },
        hint: 'L and E repeat; only V is left. The second pass skips two letters first.',
      },
      {
        id: 'same',
        label: 'AAAA',
        input: { word: 'AAAA' },
        hint: 'One letter, four times: one key in the map, with a count of 4.',
      },
    ],
    stats: [{ label: 'Size', key: 'size' }],
  },
] satisfies SandboxConfig[];
