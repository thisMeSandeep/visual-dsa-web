import { config } from '@/config';

import type { SandboxConfig } from '../../schema';

/**
 * Dynamic Programming Play mode (ALGORITHM-CATALOG A12): one tool per problem. Climbing stairs
 * has an n slider and the three ways to work it out; the knapsack has a capacity slider, item
 * sets as presets, and reads back the items it chose; the subsequence tool takes two typed words.
 */
const { stairs, knapsack } = config.dynamicProgramming;

const item = (weight: number, value: number) => ({ weight, value });

export const sandbox = [
  {
    topicId: 'dynamic-programming',
    id: 'stairs',
    label: 'Stairs',
    structure: 'dp-stairs',
    operations: [
      { id: 'tabulate', label: 'Table' },
      { id: 'memo', label: 'Memo' },
      { id: 'naive', label: 'Plain recursion' },
      {
        id: 'setN',
        label: 'n',
        input: 'slider',
        range: { param: 'n', min: 1, max: stairs.maxN, scale: 'linear' },
      },
    ],
    presets: [
      {
        id: 'five',
        label: '5 stairs',
        input: { n: 5 },
        hint: 'Run **Plain recursion**, then **Memo**: watch the bottom row. Drag **n** for more stairs.',
      },
      {
        id: 'eight',
        label: '8 stairs',
        input: { n: 8 },
        hint: 'Plain recursion makes 67 calls here; the memo makes 15. Try **Table** too.',
      },
      {
        id: 'ten',
        label: '10 stairs',
        input: { n: 10 },
        hint: 'Plain recursion works out ways(1) 55 times. The table fills 11 cells, once each.',
      },
    ],
    stats: [
      { label: 'Stairs', key: 'n' },
      { label: 'Ways', key: 'answer' },
      { label: 'Filled', key: 'filled' },
    ],
  },
  {
    topicId: 'dynamic-programming',
    id: 'knapsack',
    label: 'Knapsack',
    structure: 'dp-knapsack',
    operations: [
      { id: 'solve', label: 'Fill table' },
      { id: 'pick', label: 'Pick items' },
      {
        id: 'setCapacity',
        label: 'W',
        input: 'slider',
        range: { param: 'capacity', min: 1, max: knapsack.maxCapacity, scale: 'linear' },
      },
    ],
    presets: [
      {
        id: 'three',
        label: 'Three items',
        input: { items: [item(1, 2), item(2, 3), item(3, 4)], capacity: 5 },
        hint: '**Fill table**, then **Pick items**. Drag **W**, the capacity, to see the best change.',
      },
      {
        id: 'greedy',
        label: 'Greedy fails',
        input: { items: [item(1, 1), item(3, 4), item(4, 5), item(5, 7)], capacity: 7 },
        hint: 'Best value per weight first takes D and A, worth 8. The table finds 9.',
      },
      {
        id: 'heavy',
        label: 'One big item',
        input: { items: [item(2, 3), item(2, 3), item(6, 10)], capacity: 6 },
        hint: 'Two light items or one heavy one? At capacity 6 the heavy one wins.',
      },
    ],
    stats: [
      { label: 'Items', key: 'items' },
      { label: 'Capacity', key: 'capacity' },
      { label: 'Best', key: 'answer' },
    ],
  },
  {
    topicId: 'dynamic-programming',
    id: 'lcs',
    label: 'Subsequence',
    structure: 'dp-lcs',
    operations: [
      { id: 'solve', label: 'Fill table', input: 'words' },
      { id: 'read', label: 'Read back' },
    ],
    presets: [
      {
        id: 'code',
        label: 'CODE, CORE',
        input: { a: 'CODE', b: 'CORE' },
        hint: '**Fill table**, then **Read back** the shared letters from the bottom-right.',
      },
      {
        id: 'stone',
        label: 'STONE, LONGEST',
        input: { a: 'STONE', b: 'LONGEST' },
        hint: 'The shared letters needn’t be side by side: O, N and E are spread out in LONGEST.',
      },
      {
        id: 'classic',
        label: 'ABCBDAB, BDCABA',
        input: { a: 'ABCBDAB', b: 'BDCABA' },
        hint: 'The textbook pair. More than one subsequence of length 4 works; reading back finds one.',
      },
      {
        id: 'none',
        label: 'Nothing shared',
        input: { a: 'ABC', b: 'XYZ' },
        hint: 'No letter matches, so every cell stays 0.',
      },
    ],
    stats: [
      { label: 'Words', key: 'words' },
      { label: 'Length', key: 'answer' },
    ],
  },
] satisfies SandboxConfig[];
