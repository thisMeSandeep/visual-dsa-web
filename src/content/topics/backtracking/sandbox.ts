import type { SandboxConfig } from '../../schema';

/** Backtracking Play mode (docs/patterns.md PT-15): one tool per problem. */
export const sandbox = [
  {
    topicId: 'backtracking',
    id: 'subsets',
    label: 'Subsets',
    structure: 'subsets',
    operations: [{ id: 'find', label: 'Find subsets', input: 'letters' }],
    presets: [
      {
        id: 'three',
        label: '3 letters',
        input: { word: 'ABC' },
        hint: 'Run **Find subsets**. How many boxes will the tree have?',
      },
      {
        id: 'four',
        label: '4 letters',
        input: { word: 'ABCD' },
        hint: 'One more letter than before. Every subset can now have it or not, so there are twice as many.',
      },
      {
        id: 'one',
        label: '1 letter',
        input: { word: 'A' },
        hint: 'One letter is either in or out. How many subsets is that?',
      },
      {
        id: 'none',
        label: 'None',
        input: { word: '' },
        hint: 'Nothing to choose from. Is there still a subset?',
      },
    ],
    stats: [
      { label: 'Letters', key: 'size' },
      { label: 'Subsets', key: 'answers' },
    ],
  },
  {
    topicId: 'backtracking',
    id: 'permutations',
    label: 'Orders',
    structure: 'permutations',
    operations: [{ id: 'find', label: 'Find orders', input: 'letters' }],
    presets: [
      {
        id: 'three',
        label: '3 letters',
        input: { word: 'ABC' },
        hint: 'Run **Find orders**. Only the bottom row has answers: the paths with every letter.',
      },
      {
        id: 'two',
        label: '2 letters',
        input: { word: 'AB' },
        hint: 'Two letters have two orders. Subsets would only make AB, not BA.',
      },
      {
        id: 'none',
        label: 'None',
        input: { word: '' },
        hint: 'No letters to put in order. How many ways are there to do that?',
      },
      {
        id: 'four',
        label: '4 letters',
        input: { word: 'ABCD' },
        hint: 'How many orders do four letters have? Run **Find orders** to see.',
      },
    ],
    stats: [
      { label: 'Letters', key: 'size' },
      { label: 'Orders', key: 'answers' },
      { label: 'Calls', key: 'calls' },
    ],
  },
  {
    topicId: 'backtracking',
    id: 'sum',
    label: 'Sum',
    structure: 'combination-sum',
    operations: [{ id: 'find', label: 'Find sums', input: 'numbers-target' }],
    presets: [
      {
        id: 'two-answers',
        label: 'Two answers',
        input: { values: ['6', '2', '5', '3'], target: 8 },
        hint: 'Run **Find sums**. Then change the target and compare the number of calls.',
      },
      {
        id: 'no-answer',
        label: 'No answer',
        input: { values: ['4', '6', '8', '10'], target: 13 },
        hint: 'Every number is even, and 13 is odd. The search doesn’t know that, so it still tries.',
      },
      {
        id: 'all-of-them',
        label: 'All of them',
        input: { values: ['1', '2', '3', '4'], target: 10 },
        hint: 'Only all four together make 10. Nothing is ever too big, so nothing is cut.',
      },
      {
        id: 'too-big',
        label: 'All too big',
        input: { values: ['9', '12', '15'], target: 5 },
        hint: 'The smallest number is already too big. How many calls does it take to find out?',
      },
      {
        id: 'zero',
        label: 'Target 0',
        input: { values: ['1', '2', '3'], target: 0 },
        hint: 'What adds up to nothing at all?',
      },
    ],
    stats: [
      { label: 'Target', key: 'target' },
      { label: 'Answers', key: 'answers' },
      { label: 'Calls', key: 'calls' },
    ],
  },
  {
    topicId: 'backtracking',
    id: 'queens',
    label: 'Queens',
    structure: 'n-queens',
    operations: [
      { id: 'place', label: 'Place the queens' },
      {
        id: 'n',
        label: 'n',
        input: 'slider',
        range: { param: 'n', min: 1, max: 7, scale: 'linear' },
      },
    ],
    presets: [
      {
        id: 'four',
        label: '4 queens',
        input: { n: 4 },
        hint: 'Run **Place the queens**, or drag **n** to change the size of the board.',
      },
      {
        id: 'three',
        label: '3 queens',
        input: { n: 3 },
        hint: 'A 3 × 3 board looks easy. Watch what happens to every start.',
      },
      {
        id: 'five',
        label: '5 queens',
        input: { n: 5 },
        hint: 'A bigger board, but this one works out without a single undo.',
      },
      {
        id: 'six',
        label: '6 queens',
        input: { n: 6 },
        hint: 'The longest search here: it places a queen 31 times to find an answer.',
      },
      {
        id: 'one',
        label: '1 queen',
        input: { n: 1 },
        hint: 'One queen on one square. Nothing to attack.',
      },
    ],
    stats: [
      { label: 'Board', key: 'n' },
      { label: 'On the board', key: 'queens' },
      { label: 'Placed', key: 'placed' },
    ],
  },
] satisfies SandboxConfig[];
