import type { Quiz } from '../../schema';

/** Prefix Sums quiz (docs/patterns.md PT-4). Each question links to its chapter. */
export const quiz = {
  topicId: 'prefix-sums',
  questions: [
    {
      id: 'which-range-queries',
      kind: 'multiple-choice',
      prompt:
        'A game records the points scored each minute. Players keep asking: how many points between minute a and minute b? Which approach fits best?',
      options: [
        { id: 'prefix', text: 'Prefix sums' },
        { id: 'window', text: 'A sliding window' },
        { id: 'two', text: 'Two pointers from both ends' },
        { id: 'map', text: 'A hash map of each minute’s points' },
      ],
      answer: 'prefix',
      explanation:
        'Many range-sum questions on data that doesn’t change: build the totals once, then each answer is one subtraction.',
      chapterId: 'spot-it',
    },
    {
      id: 'which-negative-k',
      kind: 'multiple-choice',
      prompt:
        'Count the subarrays that sum to exactly k. Some numbers are negative. Which approach fits best?',
      options: [
        { id: 'prefix-map', text: 'Prefix sums with a map of totals seen' },
        { id: 'window', text: 'A sliding window' },
        { id: 'two', text: 'Two pointers after sorting' },
        { id: 'nested', text: 'Sum every subarray' },
      ],
      answer: 'prefix-map',
      explanation:
        'Negatives break a sliding window, and sorting breaks the subarrays. Prefix sums with a map count them in O(n).',
      chapterId: 'spot-it',
    },
    {
      id: 'which-positive-window',
      kind: 'multiple-choice',
      prompt:
        'Find the longest subarray whose sum is at most k. Every number is positive. Which approach fits best?',
      options: [
        { id: 'window', text: 'A sliding window' },
        { id: 'prefix-map', text: 'Prefix sums with a map of totals' },
        { id: 'map', text: 'A hash map of values' },
        { id: 'nested', text: 'Sum every subarray' },
      ],
      answer: 'window',
      explanation:
        'With only positive numbers, growing the window raises the sum and shrinking lowers it, so a window works in O(n) with O(1) space.',
      chapterId: 'spot-it',
    },
    {
      id: 'build-row',
      kind: 'multiple-choice',
      prompt: 'What is the prefix row of 2 5 1?',
      options: [
        { id: 'right', text: '0 2 7 8' },
        { id: 'no-zero', text: '2 7 8' },
        { id: 'copy', text: '0 2 5 1' },
        { id: 'end', text: '2 5 1 8' },
      ],
      answer: 'right',
      explanation: 'It starts with 0, then adds one number at a time: 0, 2, 2 + 5 = 7, 7 + 1 = 8.',
      chapterId: 'running-totals',
    },
    {
      id: 'row-length',
      kind: 'true-false',
      prompt: 'For an array of n numbers, the prefix row has n cells.',
      answer: false,
      explanation: 'It has n + 1: the leading 0, then one total per number.',
      chapterId: 'running-totals',
    },
    {
      id: 'formula',
      kind: 'multiple-choice',
      prompt: 'Which gives the sum of indices l to r, both included?',
      options: [
        { id: 'right', text: 'prefix[r + 1] − prefix[l]' },
        { id: 'short', text: 'prefix[r] − prefix[l]' },
        { id: 'minus', text: 'prefix[r] − prefix[l − 1]' },
        { id: 'both', text: 'prefix[r + 1] − prefix[l + 1]' },
      ],
      answer: 'right',
      explanation:
        'prefix[r + 1] is everything up to and including r; prefix[l] is everything before l. prefix[r] would leave out the number at r.',
      chapterId: 'range-sum',
    },
    {
      id: 'compute',
      kind: 'multiple-choice',
      prompt: 'The prefix row is 0 3 4 8 10 15. What do indices 2 to 4 add up to?',
      context: 'array: 3 1 4 2 5',
      options: [
        { id: 'right', text: '11' },
        { id: 'short', text: '6' },
        { id: 'whole', text: '15' },
        { id: 'off', text: '12' },
      ],
      answer: 'right',
      explanation: 'prefix[5] − prefix[2] = 15 − 4 = 11, and 4 + 2 + 5 = 11.',
      chapterId: 'range-sum',
    },
    {
      id: 'query-time',
      kind: 'complexity',
      prompt: 'Once the prefix row is built, how long does one range sum take?',
      options: [
        { id: 'constant', text: 'O(1)' },
        { id: 'log', text: 'O(log n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'nlogn', text: 'O(n log n)' },
      ],
      answer: 'constant',
      explanation: 'Two reads and one subtraction, however long the range.',
      chapterId: 'range-sum',
    },
    {
      id: 'seed',
      kind: 'multiple-choice',
      prompt: 'Counting subarrays that sum to k, why does the map start with 0 → 1?',
      options: [
        { id: 'start', text: 'So subarrays that start at index 0 are counted' },
        { id: 'empty', text: 'So an empty array returns 1' },
        { id: 'negative', text: 'So negative numbers work' },
        { id: 'lookup', text: 'Maps can’t start empty' },
      ],
      answer: 'start',
      explanation:
        'A subarray from index 0 needs an earlier total of 0: the empty total before index 0.',
      chapterId: 'subarray-k',
    },
    {
      id: 'predict',
      kind: 'multiple-choice',
      prompt:
        'k = 3. The running total is now 7, and the map holds 0 → 1, 4 → 2, 5 → 1. How many subarrays end here?',
      options: [
        { id: 'two', text: '2' },
        { id: 'one', text: '1' },
        { id: 'zero', text: '0' },
        { id: 'three', text: '3' },
      ],
      answer: 'two',
      explanation: '7 − 3 = 4, and the total 4 was seen twice, so two subarrays end here.',
      chapterId: 'subarray-k',
    },
    {
      id: 'changing',
      kind: 'true-false',
      prompt: 'Prefix sums stay fast when the numbers change between questions.',
      answer: false,
      explanation:
        'Changing one number changes every total after it, so the row must be rebuilt: O(n) per change.',
      chapterId: 'template',
    },
  ],
} satisfies Quiz;
